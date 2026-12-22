# Hub documentation

Use this folder for material shared across the hub: audience and goals, presenter guidance, architecture, development setup, and Azure deployment or operations. Link to the [use case catalog](../use-cases/README.md) for current demo scopes rather than copying them here.

New to Swiss healthcare? Start with the [Swiss healthcare primer](swiss-healthcare-primer.md), which explains the actors, the money and data flows, and the key terms the use case specs rely on.

How the hub is built and run:

- [Hub requirements](hub-requirements.md): what every demo and the hub itself must do, such as languages, sign-in, and design.
- [Decisions](decisions/README.md): the choices that affect several demos, and why we made them.
- [Implementation plans](implementation/README.md): how each use case is built, with links to its GitHub issues.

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
```

```sh
cd src/backends/hub-api
uv sync --locked
uv run --locked ruff check
uv run --locked ruff format --check
uv run --locked pytest
uv build --wheel
```

The H1 skeleton deliberately returns 401 for every HTTP request, including `/` and API documentation. It has no public demo screen. [Hub CI](../.github/workflows/ci.yml) also builds the [combined image](../infra/Dockerfile) on a hosted Linux runner and checks that it starts and denies unsigned requests. It never publishes an image. [Release builds](decisions/0009-remote-container-builds.md) use Azure Container Registry Tasks, not a developer machine.
