import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch
from urllib.parse import urlencode
from uuid import uuid4

from infra import rollout
from infra.directory.graph import Graph, ProvisionError
from infra.directory.provision import Config


def config():
    owner = str(uuid4())
    return Config(
        "demo",
        "ca-hub-abcdefghijklm",
        "test.switzerlandnorth.azurecontainerapps.io",
        str(uuid4()),
        owner,
        frozenset([owner]),
        str(uuid4()),
    )


class BuildTests(unittest.TestCase):
    @patch("infra.rollout.az", return_value="Succeeded")
    @patch("infra.rollout.provision.run")
    @patch("infra.rollout.verify_uc001")
    def test_changed_revision_during_promotion_restricts_ingress(
        self, check, directory, az
    ):
        release = Mock(app_args=())
        staged = {"latestReadyRevisionName": "tested"}
        changed = {"latestReadyRevisionName": "other"}
        release.app.side_effect = [staged, staged, changed]
        release.wait_until_ready.side_effect = [staged, changed]
        with self.assertRaisesRegex(ProvisionError, "differs from the tested"):
            rollout.Rollout.publish(release)
        check.assert_called_once_with((), "tested")
        release.restrict.assert_called_once()

    @patch("infra.rollout.subprocess.run")
    def test_managed_identity_gate_requires_the_fixed_command_success_line(self, run):
        for code, output in (
            (0, b""),
            (0, b"UC001_STAGE_FAILED"),
            (1, b"UC001_STAGE_VERIFIED"),
        ):
            run.return_value = Mock(returncode=code, stdout=output)
            with self.assertRaises(ProvisionError):
                rollout.verify_uc001((), "new")
        run.return_value = Mock(returncode=0, stdout=b"UC001_STAGE_VERIFIED\r\n")
        rollout.verify_uc001((), "new")
        command = run.call_args.args[0]
        self.assertEqual(command[command.index("--revision") + 1], "new")
        self.assertEqual(
            command[command.index("--command") + 1],
            "/app/.venv/bin/python -m hub_api.uc001.release",
        )

    @patch("infra.rollout.az")
    @patch("infra.rollout.provision.run")
    @patch("infra.rollout.verify_uc001", side_effect=ProvisionError("Check failed"))
    def test_failed_staged_check_never_promotes(self, check, directory, az):
        release = Mock(app_args=())
        release.app.return_value = {"configuration": {"ingress": {"external": False}}}
        release.wait_until_ready.return_value = {"latestReadyRevisionName": "new"}
        with self.assertRaises(ProvisionError):
            rollout.Rollout.publish(release)
        check.assert_called_once_with((), "new")
        az.assert_not_called()
        release.restrict.assert_called_once()

    @patch("infra.rollout.provision.run")
    @patch("infra.rollout.save_environment_value")
    @patch("infra.rollout.subprocess.run")
    @patch("infra.rollout.stage_context")
    def test_unavailable_remote_build_stops_before_image_selection(
        self, stage, run, save, directory
    ):
        release = Mock(registry="test", repository="hub", server="test.azurecr.io")
        release.app.return_value = None
        release.image = "test.azurecr.io/hub@sha256:" + "a" * 64
        run.return_value = Mock(returncode=1, stderr="TasksOperationsNotAllowed")

        with self.assertRaisesRegex(ProvisionError, "az acr build"):
            rollout.Rollout.prepare(release)

        run.assert_called_once()
        self.assertEqual(run.call_args.args[0][:3], ["az", "acr", "build"])
        save.assert_not_called()

    def test_staged_build_has_runtime_inputs_not_private_config_or_dev_entry(self):
        with TemporaryDirectory() as context:
            destination = Path(context)
            rollout.stage_context(destination)
            paths = {
                p.relative_to(destination).as_posix()
                for p in destination.rglob("*")
                if p.is_file()
            }
            self.assertIn("infra/Dockerfile", paths)
            self.assertIn("docs/assets/readme-hero.jpg", paths)
            self.assertIn("src/backends/hub-api/src/hub_api/access.py", paths)
            base = "data/synthetic/uc-001/"
            manifest = json.loads((destination / base / "manifest.json").read_text())
            runtime = {
                "manifest.json",
                "checklist.json",
                "pages.json",
                "completed/B.json",
            }
            for case in manifest["cases"]:
                for doc in case["documents"] + case["availableAttachments"]:
                    runtime.add(doc["path"])
            self.assertEqual(
                {path for path in paths if path.startswith("data/")},
                {base + name for name in runtime},
            )
            for path in paths:
                self.assertFalse(
                    any(
                        part.startswith(".")
                        or part in {"tests", "node_modules", "directory"}
                        for part in Path(path).parts
                    )
                )
                self.assertNotIn("dev.py", path)

    @patch("infra.rollout.stage_context")
    @patch("infra.rollout.az")
    def test_only_the_current_successful_remote_build_can_supply_the_digest(
        self, az, stage
    ):
        digest = "sha256:" + "a" * 64

        def build(*args):
            self.assertEqual(args[args.index("--source-acr-auth-id") + 1], "[caller]")
            tag = args[args.index("--image") + 1].split(":")[1]
            return {
                "status": "Succeeded",
                "outputImages": [
                    {
                        "registry": "test.azurecr.io",
                        "repository": "hub",
                        "tag": tag,
                        "digest": digest,
                    }
                ],
            }

        az.side_effect = build
        self.assertEqual(
            rollout.build_image("test", "hub", "test.azurecr.io"),
            "test.azurecr.io/hub@" + digest,
        )
        stale = build(*az.call_args.args)
        az.side_effect = None
        for result in [
            stale,
            {"status": "Failed"},
            {"status": "Succeeded", "outputImages": []},
        ]:
            az.return_value = result
            with self.assertRaises(ProvisionError):
                rollout.build_image("test", "hub", "test.azurecr.io")


