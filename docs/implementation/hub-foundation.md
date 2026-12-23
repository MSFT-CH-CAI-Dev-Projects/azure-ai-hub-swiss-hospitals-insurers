# Implementation plan: Hub foundation

**Status:** Implemented ([verification evidence](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/1#issuecomment-7965548040) and [owner sign-off, 2026-12-23](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/1#issuecomment-7965815099))

**Spec:** [Hub requirements](../hub-requirements.md)

**Parent issue:** [#1](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/1)

**Hub requirements:** [HUB-001 to HUB-019](../hub-requirements.md#overview). The [verification table](#verification) separates checks possible on the shell from those that need the first real demo.

**Decisions:** [0001 infrastructure](../decisions/0001-bicep-and-azd-for-infrastructure.md), [0002 workflow](../decisions/0002-specs-in-repo-work-in-github-issues.md), [0003 stack](../decisions/0003-react-and-fastapi-stack.md), [0004 hosting](../decisions/0004-azure-container-apps-hosting.md), [0005 AI and region](../decisions/0005-switzerland-north-and-ai-services.md), [0006 sign-in](../decisions/0006-sign-in-with-entra-id-and-user-assignment.md), [0007 CI](../decisions/0007-ci-in-github-actions-manual-deployment.md), [0008 presenter provisioning](../decisions/0008-provisioning-presenter-access.md) and [0009 remote builds](../decisions/0009-remote-container-builds.md).

## Summary

A presenter signs in once, chooses a language and opens an available demo. One Azure Container App serves both the React frontend and the FastAPI backend, so opening a source document is subject to the same access check as opening the hub. Build and verify this foundation before the [UC-001](uc-001-cost-approval.md) build; until then, show an honest empty catalog rather than links to unfinished demos.

## Architecture

The [frontend](../../src/frontends/hub/), [backend](../../src/backends/hub-api/) and [image recipe](../../infra/Dockerfile) share one [CI workflow](../../.github/workflows/ci.yml). Run the [local checks](../README.md#local-foundation-checks) without a container runtime.

### H3 design brief

- **Surface and audience:** A showcase for a presenter sharing the hub on a projector, followed by a compact workspace for the selected demo.
- **Message:** Explore a fictional case from the hospital or insurer perspective. Show only working demos; distinguish an empty catalog from a failed request.
- **Primary action:** Choose a demo, then switch perspective without losing the case. Use a split hero with Swiss alpine imagery, an editorial list and a sticky workspace header, as described in the [design system](../design-system.md).

### Components

```mermaid
flowchart LR
    P["Presenter's browser"] -->|"HTTPS"| Auth
    T["Existing: demo Entra tenant"] <--> Auth
    subgraph App["New: one Container App"]
        Auth["Built-in sign-in"] --> Gate["FastAPI: require Presenter"]
        Gate --> Web["Built React app and assets"]
        Gate --> API["/api: catalog, then demo routes"]
    end
    Dev["Owner: azd"] -->|"Graph hook"| T
    Dev -->|"Submit source"| Build["New: ACR Tasks"]
    Build -->|"Build and push"| Registry["New: private registry"]
    Registry -->|"Identity-based pull"| App
    App -->|"Platform events only"| Logs["New: Log Analytics"]
    API -.->|"First used by UC-001"| Model["New: regional gpt-5.1"]
```

### Request boundary

- Configure Container Apps authentication for the tenant-specific v2 issuer, this application's audience and `RedirectToLoginPage` with Entra. Register only the exact HTTPS web callback `https://<app-host>/.auth/login/aad/callback`. Enable ID tokens only, with no client secret, no access-token request and no anonymous exclusions.
- The redirect policy applies to **all** paths. Set `login.cookieExpiration` to `FixedTime` with a one-hour lifetime. Use `fetch` with `redirect: "manual"` on same-origin API routes; on `opaqueredirect` or 401, clear demo state and navigate to sign-in instead of following a cross-origin redirect as JSON. Keep 403 distinct. An administrator without `Presenter` sees no hub content.
- Put one [guard](../../src/backends/hub-api/src/hub_api/access.py) before API routing, static files and the single-page app fallback. Trust `X-MS-CLIENT-PRINCIPAL` **only because** built-in authentication controls the sole ingress and prevents external callers from supplying identity headers. Require the configured tenant and exact `Presenter` role on every request. Reject missing or malformed identity (401) and wrong tenant or role (403). Never log the principal. Unknown `/api` routes stay API errors. Use TCP probes, not a public health route.
- The production process requires the [platform-provided `CONTAINER_APP_NAME`](https://learn.microsoft.com/azure/container-apps/environment-variables) and the same `AZURE_TENANT_ID` and `HUB_ENTRA_APP_ID` as Easy Auth. The marker prevents accidental local use; it is not proof of authentication. The release gate verifies both bindings before enabling public ingress. Verify the [claim mapping and provider checks](../README.md#deployed-request-boundary) against the real Container Apps ingress in H6.
- For [local development](../README.md#running-the-hub-locally) only, bind to loopback and allow an explicitly enabled fixed test presenter. Exclude that entry point from the deployed image. Without it, local requests without authentication fail too. The stand-in grants no Azure permissions.

### Provisioning order

See the [setup and cleanup guide](../azure-setup.md) and the [Bicep entry point](../../infra/main.bicep). H4 provisions the base only. The [access module](../../infra/access.bicep) treats the normal deployer as the local evaluator; [directory provisioning](../../infra/directory/provision.py) is a separate `postprovision` hook. Follow the [presenter runbook](../azure-setup.md#presenter-access) to change assignments without redeploying the base.

1. The owner runs `azd provision` using root `azure.yaml` and `infra/main.bicep` to create `rg-healthcare-hub-<resourceToken>` and shared resources. Prefer pinned Azure Verified Modules, derive names from `resourceToken`, tag with `azd-env-name` and take location from `AZURE_LOCATION`. Reject an environment outside Switzerland North. For a [replacement](../azure-setup.md#replace-an-environment), choose a fresh environment name.
2. After provisioning, derive the public app host from the app name and environment default domain. The [directory hook](../decisions/0008-provisioning-presenter-access.md) creates or verifies the single-tenant registration, `Presenter` user role and enterprise application with `appRoleAssignmentRequired`. Verify that the normal deploying account owns **both** objects. Read back the exact callback and assignments. The owner arranges [one-time admin consent](../azure-setup.md#presenter-access) for the new registration; the running app needs no tenant administration rights.
3. The owner submits an allowlisted source context to [ACR Tasks](../decisions/0009-remote-container-builds.md). Exclude `.azure/`, credentials, environment files, test data and repository history before upload. Wait for success and pass the new image digest to the `containerapp` service as a prebuilt image. Stop on failure. No Docker Desktop or local image build.
4. Use `azd deploy hub` with [revision-based deployment](https://learn.microsoft.com/azure/developer/azure-developer-cli/container-apps-workflows) to apply the [service Bicep module](../../infra/hub.bicep) using that image without pulling or rebuilding it locally. Stage each release internally. Before enabling external HTTPS, the [rollout hook](../../infra/rollout.py) must read back an enabled auth platform and Entra provider, required sign-in with no excluded paths, correct issuer, client ID, audience and verified directory setup. Only then reapply the module to publish the same image. No public placeholder. Preflight subsequent deployments too; restrict ingress and stop on auth drift.
5. For presenter-only changes run the [directory hook](../azure-setup.md#presenter-access); for code changes repeat the remote build and deployment. Verify that repeat runs preserve the app identity and don't duplicate grants. Document cleanup of the dedicated Entra objects separately: deleting a resource group does not delete them.

## Azure services

Checked **2026-12-22** against Microsoft Learn and the subscription's provider locations, AI SKUs and model catalog. All regional resources below are offered in **Switzerland North**. Directory and billing operations are control-plane services, not destinations for case documents. Availability does not reserve deployment capacity.

| Service | Purpose in the hub | Region and availability (checked on) | Authentication |
| --- | --- | --- | --- |
| [Container Apps](https://learn.microsoft.com/azure/container-apps/scale-app) | Consumption, one active revision, HTTP scaling from 0 to 1 replica with [one API worker](../decisions/0010-single-api-process.md). [TCP probes](https://learn.microsoft.com/azure/container-apps/health-probes). | Switzerland North, 2026-12-23 | [Built-in Entra sign-in](https://learn.microsoft.com/azure/container-apps/authentication-entra) and [injected claims](https://learn.microsoft.com/azure/container-apps/authentication). |
| [Container Registry](https://learn.microsoft.com/azure/container-registry/container-registry-rbac-abac-repository-permissions), [ACR Tasks](https://learn.microsoft.com/azure/container-registry/container-registry-quickstart-task-cli) and [managed identity](https://learn.microsoft.com/azure/container-apps/managed-identity-image-pull) | Basic registry, remote quick builds, no admin account or anonymous pull. Enable ARM audience tokens for image pull. | Switzerland North, 2026-12-22 | Grant Tasks Contributor to the build operator. In ABAC repository mode, grant Repository Writer to the deployer and Repository Reader to the app's user-assigned identity for the hub repository. |
| [Azure Monitor](https://learn.microsoft.com/azure/container-apps/log-options) and [Log Analytics](https://learn.microsoft.com/azure/azure-monitor/reference/supported-logs/microsoft-app-managedenvironments-logs) | Environment destination `azure-monitor`; route only `ContainerAppSystemLogs` via diagnostic settings. No workspace keys or stored console or request logs. | Switzerland North, 2026-12-22 | Platform routing, workspace local auth disabled, operator access via Azure roles. |
| [Foundry Models](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability) | `AIServices` S0, gpt-5.1 `2025-11-13`, `Standard`, configurable capacity. [Regional processing](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types) stays in the Swiss geography, not necessarily a single datacentre. | Switzerland North, 2026-12-22 | Disable local auth. Give the app identity [Cognitive Services OpenAI User](https://learn.microsoft.com/azure/role-based-access-control/built-in-roles/ai-machine-learning) on this account only. |
| [Entra ID](https://learn.microsoft.com/entra/identity-platform/howto-restrict-your-app-to-a-set-of-users) and [Graph](../decisions/0008-provisioning-presenter-access.md) | Named users only. No shared account, multitenant audience or automatic enrolment. | Tenant-wide, 2026-12-22 | Delegated operator at provision time; platform session cookie at runtime. |
| [Cost Management](https://learn.microsoft.com/azure/cost-management-billing/costs/tutorial-acm-create-budgets) | Monthly resource-group budget equivalent to CHF 900, alert the configured recipient at 80% actual spend. | Resource-group scope, 2026-12-22 | Deployer with budget write access. |

**Bicep references checked on the same date.** Pin module versions and check their emitted resources in the build. The reference versions for direct resources are:

| Area | Resource types and API versions |
| --- | --- |
| Base | [Resource group](https://learn.microsoft.com/azure/templates/microsoft.resources/2024-03-01/resourcegroups) `2024-03-01`, [user-assigned identity](https://learn.microsoft.com/azure/templates/microsoft.managedidentity/2023-01-31/userassignedidentities) `2023-01-31`, [role assignments](https://learn.microsoft.com/azure/templates/microsoft.authorization/2022-04-01/roleassignments) `2022-04-01`, [registry](https://learn.microsoft.com/azure/templates/microsoft.containerregistry/2025-11-01/registries) `2025-11-01`. |
| App | [Managed environment](https://learn.microsoft.com/azure/templates/microsoft.app/2025-01-01/managedenvironments), [container app](https://learn.microsoft.com/azure/templates/microsoft.app/2025-01-01/containerapps) and [auth configuration](https://learn.microsoft.com/azure/templates/microsoft.app/2025-01-01/containerapps/authconfigs) `2025-01-01`. |
| Operations | [Workspace](https://learn.microsoft.com/azure/templates/microsoft.operationalinsights/2023-09-01/workspaces) `2023-09-01`, [diagnostic settings](https://learn.microsoft.com/azure/templates/microsoft.insights/2021-05-01-preview/diagnosticsettings) `2021-05-01-preview`, [budget](https://learn.microsoft.com/azure/templates/microsoft.consumption/2024-08-01/budgets) `2024-08-01`. |
| AI | [Account](https://learn.microsoft.com/azure/templates/microsoft.cognitiveservices/2025-06-01/accounts) and [deployment](https://learn.microsoft.com/azure/templates/microsoft.cognitiveservices/2025-06-01/accounts/deployments) `2025-06-01`. Check SKU and model version before opening the app. |

H4's [pinned modules](../../infra/regional.bicep) use these additional schemas, checked on 2026-12-22: [group `2025-04-01`](https://learn.microsoft.com/azure/templates/microsoft.resources/2025-04-01/resourcegroups), [identity `2024-11-30`](https://learn.microsoft.com/azure/templates/microsoft.managedidentity/2024-11-30/userassignedidentities), [registry `2025-06-01-preview`](https://learn.microsoft.com/azure/templates/microsoft.containerregistry/2025-06-01-preview/registries) and [environment `2026-01-01`](https://learn.microsoft.com/azure/templates/microsoft.app/2026-01-01/managedenvironments). The workspace and budget are direct resources to avoid reading shared keys and to keep the budget at resource-group scope.

H6 uses Azure Verified Module `avm/res/app/container-app:0.23.1` for the [app](https://learn.microsoft.com/azure/templates/microsoft.app/2026-01-01/containerapps) and [auth configuration](https://learn.microsoft.com/azure/templates/microsoft.app/2026-01-01/containerapps/authconfigs), both `2026-01-01`. These schemas and [single-revision readiness](https://learn.microsoft.com/azure/container-apps/revisions) were checked on 2026-12-22. Follow the [rollout runbook](../azure-setup.md#deploy-the-protected-website) for failure handling and browser verification.

## Data and contracts

- **Catalog:** `GET /api/demos` returns a list of available demo descriptors. `id` selects a registered frontend route and translation keys. `perspectives` is a non-empty subset of `hospital`, `insurer`. An empty array is a valid result, unlike a failed request. The first deployment returns `[]`; the example below is a component test, not a published entry.

```json
[
  { "id": "uc-001", "perspectives": ["hospital", "insurer"] }
]
```

- **Shell:** `src/frontends/hub/` owns translation resources (`de` by default, `fr`, `it`, `en`), Swiss formatting helpers, shared design tokens, notices and review controls. The landing page lists supported perspectives, not a fictitious current perspective. On demo routes one sticky labelled indicator or switch changes the content, accent, icon and reviewer together. Language and perspective changes do not remount the open case.
- **Session:** Keep demo data in the current tab's memory only. Clear it on reset or sign-out. No analytics, user profile endpoint, persistent browser store, server session database or identifiable access logs. Only the platform manages the authentication cookie.
- **Failures:** Emit only allowlisted operational codes such as `LAYOUT_DELETE_FAILED` to the [live console stream](https://learn.microsoft.com/azure/container-apps/log-streaming), without request details or identifiers. Disable access logs and SDK payload logging. Do not persist console output. Show the presenter a translated failure or warning when the action needs attention.
- **Configuration:** Read endpoints and deployment names from the environment. Keep tenant, subscription and user identifiers in the [ignored local environment](https://learn.microsoft.com/azure/developer/azure-developer-cli/environment-variables-faq), not in templates, command output, screenshots or CI. Derive the issuer from the deployment tenant. Never pass browser credentials to Azure AI.

## AI design

The shell has no prompt or inference endpoint. It passes the selected language and perspective explicitly to each demo. The first integration, including the Python clients, grounding and safety checks, is specified in [UC-001](uc-001-cost-approval.md#ai-design). No demo can present unreviewed output as a decision.

## Evaluation

| Case | Expected result | How we check |
| --- | --- | --- |
| No published demos vs failed catalog request | A translated empty state vs a distinct retryable error. | Vitest and Playwright with controlled responses. |
| Single- and dual-perspective test descriptors | Correct indicator or switch; case and language survive changes. | Test-only component harness, never a demo entry in Azure. |
| Absent, invalid, unassigned and assigned principals | Only the assigned presenter gets the page, files and API response. | Parameterised FastAPI tests and signed-in Azure checks below. |

## Work packages

One `hub` Task and one pull request per row, in order. CI runs without an Azure login. The final verification comment and product owner sign-off precede the status changes.

| # | Work package | Done when | Issue |
| --- | --- | --- | --- |
| <a name="h1"></a>H1 | Project skeleton and CI | Locked npm and uv projects build and test without a local container runtime. GitHub Actions on pull requests and `main` runs TypeScript, ESLint, Vitest, Vite build, Ruff, pytest and a disposable image build on hosted Linux without Azure access. The initial app denies requests by default. | [#2](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/2) |
| <a name="h2"></a>H2 | Request boundary and catalog | `src/backends/hub-api/` protects the catalog, deep links, assets and API errors. Tests cover the role matrix, API vs page routing, code-only diagnostics and absence of the local stand-in from the image. | [#3](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/3) |
| <a name="h3"></a>H3 | Multilingual shell | Using `frontend-design`, implement the catalog, switches, shared notices, review controls and Swiss formatting. Playwright exercises empty, error and test entries in all languages at both screen sizes, including keyboard and accessibility checks. | [#4](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/4) |
| <a name="h4"></a>H4 | Regional base | Root `azure.yaml` and `infra/main.bicep` provision the group, registry, identity, roles, environment, logs, model and budget with `azd provision` in an empty environment. Include the designated local evaluator's account-scoped OpenAI User grant. CI builds and lints every Bicep entry point. | [#5](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/5) |
| <a name="h5"></a>H5 | Directory provisioning | Run [0008](../decisions/0008-provisioning-presenter-access.md) against the target tenant, then repeat with no writes. Simulated tests cover ambiguous targets, denied operations, removal and delayed replication. No directory write permission is assigned to the hub. | [#6](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/6) |
| <a name="h6"></a>H6 | Protected rollout | ACR Tasks builds the release image in Azure. Service Bicep delivers its digest behind sign-in. A failed build or preflight stops rollout. A clean deployment, repeat provision and code-only redeploy succeed without a local container runtime. | [#7](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/7) |
| <a name="h7"></a>H7 | Verification and runbook | Document setup, rollout, access changes, teardown, cost response and the verified build, run and test commands, including the Stack line. Provide repeatable checks and sanitised evidence for the matrix below. | [#8](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/8) |

## Verification

Follow the [verification runbook](../README.md#verify-the-foundation) and post results and evidence in the `hub` parent issue. The foundation can be signed off and marked Implemented when **all foundation checks** below pass. Only mark the requirements assigned to the foundation Implemented then. The others stay Agreed until [UC-001 verification](uc-001-cost-approval.md#verification); they do not block its build.

| Requirement | Foundation check | Closed by |
| --- | --- | --- |
| HUB-001, HUB-002, HUB-018 | Inspect test data and the translated synthetic, non-clinical and unreviewed-content notices. | UC-001: fixture README and every demo screen |
| HUB-003, HUB-004 | Check the review component requires a reviewer and an action. | UC-001: live findings and sources |
| HUB-005, HUB-006, HUB-010 | Exercise all four languages, both perspective modes and the empty catalog. | UC-001: working entry, open case and AI output |
| HUB-007, HUB-008, HUB-009, HUB-016 | Review screenshots at 1366 × 768 and 1920 × 1080 in every language. Check tokens, overflow, contrast, focus order, keyboard-only use, WCAG 2.2 AA and Swiss date, time and number examples. | Foundation |
| HUB-011 | Test a deep link, asset and API signed out, as owner, and as an unassigned tenant account. Verify only the platform can supply trusted claims, `Presenter` arrives and expired sessions return to sign-in. Check the intended assignments and [simulate grants and removals offline](../../infra/directory/tests/test_provision.py). Verify real changes [when the owner authorises them](../azure-setup.md#presenter-access). | Foundation |
| HUB-012, HUB-013, HUB-014 | Review secret scanning and compiled Bicep; deploy into an empty environment without portal edits. Check identity pull, local auth disabled, Swiss locations and exact model SKU. Repeat with no directory changes. | Foundation |
| HUB-015 | Observe zero replicas after idle, then wake the app. Inspect alert recipient, amount and threshold. Check actual monthly spend in Cost Management, not just the budget definition. | Foundation |
| HUB-017 | Inspect network traffic, log destinations and running app output. Confirm no tracking, principal data, request bodies or server-side demo history. | Foundation |
| HUB-019 | From a machine without a container runtime, confirm the ACR run and deployed digest match. Simulate an unavailable build and confirm no local fallback or stale deployment. Check CI needs no Azure access. | Foundation |

## Risks

- **Permission and claim differences:** The first protected rollout must prove the real role claim mapping and delegated Graph permissions. Stop on a missing role or denied operation; never weaken the guard or grant directory rights to the app.
- **Cold start and spend:** Open the hub before a presentation. A budget is a delayed warning, not a spending cap. Limit replicas and model capacity, check costs after deployment and monthly, and suspend costly workloads before the ceiling is at risk. Account for registry and log costs even at zero replicas.
- **Live review continuity:** A restart, scale-to-zero or redeployment can invalidate browser-held evidence. Require a presenter-initiated rerun rather than accepting an unverifiable result. Revisit [shared signing](../../backlog/shared-snapshot-signing.md) before scaling out.
- **Model lifecycle:** Recheck capacity before provisioning. The [published retirement](https://learn.microsoft.com/azure/foundry/openai/concepts/model-retirement-schedule) is 2027-07-13. A replacement needs a new decision and evaluation; no silent switch to Global or Data Zone.

## Open points

- **Before the first deployment:** [Install `azd`](https://learn.microsoft.com/azure/developer/azure-developer-cli/install-azd). Confirm resource deployment and [role assignment permissions](https://learn.microsoft.com/azure/role-based-access-control/role-assignments-steps) including registry conditions; Contributor alone is insufficient. Identify the directory operator, local evaluator and unassigned test account in local configuration only.
- **Budget:** Confirm the subscription offer supports budgets at resource-group scope. Configure the recipient and billing currency locally. If billing is not in CHF, use a conservative converted amount and review the exchange rate monthly.
