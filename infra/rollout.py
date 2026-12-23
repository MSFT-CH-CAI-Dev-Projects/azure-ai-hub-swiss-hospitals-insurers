"""azd hooks for a remote build, internal revision and verified HTTPS rollout."""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from contextlib import ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs, urljoin, urlsplit
from uuid import uuid4

import requests

from .directory import provision
from .directory.graph import ProvisionError
from .directory.provision import Config, require, save_environment_value

ROOT = Path(__file__).resolve().parents[1]


def az(*args):
    result = subprocess.run(
        ["az", *args, "--only-show-errors", "--output", "json"],
        capture_output=True,
        text=True,
        check=False,
        cwd=ROOT,
    )
    if result.returncode:
        # CLI errors can contain tenant details, object IDs and signed URLs.
        raise ProvisionError(f"Azure operation failed: az {' '.join(args[:2])}.")
    return json.loads(result.stdout) if result.stdout.strip() else None


def stage_context(destination):
    """Send only tracked files explicitly allowed by the root build recipe."""
    rules = (ROOT / ".dockerignore").read_text().splitlines()
    require(rules[0] == "**", "Build context must be deny-by-default.")
    tracked = set(
        subprocess.run(
            ["git", "ls-files", "-z"],
            cwd=ROOT,
            check=True,
            capture_output=True,
            text=True,
        ).stdout.split("\0")
    )
    for rule in rules[1:]:
        require(
            rule.startswith("!") and ".." not in rule,
            "Unsupported build allowlist rule.",
        )
        for source in ROOT.glob(rule[1:]):
            relative = source.relative_to(ROOT)
            if relative.as_posix() not in tracked:
                continue
            require(
                source.is_file()
                and source.resolve() == source
                and not any(
                    part.startswith(".") or part == "tests" for part in relative.parts
                )
                and not source.name.endswith(
                    (".test.ts", ".test.tsx", ".spec.ts", ".spec.tsx")
                ),
                "Unsafe build input. Review .dockerignore.",
            )
            target = destination / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
    require((destination / "infra/Dockerfile").is_file(), "Build recipe is missing.")
    require(
        (destination / "src/backends/hub-api/src/hub_api/uc001/release.py").is_file()
        and (destination / "data/synthetic/uc-001/completed/B.json").is_file(),
        "UC-001 release inputs are missing.",
    )


def build_image(registry, repository, server):
    tag = uuid4().hex
    with TemporaryDirectory(prefix="hub-build-") as context:
        stage_context(Path(context))
        result = az(
            "acr",
            "build",
            "--registry",
            registry,
            "--source-acr-auth-id",
            "[caller]",
            "--platform",
            "linux/amd64",
            "--file",
            "infra/Dockerfile",
            "--image",
            f"{repository}:{tag}",
            "--no-logs",
            context,
        )
    require(
        result and result.get("status") == "Succeeded", "ACR build did not succeed."
    )
    outputs = result.get("outputImages") or []
    require(len(outputs) == 1, "ACR did not return a single image.")
    image = outputs[0]
    require(
        image["registry"] == server
        and image["repository"] == repository
        and image["tag"] == tag
        and re.fullmatch(r"sha256:[0-9a-f]{64}", image["digest"]),
        "Unexpected ACR build output.",
    )
    return f"{server}/{repository}@{image['digest']}"


def verify_uc001(app_args, revision):
    # The CLI requires terminal input even for a fixed, non-interactive command.
    import pty

    with ExitStack() as stack:
        master, slave = pty.openpty()
        stack.callback(os.close, master)
        stack.callback(os.close, slave)
        try:
            result = subprocess.run(
                [
                    "az",
                    "containerapp",
                    "exec",
                    *app_args,
                    "--revision",
                    revision,
                    "--container",
                    "hub",
                    "--command",
                    "/app/.venv/bin/python -m hub_api.uc001.release",
                    "--only-show-errors",
                ],
                stdin=slave,
                capture_output=True,
                timeout=210,
                check=False,
            )
        except subprocess.TimeoutExpired:
            raise ProvisionError("UC-001 staging check timed out.") from None
    require(
        result.returncode == 0
        and b"UC001_STAGE_VERIFIED" in result.stdout.splitlines(),
        "UC-001 staged managed identity check did not pass.",
    )


