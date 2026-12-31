# Hub documentation

Use this folder for material shared across the hub: audience and goals, presenter guidance, architecture, development setup, and Azure deployment or operations. Link to the [use case catalog](../use-cases/README.md) for current demo scopes rather than copying them here.

New to Swiss healthcare? Start with the [Swiss healthcare primer](swiss-healthcare-primer.md), which explains the actors, the money and data flows, and the key terms the use case specs rely on.

How the hub is built and run:

- [Hub requirements](hub-requirements.md): what every demo and the hub itself must do, such as languages, sign-in, and design.
- [Decisions](decisions/README.md): the choices that affect several demos, and why we made them.
- [Implementation plans](implementation/README.md): how each use case is built, with links to its GitHub issues.
- [Design system](design-system.md): the landing page, language and perspective controls, and review panels.
- [Azure operations](azure-setup.md): private configuration, rollout, access changes, budget response and teardown.
- [Foundation verification](#verify-the-foundation): repeat the shell checks and collect evidence before sign-off.

Keep maintained diagrams in [diagrams](diagrams/README.md). Drafts from envisioning sessions belong in [workshops](../workshops/README.md).

## Local foundation checks

Use Node.js 24 with npm, Python 3.12 and uv. From the repository root, run each block in a separate shell. No Azure login, Docker Desktop or local container engine is needed.

```sh
cd src/frontends/hub
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

```sh
cd src/backends/hub-api
uv sync --locked
uv run --locked ruff check
uv run --locked ruff format --check
uv run --locked pytest -q
uv build --wheel
```

Run the [infrastructure checks](../infra/README.md#local-checks) from the root too. [Hub CI](../.github/workflows/ci.yml) also builds the [combined image](../infra/Dockerfile) on a hosted Linux runner and checks that it starts, excludes the development entry point and denies unsigned requests. It never publishes an image. [Release builds](decisions/0009-remote-container-builds.md) use Azure Container Registry Tasks, not a developer machine.

## Running the hub locally

Build the frontend first using the commands above. From `src/backends/hub-api/`, run `uv run --locked python dev.py --presenter` and open [the hub](http://127.0.0.1:8000/). Select [UC-001](http://127.0.0.1:8000/demos/uc-001) and explore the completed example without Azure calls. Switch between German, French, Italian and English in the header. For a billable live run, use the authorised evaluator's [Document Intelligence](azure-setup.md#uc-001-document-intelligence) and [model settings](azure-setup.md#uc-001-extraction) with `AZURE_TOKEN_CREDENTIALS=AzureCliCredential`. Rebuild after frontend changes.

The Playwright suite starts its own loopback server on port 4173. If that port is occupied, select a free port with `HUB_TEST_PORT=44173 npm run test:browser` rather than reusing another server. The suite exercises the UC-001 registration and [test-only workspaces](../src/frontends/hub/tests/browser/fixture.tsx) with offline responses. Test workspaces are not included in the deployed image. For the separate signed-in walkthrough see [UC-001 evaluation](azure-setup.md#uc-001-evaluation).

The [development entry point](../src/backends/hub-api/dev.py) binds only to `127.0.0.1`. Without `--presenter` it returns 401. With the flag it uses one fixed fictional presenter, ignores incoming identity headers and grants no Azure permissions. Do not forward the port or expose it through a tunnel. Stop with Ctrl+C.

## Verify the foundation

Use the [verification matrix](implementation/hub-foundation.md#verification) for scope. Record results, not configuration, in the [parent issue](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/1). Keep local simulations separate from live checks. For each row give the revision, command or manual action, observed outcome and any missing evidence. Do not mark a requirement Implemented before sign-off.

1. Run the [local checks](#local-foundation-checks). Review `src/frontends/hub/node_modules/.playwright-results/` after `npm run test:browser`. Each language and width has screenshots of the empty, failed and populated catalog and both review perspectives. Check for clipped text at 1366 x 768 and 1920 x 1080, including the longest labels. Compare the notices, reviewer, source and actions against the [design system](design-system.md). The populated entries are fixtures, not deployed demos.
2. Run the built hub [on loopback](#running-the-hub-locally). Check `/` and `/api/demos` without `--presenter` (401), then restart with it (200). Use Tab, Shift+Tab and Enter to change languages and refresh the catalog. Check that keyboard focus stays visible, including under the sticky header. Use the browser suite for case retention, the single-perspective indicator, both perspectives, source opening and review actions. Review automated accessibility findings alongside keyboard and visual checks.
3. In a clean browser profile, inspect the built page's Network and Storage panels. Expect the same-origin page, assets and catalog request, with no analytics or saved demo state. Do not export network traces. Check that the production image disables access logs and that only platform system events reach the workspace.
4. Review the hosted checks and GitHub secret scanning privately. If scanning is disabled or unavailable, record the check as pending, not as zero findings. Compare the [Azure deployment](azure-setup.md#preview-and-provision) with the templates and confirm the running image digest equals the successful registry build. A failed build must stop before deployment.
5. Complete the [live access checks](azure-setup.md#verify-access-after-deployment) and [idle and cost checks](azure-setup.md#idle-behaviour-and-cost-response). Report only sanitised outcomes. A successful local run does not establish Entra access, and an alert definition is not evidence of actual spend.

## Deployed request boundary

The [production entry point](../src/backends/hub-api/src/hub_api/main.py) must run **only behind Container Apps built-in authentication**. The platform authenticates users, checks the issuer and audience, and supplies the [identity headers](https://learn.microsoft.com/azure/container-apps/authentication#access-user-claims-in-application-code). The backend does not validate a token itself. It denies access without the Container Apps environment marker, a valid `AZURE_TENANT_ID` and the sign-in application's `HUB_ENTRA_APP_ID`. This is not the managed identity's `AZURE_CLIENT_ID`. Never expose the application port directly.

The [presenter check](../src/backends/hub-api/src/hub_api/access.py) runs before the API, frontend files and page fallback. Missing or malformed identity returns 401; the wrong tenant or lack of the exact `Presenter` role returns 403. Only page routes fall back to `index.html`. Missing assets and unknown API routes stay errors. Responses are not cached, and diagnostics omit claims, identifiers and request data.

When present, the [issuer and audience](https://learn.microsoft.com/entra/identity-platform/id-token-claims-reference) must match the tenant's v2 issuer and the sign-in application. Easy Auth's `auth_typ` can name Entra directly. A missing or generic scheme needs the Entra [provider header](https://learn.microsoft.com/azure/app-service/configure-authentication-user-identities) or the exact issuer. For an unfamiliar scheme, at least two of the provider header, issuer and audience must match. A different built-in provider or conflicting header is rejected. None of these signals replaces the tenant and role checks.
