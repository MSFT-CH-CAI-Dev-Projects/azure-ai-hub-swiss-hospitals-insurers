# Hub documentation

Use this folder for material shared across the hub: audience and goals, presenter guidance, architecture, development setup, and Azure deployment or operations. Link to the [use case catalog](../use-cases/README.md) for current demo scopes rather than copying them here.

New to Swiss healthcare? Start with the [Swiss healthcare primer](swiss-healthcare-primer.md), which explains the actors, the money and data flows, and the key terms the use case specs rely on.

How the hub is built and run:

- [Hub requirements](hub-requirements.md): what every demo and the hub itself must do, such as languages, sign-in, and design.
- [Decisions](decisions/README.md): the choices that affect several demos, and why we made them.
- [Implementation plans](implementation/README.md): how each use case is built, with links to its GitHub issues.
- [Design system](design-system.md): the landing page, language and perspective controls, and review panels.
- [Azure setup](azure-setup.md): private configuration, budget alerts, regional provisioning and teardown.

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
uv run --locked pytest
uv build --wheel
```

[Hub CI](../.github/workflows/ci.yml) also builds the [combined image](../infra/Dockerfile) on a hosted Linux runner and checks that it starts, excludes the development entry point and denies unsigned requests. It never publishes an image. [Release builds](decisions/0009-remote-container-builds.md) use Azure Container Registry Tasks, not a developer machine.

## Running the hub locally

Build the frontend first using the commands above. From `src/backends/hub-api/`, run `uv run --locked python dev.py --presenter` and open [the hub](http://127.0.0.1:8000/). Switch between German, French, Italian and English in the header. An empty catalog is expected until the first demo is available. Rebuild after frontend changes.

The Playwright suite starts its own loopback server on port 4173. It exercises a populated catalog and both perspectives with [test-only registrations](../src/frontends/hub/tests/browser/fixture.tsx). These are not included in the deployed image.

The [development entry point](../src/backends/hub-api/dev.py) binds only to `127.0.0.1`. Without `--presenter` it returns 401. With the flag it uses one fixed fictional presenter, ignores incoming identity headers and grants no Azure permissions. Do not forward the port or expose it through a tunnel. Stop with Ctrl+C.

## Deployed request boundary

The [production entry point](../src/backends/hub-api/src/hub_api/main.py) must run **only behind Container Apps built-in authentication**. The platform authenticates users, checks the issuer and audience, and supplies the principal header. The backend does not validate a token itself. It denies access without the Container Apps environment marker and a valid `AZURE_TENANT_ID`. Never expose the application port directly.

The [presenter check](../src/backends/hub-api/src/hub_api/access.py) runs before the API, frontend files and page fallback. Missing or malformed identity returns 401; the wrong tenant or lack of the exact `Presenter` role returns 403. Only page routes fall back to `index.html`. Missing assets and unknown API routes stay errors. Responses are not cached, and diagnostics omit claims, identifiers and request data.

Easy Auth can identify Entra through the principal's `auth_typ` or the platform's [provider header](https://learn.microsoft.com/azure/app-service/configure-authentication-user-identities). A missing or generic authentication type is not proof of identity: it requires the Entra provider header or the exact configured tenant's [v2 issuer](https://learn.microsoft.com/entra/identity-platform/id-token-claims-reference). Conflicting provider or issuer evidence is rejected. Neither replaces the principal, tenant or role check.