def verify_auth(auth, config):
    provider = auth["identityProviders"]["azureActiveDirectory"]
    registration = provider["registration"]
    policy = auth["globalValidation"]
    cookie = auth["login"]["cookieExpiration"]
    require(
        auth["platform"]["enabled"] is True
        and provider["enabled"] is True
        and registration["clientId"] == config.app_id
        and registration["openIdIssuer"]
        == f"https://login.microsoftonline.com/{config.tenant}/v2.0"
        and not registration.get("clientSecretSettingName")
        and provider["validation"]["allowedAudiences"] == [config.app_id]
        and not any(
            p and p.get("enabled")
            for name, p in auth["identityProviders"].items()
            if name != "azureActiveDirectory"
        )
        and policy["unauthenticatedClientAction"] == "RedirectToLoginPage"
        and policy["redirectToProvider"].lower() == "azureactivedirectory"
        and not policy.get("excludedPaths")
        and auth["httpSettings"]["requireHttps"] is True
        and cookie["convention"] == "FixedTime"
        and cookie["timeToExpiration"] == "01:00:00"
        and not (auth["login"].get("tokenStore") or {}).get("enabled"),
        "Container Apps authentication differs from the approved configuration.",
    )


def verify_challenge(origin, config):
    for route, accept in (
        ("/", "text/html"),
        ("/api/demos", "application/json"),
        ("/.auth/login/aad", "text/html"),
    ):
        # Public routing can lag the management plane after an ingress change.
        for delay in (0, 2, 4, 8, 15):
            if delay:
                time.sleep(delay)
            try:
                response = requests.get(
                    origin + route,
                    headers={"Accept": accept},
                    timeout=30,
                    allow_redirects=False,
                )
            except requests.RequestException:
                raise ProvisionError(
                    "Unable to verify the HTTPS sign-in challenge."
                ) from None
            if response.status_code not in (404, 502, 503, 504):
                break
        # Easy Auth can deny a native client with 401 even on the root route.
        # Independently require the actual login endpoint to start our Entra flow.
        if route != "/.auth/login/aad" and response.status_code == 401:
            continue
        redirect = urlsplit(urljoin(origin, response.headers.get("Location", "")))
        require(
            response.status_code in (302, 303, 307) and redirect.scheme == "https",
            f"Unexpected sign-in response for {route} (HTTP {response.status_code}).",
        )
        if route != "/.auth/login/aad" and redirect.netloc == urlsplit(origin).netloc:
            require(redirect.path == "/.auth/login/aad", "Unexpected sign-in route.")
            continue
        query = parse_qs(redirect.query)
        require(
            redirect.netloc == "login.microsoftonline.com"
            and redirect.path == f"/{config.tenant}/oauth2/v2.0/authorize"
            and query.get("client_id") == [config.app_id]
            and query.get("response_type") == ["id_token"]
            and query.get("redirect_uri") == [config.callback],
            "Unexpected Entra tenant, app, token flow or callback.",
        )


