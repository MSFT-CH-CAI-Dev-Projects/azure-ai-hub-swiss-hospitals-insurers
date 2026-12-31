# Provisioning and deploying the hub

Provisioning creates the [regional base](implementation/hub-foundation.md#h4) and then runs the [directory hook](implementation/hub-foundation.md#h5). These are billable Azure resources and a sign-in configuration, not a running website. The [protected rollout](#deploy-the-protected-website) is a separate step. Never expose a placeholder app while waiting for sign-in.

## Prepare a private environment

Use the normal deploying account, not a directory administrator. Install the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli), [Azure Developer CLI](https://learn.microsoft.com/azure/developer/azure-developer-cli/install-azd), uv and Python 3.12. The hook uses a POSIX shell and `/dev/stdin` (Linux, macOS or WSL). Sign in with `az login` and `azd auth login` to the same deployment tenant and account. The operator needs rights to create the resource group and resources, manage budgets and write role assignments with conditions. Contributor alone is insufficient.

From the repository root, select an existing local `azd` environment or use `azd env new healthcare-hub` for a fresh one. The [subscription template](../infra/main.bicep) derives `rg-healthcare-hub-<resourceToken>` from the subscription, environment name and location. Confirm the intended subscription privately. Keep these settings only in `.azure/<environment>/.env`, which Git ignores. Do not post environment dumps, raw deployment output or identifiers in GitHub.

| Setting | Value |
| --- | --- |
| `AZURE_ENV_NAME`, `AZURE_SUBSCRIPTION_ID` | The selected environment and its target subscription. |
| `AZURE_LOCATION` | `switzerlandnorth`. The template rejects other regions. |
| `HUB_BUDGET_EMAIL` | A monitored mailbox authorised to receive spending alerts. No default. Never put an address in the repository. |
| `HUB_BUDGET_AMOUNT` | Positive whole amount in the subscription's billing currency, capped at 900. Choose the lower of 900 billing units and the conservative equivalent of CHF 900. Check currency and exchange rates monthly. |
| `HUB_BUDGET_START` | First day of the initial month, `YYYY-MM-01`. Keep the same value on subsequent runs. |
| `HUB_MODEL_CAPACITY` | Optional regional capacity units, default 10. Confirm available quota before increasing. |
| `HUB_TENANT_ID` | The demo directory. The hook checks this against the active Azure CLI tenant before using Microsoft Graph. |
| `HUB_OWNER_ID` | The normal deployer's user object ID in that directory, even if another operator runs the directory step. |
| `HUB_PRESENTER_IDS` | Comma-separated user object IDs in the same directory. Start with just the owner. The owner must remain in this list. |
| `HUB_ENTRA_APP_ID` | Leave **absent** on first creation. The hook saves the application (client) ID for subsequent runs. Never substitute the enterprise application's object ID. |

`azd` supplies the current user's `AZURE_PRINCIPAL_ID` during provisioning. This user is also the initial local model evaluator. Do not override it with another person's identifier. Use the same account on subsequent runs: incremental deployment does not revoke earlier role assignments.

## Preview and provision

1. Check that the subscription supports resource-group budgets, regional gpt-5.1 Standard capacity and ACR Tasks. Run `azd provision --preview --no-prompt` first. Inspect the target and changes privately. Stop if unexpected resources would be affected.
2. Run `azd provision --no-prompt`. A monthly budget alerts the configured recipient at 80% of the amount. **Alerts do not stop consumption.** Check Cost Management after provisioning and monthly. If spend approaches the CHF 1,000 ceiling, suspend the workload.
3. Check the budget and recipient, the Swiss resource locations and the model version and SKU. Confirm the registry has no admin or anonymous access, the account and workspace disable local authentication, and only `ContainerAppSystemLogs` is routed to the workspace. Check the identity can read the hub repository and call the model but cannot push images. Allow time for role propagation.
4. Repeat the preview for the same environment. Keep the generated names in the ignored environment for later packages. Record only sanitised check results in the parent issue. A preview checks infrastructure, **not** Graph. Use `azd` 1.41.0 or later with preview hook suppression.

The [template](../infra/regional.bicep) pins Azure Verified Modules and disables module telemetry. The registry, model endpoint and Container Apps environment allow network access, not anonymous access to data. No app ingress exists at this stage. The registry is Basic; only the signed-in build operator can schedule hub builds using the granted roles. The app and operator get account-scoped model inference access, not directory rights.

On first provision `azd` validates the service image setting before the registry exists. The `.invalid` reference in `azure.yaml` is for that check only. The deployment module has no default image: the predeploy hook must supply the new ACR digest.

## UC-001 Document Intelligence

The [regional module](../infra/regional.bicep) adds a separate `FormRecognizer` S0 account in the same region as the hub. This is a **billable, per-page** service. Before provisioning, review the preview and the [two role assignments](../infra/access.bicep). The app identity and the normal deployer acting as local evaluator receive [Cognitive Services User](https://learn.microsoft.com/azure/role-based-access-control/built-in-roles/ai-machine-learning#cognitive-services-user) on this account only. This role includes permission to list keys. Local authentication is disabled; neither reader fetches or uses keys. These grants do not give anyone presenter access.

After owner authorisation, follow [Preview and provision](#preview-and-provision). Confirm the custom subdomain, Swiss location, S0 SKU, disabled local authentication and account-scoped roles. Provisioning supplies `AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT` for the next protected deployment. Do not copy an endpoint from a different environment.

For an authorised local evaluation, select the intended `azd` environment, sign in with the evaluator's Azure CLI account and run from the repository root:

```sh
AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT="$(azd env get-value AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT)" \
  uv run --locked --project src/backends/hub-api python src/backends/hub-api/check_layout.py --live
```

The [evaluation](../src/backends/hub-api/check_layout.py) reads the initial packages only (10 synthetic PDFs, 11 pages). It requests deletion of each analysis result and stops on failure. Azure can [retain inputs and results for up to 24 hours](https://learn.microsoft.com/azure/foundry/responsible-ai/document-intelligence/data-privacy-security). Never use this command on real material. Check the projected `data/synthetic/uc-001/layout-samples/` files privately before committing: only synthetic text, page/line spans, selection marks and the deletion warning flag belong there. Check both course pages in A, French accents in B, both observations in C and legible stationery text in D. Empty OCR is not proof of missing history. Do not publish raw SDK responses, operation identifiers, headers or traces.

The additional French study is read from the selected bytes in memory, never sent to Layout. The [offline tests](../src/backends/hub-api/tests/test_uc001_readers.py) do not need an Azure login or any sample captures.

## UC-001 extraction

For an authorised **billable** check of the extraction step, use the local evaluator's `az login` and the same private environment as the hub. Confirm that the existing model is gpt-5.1 **Standard** in Switzerland North. Do not substitute a Global or Data Zone deployment. Set `AZURE_OPENAI_ENDPOINT` to the account's OpenAI endpoint with `/openai/v1/` appended and `AZURE_OPENAI_DEPLOYMENT_NAME` to its deployment name. Do not supply a key.

From `src/backends/hub-api/` run `uv run --locked python check_extraction.py --live --language de --perspective hospital`. To check one case in another view, append `--cases B` and change the language and perspective. The command reads only the initial [sanitised OCR projections](../data/synthetic/uc-001/README.md#consumers-and-separation) for inference. It waits between cases to respect the regional quota and prints item IDs, states, reasons and evidence counts, not the documents or model response. Compare those states with the [evaluation table](implementation/uc-001-cost-approval.md#evaluation) after the run.

The model never receives page transcripts, answer keys, uploads, notes or user identities. The service checks each proposed passage against the original page index after inference. Unverified evidence needs human review, not a fallback answer. This check does not repeat Layout or publish a route.

## UC-001 evaluation

Use only the approved synthetic packages. From `src/backends/hub-api/`, use the [local evaluator configuration](#uc-001-extraction) and the same environment's [Layout endpoint](#uc-001-document-intelligence). Run `uv run --locked python evaluate_live.py --live`. This is billable: three clean rounds on A to D, 33 pages, 12 extractions and 12 presentations if all succeed. It spaces calls for the regional quota. The oracle runs after extraction, never as a model input. The command reports only timings, case and field codes. Record every discrepancy and failed request. `--rounds 1 --cases C` is a diagnostic, not a replacement for the full matrix.

For the [signed-in walkthrough](../src/frontends/hub/tests/presenter.mjs), use a presenter workstation with a desktop, Node 24 and Playwright Chromium. In `src/frontends/hub/`, set `HUB_PRESENTATION_ORIGIN` privately to the deployed HTTPS origin without a trailing slash. Run `npm run verify:presenter` for the completed example or `npm run verify:presenter -- --live` to include billable live cases. Sign in in the window as the assigned presenter. Do not share sign-in details. The browser uses a fresh context and does not export cookies, traces or credentials. The script is not part of CI.

To check the runner without Entra, first [start the loopback presenter](README.md#running-the-hub-locally), then run `npm run verify:presenter -- --loopback` in the frontend. This checks the introduction, technical diagram, dated Case B selection, eight recorded steps, original PDF and return path. It does not verify deployed access. With `--live`, the runner also exercises B's isolated practice and real source-bound edit separately, the inspection-only preview, grouped review, explicit readiness, D's unresolved stop and the examiner's final recap. Check the [full matrix](implementation/uc-001-cost-approval.md#verification) manually for translation meaning, missing evidence, human oversight and screen fit before sign-off.

## Presenter access

The [postprovision hook](../infra/directory/provision.py) uses the Azure CLI user's delegated Graph access, not the app identity. It derives the exact web callback from `HUB_CONTAINER_APP_NAME` and `HUB_ENVIRONMENT_DOMAIN`. It checks single-tenant sign-in, ID tokens only, normal ownership of both objects, required user assignment and the `Presenter` role. The [access decision](decisions/0008-provisioning-presenter-access.md) explains why these checks are separate from Azure resource permissions.

**First sign-in for each registration:** [Entra requires admin consent when user assignment is mandatory](https://learn.microsoft.com/entra/identity-platform/howto-restrict-your-app-to-a-set-of-users). A `Presenter` assignment does not grant that consent. After deployment, open the new hub URL, verify the tenant and application, and have an authorised administrator review the sign-in prompt on behalf of the organisation. Expect only `openid`, `profile` and `email` in the request. [Microsoft also displays “Maintain access”](https://learn.microsoft.com/entra/identity-platform/scopes-oidc#the-offline_access-scope) even for this ID-token-only flow, which issues no refresh token. Stop if additional permissions are requested. The hook does not grant consent. Do not add the administrator as a presenter just to test access.

**After consent:** Close all private windows used for administration. In a fresh browser profile open the hub and choose the assigned account. If the browser signs in silently, check the selected account in Entra before changing permissions. A 401 is not a request for more consent. The backend's `AUTH_PRINCIPAL_*` codes distinguish duplicate headers, encoding, JSON, provider, issuer, audience, claims and tenant errors without recording identity values. For an audience error, check that the [backend](README.md#deployed-request-boundary) and Easy Auth use the same sign-in application, not the managed identity. A valid identity without the expected tenant or exact `Presenter` role receives 403. Never copy headers, cookies, tokens or raw sign-in logs into a bug.

Start with the owner only. A colleague who occasionally presents needs their own demo-tenant account and the `Presenter` role, not a shared login or Azure resource permissions. Only change the list when the owner authorises an addition or removal:

1. Have an authorised administrator onboard the colleague into the demo tenant if needed. Onboarding does not grant access to the hub.
2. Add or remove that user's object ID in the **complete** `HUB_PRESENTER_IDS` list in the private environment. Keep the owner and everyone else who should retain access. Omitting a previous presenter revokes their direct grant. Do not add groups.
3. From the repository root, run `azd hooks run postprovision --no-prompt` in the selected environment. This applies the directory changes without redeploying resources. It removes obsolete Presenter assignments before adding new ones and verifies the result. It does not delete users or unrelated roles. Run it again and expect zero writes.
4. Confirm the assignment list matches the intended presenters. Use a fresh sign-in to check that the added colleague can open the hub and catalog, or that the removed colleague is refused. An existing session may still carry the old claims. For urgent revocation, restrict ingress until those claims are no longer valid.

**If Graph denies an operation:** Stop at the named operation. Do not repeat the entire Azure deployment with an elevated account. An authorised directory operator can run only the same hook in a separate local environment, with their own sign-in and the verified environment name, region, generated app name and domain, tenant, normal owner, presenter list and existing client ID. Exchange those inputs privately, not the whole `.azure/` folder. The operator is not automatically a presenter. Verify again with the normal account.

**If a run is interrupted:** Check for the saved `HUB_ENTRA_APP_ID`. If it is missing but a tagged registration already exists, verify its tenant, environment tag, owner, role and exact callback before restoring the client ID locally. Do not delete the binding to create another registration. Conflicting registrations, owners, group grants or sign-in settings require manual review before retrying.

## Deploy the protected website

Use the same normal account and selected `azd` environment. From the repository root, review the tracked build inputs and run **`azd deploy hub --no-prompt`**. Use this command again for code-only releases. Run `azd provision --no-prompt` first for infrastructure changes. [Presenter-only changes](#presenter-access) need just the directory hook, not a deployment. Do not run a local image build, pass `--from-package`, or set the release image manually.

1. The [predeploy hook](../infra/rollout.py) verifies the deployment target and checks Graph **without writing**. For an existing app it verifies authentication before touching the image. ACR Tasks builds a fresh Linux image using only tracked files allowed by [`.dockerignore`](../.dockerignore). The hook checks the run, repository, unique tag and digest before saving `HUB_RELEASE_IMAGE` in the local environment.
2. `azd` passes the prebuilt image through to the [service module](../infra/hub.bicep). The new revision has internal ingress, a managed identity, TCP probes and zero to one replica. The [image](../infra/Dockerfile) starts one API worker. There is a short interval of internal-only access during a rollout. Deploy between presentations.
3. The postdeploy hook waits for the latest revision to become ready, checks the digest, scale and HTTPS settings, and reads back the sign-in policy and Entra assignments. Only then does it reapply the module for external HTTPS. It checks signed-out requests to `/` and `/api/demos` and verifies the Entra login redirect. Native clients can receive 401 instead of a browser redirect.
4. Open `https://<HUB_CONTAINER_APP_NAME>.<HUB_ENVIRONMENT_DOMAIN>/` using the values in your private environment. The staging address with `.internal.` is not the presentation URL. Sign in as the assigned presenter and confirm the UC-001 entry opens both modes. Inspect the [completed example](../data/synthetic/uc-001/README.md#completed-case-b) first. Then use live processing for Case B with the prepared and uploaded synthetic study, and for Case D with the unrelated scan. Check both roles against the [verification matrix](implementation/uc-001-cost-approval.md#verification). In another clean browser profile, verify an authorised test account **without** the role cannot open the hub or its API. Never publish sign-in URLs, claims, cookies or identifiable screenshots.

**Failure handling:** A failed build stops deployment without selecting an earlier image. Authentication drift on an existing public app or a failed promotion check triggers a return to internal ingress. Confirm the actual ingress setting before retrying. Inspect Azure privately, fix the cause and rerun the full deployment; never enable public ingress manually. For directory drift, review the intended presenter list and follow [Presenter access](#presenter-access). An unsigned redirect is not proof of a successful presenter sign-in.

### UC-001 staging check

Before public promotion the rollout runs one [fixed verification command](../src/backends/hub-api/src/hub_api/uc001/release.py) through the [Container Apps console](https://learn.microsoft.com/azure/container-apps/container-console) on the verified internal revision. The deployment operator must already have console access and the CLI must support `az containerapp exec`. The check reads the reviewed projection, uses managed identity for Layout on B's letter and D's scan and for one regional extraction, then checks the study and timing corrections without a model call. This is billable once per rollout, never per cold start. The command reports only a fixed outcome. A missing replica, denied console, timeout or failed check blocks promotion. Do not add an unprotected test endpoint or grant additional permissions to work around it.

## Verify access after deployment

Test the public host in separate browser profiles. In each profile open `/`, `/api/demos`, a deep link such as `/demos/uc-001` and a real asset from the built page. Use a private browser session for each account; do not share a session, copy tokens or publish the host.

| Session | Expected result |
| --- | --- |
| Signed out | A challenge to the configured Entra application or a native-client 401. No hub content. |
| Assigned presenter | The page, deep link, asset and catalog return 200. Before a demo is published, expect `[]` and an unavailable-demo message on its deep link, not a working demo. |
| Unassigned tenant account | No hub content or API data. Entra can refuse sign-in with `AADSTS50105`, or the request can return 403. An administrator is not automatically a presenter. |

Verify that Easy Auth controls the only ingress, requires HTTPS and has no exclusions or additional ports. Compare the [backend bindings](README.md#deployed-request-boundary) with the provider settings. Never expose an endpoint to inspect claims. After the one-hour session expires, refresh the catalog. Expect a return to sign-in, not a login page rendered as JSON. Existing Entra sign-in may complete silently.

Use the [offline directory tests](../infra/README.md#local-checks) for grant and removal scenarios. Do not provision another environment or grant temporary access just for this check. Verify each real change as described under [Presenter access](#presenter-access).

## Idle behaviour and cost response

Phase one uses [one API process](decisions/0010-single-api-process.md). Scale-to-zero, a restart or a rollout can invalidate an open live analysis. If the demo reports that the analysis cannot be verified, explicitly rerun it and review the new findings. Do not pin a warm replica or disable verification. [Shared signing](../backlog/shared-snapshot-signing.md) is deferred.

1. After an idle period, check the active revision's replica count in Container Apps **before** opening the site. Expect zero. Open the site and confirm a replica starts and sign-in is still enforced. Check the active revision is healthy, receives all traffic and uses the expected ACR digest.
2. In Cost Management, select the verified group, **Actual cost** and **Month to date**. Check the billing currency and group by service. During replacement, include both groups in the subscription view. Compare posted spend and forecast with the [budget](#prepare-a-private-environment) and the CHF ceiling. No rows means billing is pending, not zero cost. Repeat after charges post, monthly and on each alert.
3. At the 80% alert, notify the owner, identify the growing service and pause nonessential builds and evaluations. If projected spend threatens CHF 1,000, suspend the affected work before the limit. For application traffic, restrict the verified app to internal ingress with HTTPS still required, as in the [rollout hook](../infra/rollout.py). Confirm external traffic stops. This does not stop separate evaluations, registry or log charges.
4. Resolve the cause and check the forecast before resuming. Restore public access only through the [protected deployment](#deploy-the-protected-website), then repeat the access checks. Do not increase the budget to silence an alert.

## Replace an environment

Azure [cannot rename a resource group](https://learn.microsoft.com/azure/azure-resource-manager/management/frequently-asked-questions#can-a-resource-group-be-renamed). Do not reprovision an old environment under a new group prefix: its other resource names would still be reserved.

1. Create a separate `azd` environment. Set only the intended subscription, location, budget, model capacity and directory inputs. Do not copy the old `.env`, resource names, application ID, domain or image digest.
2. Preview the new target, provision and deploy it. Check that its group, app registration, callback and registry are distinct. Verify the budget, named presenters and sign-in redirect. Monitor the combined spend during overlap.
3. Have the owner complete consent on the **new** registration. Verify the normal presenter reaches the catalog and an unassigned account is refused. Redirects alone do not verify access.
4. Before retiring the previous group, recheck the subscription, group tag, contents, locks and the replacement's distinct bindings. Target the original group explicitly, never the new default environment. Confirm the original group is gone and the new site still works. Removing a group does not remove its Entra objects.

## Cleanup

Keep the presentation environment deployed. Only retire an explicitly approved, disposable environment. Verify its subscription, `azd-env-name` tag, inventory, locks and directory binding against the private environment. Stop on a mismatch or unexpected resource.

Run `azd down --environment <disposable-environment>` interactively and review the targets. Do not force deletion or purge soft-deleted resources. Acknowledgement is not completion: wait for the original group to be absent and verify there are no remaining active resources in its scope. Recheck the retained site and its budget, and check for further charges after billing catches up.

Removing a group does not remove its [Entra objects](decisions/0008-provisioning-presenter-access.md). Keep the private binding until an authorised directory operator verifies the old application ID, callback, ownership and assignments against the retired environment and independently approves directory cleanup. Never select an application by display name alone.