class GateTests(unittest.TestCase):
    @patch("infra.rollout.time.sleep")
    def test_arm_success_does_not_promote_a_still_starting_revision(self, sleep):
        release = Mock()
        starting = {
            "provisioningState": "Succeeded",
            "latestRevisionName": "new",
            "latestReadyRevisionName": "old",
        }
        ready = {**starting, "latestReadyRevisionName": "new"}
        release.app.return_value = ready
        self.assertEqual(rollout.Rollout.wait_until_ready(release, starting), ready)
        sleep.assert_called_once()
        release.app.return_value = starting
        with self.assertRaisesRegex(ProvisionError, "did not become ready"):
            rollout.Rollout.wait_until_ready(release, starting)

    @patch("infra.rollout.verify_auth")
    @patch("infra.rollout.az")
    def test_cli_location_and_flat_auth_response(self, az, verify_auth):
        c = config()
        env = {
            "AZURE_ENV_NAME": c.environment,
            "AZURE_LOCATION": "switzerlandnorth",
            "AZURE_SUBSCRIPTION_ID": "test",
            "AZURE_RESOURCE_GROUP": "test",
            "AZURE_CONTAINER_ENVIRONMENT_NAME": "environment",
            "AZURE_CONTAINER_REGISTRY_NAME": "registry",
            "AZURE_CONTAINER_REGISTRY_ENDPOINT": "test.azurecr.io",
            "HUB_IMAGE_REPOSITORY": c.name.removeprefix("ca-"),
            "HUB_CONTAINER_APP_NAME": c.name,
            "HUB_ENVIRONMENT_DOMAIN": c.domain,
            "HUB_TENANT_ID": c.tenant,
            "HUB_OWNER_ID": c.owner,
            "HUB_PRESENTER_IDS": c.owner,
            "HUB_ENTRA_APP_ID": c.app_id,
        }
        tags = {"azd-env-name": c.environment}
        auth = {"platform": {"enabled": True}}
        az.side_effect = [
            {"id": "test", "tenantId": c.tenant},
            {
                "id": "environment",
                "location": "Switzerland North",
                "tags": tags,
                "properties": {"defaultDomain": c.domain},
            },
            {
                "loginServer": "test.azurecr.io",
                "tags": tags,
                "location": "switzerlandnorth",
            },
            auth,
        ]
        release = rollout.Rollout(env)
        app = {
            "configuration": {
                "activeRevisionsMode": "Single",
                "ingress": {
                    "targetPort": 8000,
                    "allowInsecure": False,
                    "external": False,
                },
            }
        }
        release.verify(app, external=False, check_image=False)
        verify_auth.assert_called_once_with(auth, c)

    @patch("infra.rollout.verify_auth")
    @patch("infra.rollout.az")
    def test_release_requires_the_easy_auth_app_not_the_managed_identity(
        self, az, verify_auth
    ):
        c = config()
        release = Mock(
            config=c, server="test.azurecr.io", repository="hub", app_args=()
        )
        release.image = "test.azurecr.io/hub@sha256:" + "a" * 64
        tenant = {"name": "AZURE_TENANT_ID", "value": c.tenant}
        identity = {"name": "AZURE_CLIENT_ID", "value": str(uuid4())}
        audience = {"name": "HUB_ENTRA_APP_ID", "value": c.app_id}
        container = {"image": release.image, "env": [tenant, identity, audience]}
        app = {
            "configuration": {
                "activeRevisionsMode": "Single",
                "ingress": {"external": False, "targetPort": 8000},
            },
            "template": {
                "containers": [container],
                "scale": {"minReplicas": 0, "maxReplicas": 1},
            },
            "provisioningState": "Succeeded",
            "latestReadyRevisionName": "new",
            "latestRevisionName": "new",
        }
        rollout.Rollout.verify(release, app, external=False, check_image=True)
        for settings, override in (
            (app["template"]["scale"], {"maxReplicas": 2}),
            (container, {"command": ["other-server"]}),
            (container, {"args": ["--workers", "2"]}),
        ):
            with (
                patch.dict(settings, override),
                self.assertRaisesRegex(
                    ProvisionError, "verified image and scale limits"
                ),
            ):
                rollout.Rollout.verify(release, app, external=False, check_image=True)
        for bindings in (
            [tenant, identity],
            [tenant, identity, {**audience, "value": identity["value"]}],
            [identity, audience],
            [tenant, identity, audience, audience],
        ):
            container["env"] = bindings
            with self.assertRaisesRegex(ProvisionError, "backend and Easy Auth"):
                rollout.Rollout.verify(release, app, external=False, check_image=True)

    def test_read_only_directory_preflight_cannot_apply_changes(self):
        credential = Mock()
        with self.assertRaises(ProvisionError):
            Graph(credential, read_only=True).request(
                "Grant Presenter", "unused", "POST", {}
            )
        credential.get_token.assert_not_called()

    def test_disabled_auth_wrong_audience_or_excluded_route_blocks_promotion(self):
        c = config()
        provider = {
            "enabled": True,
            "registration": {
                "clientId": c.app_id,
                "openIdIssuer": f"https://login.microsoftonline.com/{c.tenant}/v2.0",
            },
            "validation": {"allowedAudiences": [c.app_id]},
        }
        auth = {
            "platform": {"enabled": True},
            "identityProviders": {"azureActiveDirectory": provider},
            "globalValidation": {
                "unauthenticatedClientAction": "RedirectToLoginPage",
                "redirectToProvider": "azureactivedirectory",
            },
            "login": {
                "cookieExpiration": {
                    "convention": "FixedTime",
                    "timeToExpiration": "01:00:00",
                }
            },
            "httpSettings": {"requireHttps": True},
        }
        rollout.verify_auth(auth, c)
        for part, override in [
            (auth["platform"], {"enabled": False}),
            (auth["globalValidation"], {"excludedPaths": ["/api"]}),
            (
                auth["globalValidation"],
                {"unauthenticatedClientAction": "AllowAnonymous"},
            ),
            (provider["registration"], {"openIdIssuer": "other"}),
            (provider["validation"], {"allowedAudiences": [c.app_id, "other"]}),
            (provider, {"enabled": False}),
        ]:
            with patch.dict(part, override), self.assertRaises(ProvisionError):
                rollout.verify_auth(auth, c)

    @patch("infra.rollout.az")
    @patch("infra.rollout.provision.run")
    def test_failed_preflight_or_protection_check_keeps_ingress_internal(
        self, directory, az
    ):
        release = Mock()
        release.config = config()
        release.app.return_value = {"configuration": {"ingress": {"external": True}}}
        directory.side_effect = ProvisionError("Directory drift")
        with self.assertRaises(ProvisionError):
            rollout.Rollout.prepare(release)
        release.restrict.assert_called_once()
        az.assert_not_called()
        release.restrict.reset_mock()
        with self.assertRaises(ProvisionError):
            rollout.Rollout.publish(release)
        release.restrict.assert_called_once()
        az.assert_not_called()

    @patch("infra.rollout.requests.get")
    def test_signed_out_page_and_api_must_both_challenge(self, get):
        challenge = Mock(status_code=302, headers={"Location": "/.auth/login/aad"})
        get.side_effect = [challenge, Mock(status_code=200, headers={})]
        with self.assertRaises(ProvisionError):
            rollout.verify_challenge("https://example.invalid", config())
        self.assertEqual(get.call_args.args[0], "https://example.invalid/api/demos")
        self.assertFalse(get.call_args.kwargs["allow_redirects"])

    @patch("infra.rollout.time.sleep")
    @patch("infra.rollout.requests.get")
    def test_ingress_propagates_before_browser_redirect_and_native_api_denial(
        self, get, sleep
    ):
        c = config()
        query = urlencode(
            {
                "client_id": c.app_id,
                "redirect_uri": c.callback,
                "response_type": "id_token",
            }
        )
        authorize = f"https://login.microsoftonline.com/{c.tenant}/oauth2/v2.0/authorize?{query}"
        get.side_effect = [
            Mock(status_code=404),
            Mock(status_code=302, headers={"Location": "/.auth/login/aad"}),
            Mock(status_code=401),
            Mock(status_code=302, headers={"Location": authorize}),
        ]
        rollout.verify_challenge("https://example.invalid", c)
        sleep.assert_called_once()
        self.assertEqual(get.call_args_list[0].kwargs["headers"]["Accept"], "text/html")

    @patch("infra.rollout.requests.get")
    def test_native_denials_do_not_replace_the_entra_login_check(self, get):
        get.side_effect = [
            Mock(status_code=401),
            Mock(status_code=401),
            Mock(
                status_code=302, headers={"Location": "https://example.invalid/other"}
            ),
        ]
        with self.assertRaises(ProvisionError):
            rollout.verify_challenge("https://example.invalid", config())