class Rollout:
    def __init__(self, env):
        self.config = Config.from_env(env)
        self.group = env["AZURE_RESOURCE_GROUP"]
        self.registry = env["AZURE_CONTAINER_REGISTRY_NAME"]
        self.server = env["AZURE_CONTAINER_REGISTRY_ENDPOINT"]
        self.repository = env["HUB_IMAGE_REPOSITORY"]
        self.location = env["AZURE_LOCATION"]
        self.image = env.get("HUB_RELEASE_IMAGE")
        self.app_args = ("-g", self.group, "-n", self.config.name)
        account = az("account", "show")
        require(
            account["id"] == env["AZURE_SUBSCRIPTION_ID"]
            and account["tenantId"] == self.config.tenant
            and self.config.app_id,
            "Select the provisioned subscription and directory first.",
        )
        environment = az(
            "containerapp",
            "env",
            "show",
            "-g",
            self.group,
            "-n",
            env["AZURE_CONTAINER_ENVIRONMENT_NAME"],
        )
        self.environment_id = environment["id"]
        registry = az("acr", "show", "-g", self.group, "-n", self.registry)
        require(
            environment["properties"]["defaultDomain"] == self.config.domain
            # Container Apps can return the display name rather than the region slug.
            and all(
                obj["location"].lower().replace(" ", "") == self.location
                for obj in (environment, registry)
            )
            and registry["loginServer"] == self.server
            and self.config.name == f"ca-{self.repository}"
            and all(
                obj["tags"]["azd-env-name"] == self.config.environment
                for obj in (registry, environment)
            ),
            "Deployment target does not match the provisioned environment.",
        )

    def app(self):
        apps = az("containerapp", "list", "-g", self.group)
        for app in apps:
            if app["name"] == self.config.name:
                require(
                    app["tags"]["azd-env-name"] == self.config.environment
                    and app["tags"]["azd-service-name"] == "hub"
                    and app["properties"]["environmentId"].lower()
                    == self.environment_id.lower(),
                    "Refusing to update an unrelated container app.",
                )
                return app["properties"]
        return None

    def restrict(self):
        az(
            "containerapp",
            "ingress",
            "enable",
            *self.app_args,
            "--type",
            "internal",
            "--target-port",
            "8000",
            "--allow-insecure",
            "false",
        )
        require(
            self.app()["configuration"]["ingress"]["external"] is False,
            "Could not confirm internal ingress. Check the app immediately.",
        )

    def wait_until_ready(self, app):
        # ARM can finish while the preceding revision is still serving traffic.
        for attempt in range(25):
            require(
                app and app["provisioningState"] not in ("Failed", "Canceled"),
                "Container App provisioning failed.",
            )
            if (
                app["provisioningState"] == "Succeeded"
                and app.get("latestReadyRevisionName")
                and app["latestReadyRevisionName"] == app["latestRevisionName"]
            ):
                return app
            if attempt < 24:
                time.sleep(5)
                app = self.app()
        raise ProvisionError("The new revision did not become ready in time.")

    def verify(self, app, *, external, check_image):
        ingress = app["configuration"]["ingress"]
        require(
            ingress["external"] is external
            and not ingress.get("allowInsecure")
            and ingress["targetPort"] == 8000
            and not ingress.get("additionalPortMappings")
            and app["configuration"]["activeRevisionsMode"] == "Single",
            "Unexpected ingress or revision mode.",
        )
        # `az containerapp auth show` returns the properties, not the ARM envelope.
        auth = az("containerapp", "auth", "show", *self.app_args)
        verify_auth(auth, self.config)
        if check_image:
            template = app["template"]
            prefix = f"{self.server}/{self.repository}@"
            require(
                self.image
                and self.image.startswith(prefix)
                and re.fullmatch(
                    r"sha256:[0-9a-f]{64}", self.image.removeprefix(prefix)
                )
                and len(template["containers"]) == 1
                and template["containers"][0]["image"] == self.image
                and not template["containers"][0].get("command")
                and not template["containers"][0].get("args")
                and template["scale"]["minReplicas"] == 0
                and template["scale"]["maxReplicas"] == 1
                and app["provisioningState"] == "Succeeded"
                and app["latestReadyRevisionName"]
                and app["latestReadyRevisionName"] == app["latestRevisionName"],
                "Expected a ready revision with the verified image and scale limits.",
            )
            bindings = template["containers"][0].get("env") or []
            for name, expected in (
                ("AZURE_TENANT_ID", self.config.tenant),
                ("HUB_ENTRA_APP_ID", self.config.app_id),
            ):
                require(
                    [v.get("value") for v in bindings if v["name"] == name]
                    == [expected],
                    "The backend and Easy Auth must use the same tenant and application.",
                )

    def prepare(self):
        existing = self.app()
        try:
            provision.run(read_only=True)
            if existing:
                public = existing["configuration"]["ingress"]["external"]
                self.verify(existing, external=public, check_image=False)
        except (ProvisionError, KeyError, TypeError, ValueError, OSError):
            if existing and existing["configuration"]["ingress"]["external"]:
                self.restrict()
            raise
        image = build_image(self.registry, self.repository, self.server)
        save_environment_value(self.config.environment, "HUB_RELEASE_IMAGE", image)
        print("ACR build succeeded. Passing the immutable image to azd.")

    def publish(self):
        app = self.app()
        require(app, "No staged container app found.")
        try:
            staged = self.wait_until_ready(app)
            self.verify(staged, external=False, check_image=True)
            provision.run(read_only=True)
            verify_uc001(self.app_args, staged["latestReadyRevisionName"])
            current = self.app()
            self.verify(current, external=False, check_image=True)
            require(
                current["latestReadyRevisionName"] == staged["latestReadyRevisionName"],
                "The staged revision changed during verification.",
            )
            result = az(
                "deployment",
                "group",
                "create",
                "-g",
                self.group,
                "--parameters",
                "infra/hub.bicepparam",
                "external=true",
                "--query",
                "properties.provisioningState",
            )
            require(result == "Succeeded", "External deployment did not complete.")
            published = self.wait_until_ready(self.app())
            self.verify(published, external=True, check_image=True)
            require(
                published["latestReadyRevisionName"]
                == staged["latestReadyRevisionName"],
                "The published revision differs from the tested revision.",
            )
            host = published["configuration"]["ingress"]["fqdn"]
            require(
                host == urlsplit(self.config.callback).hostname,
                "Unexpected public host.",
            )
            verify_challenge(f"https://{host}", self.config)
        except (ProvisionError, KeyError, TypeError, ValueError, OSError):
            self.restrict()
            raise
        print("Protected HTTPS ingress verified for the page and API.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("phase", choices=["prepare", "publish"])
    args = parser.parse_args()
    try:
        rollout = Rollout(os.environ)
        if args.phase == "prepare":
            rollout.prepare()
        else:
            rollout.publish()
    except ProvisionError as exc:
        sys.exit(str(exc))
    except (KeyError, TypeError, ValueError, OSError, subprocess.CalledProcessError):
        sys.exit(
            "Rollout stopped. Check private configuration, CLI versions and Azure responses."
        )
