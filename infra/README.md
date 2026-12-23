# Azure infrastructure

[Regional deployment instructions](../docs/azure-setup.md) cover local settings, preview, provisioning and cleanup.

- [azure.yaml](../azure.yaml) selects the [subscription entry point](main.bicep). [main.bicepparam](main.bicepparam) reads the selected environment at deployment time.
- [regional.bicep](regional.bicep) creates the group-scoped budget, managed identity, registry, Log Analytics workspace, Container Apps environment, regional model and dedicated [UC-001 Document Intelligence account](../docs/azure-setup.md#uc-001-document-intelligence). The budget precedes billable resources.
- [access.bicep](access.bicep) grants the runtime and developer only the roles this workload needs. Its GUIDs are public built-in role definitions, not environment identifiers.
- [directory/provision.py](directory/provision.py) runs after provisioning to configure the dedicated Entra application, its service principal and direct user assignments. It runs on the operator's machine and is not included in the app image.
- [Dockerfile](Dockerfile) is the image recipe. The [allowlist](../.dockerignore) includes only UC-001's manifest-listed PDFs, manifest, page index, checklist and reviewed Case B projection. The image checks those inputs outside the static web root before release. Provisioning the base does not build or deploy the app.
- [rollout.py](rollout.py) gates the [protected rollout](../docs/azure-setup.md#deploy-the-protected-website). [hub.bicepparam](hub.bicepparam) passes the ACR digest and private configuration to [hub.bicep](hub.bicep); by default that module enables internal ingress only.

## Local checks

To reproduce [CI](../.github/workflows/ci.yml) from the root, put the standalone Bicep CLI on `PATH` and use Python 3.12 and uv. In a fresh shell run:

```sh
set -e
for file in infra/*.bicep; do
  bicep build "$file" --stdout > /dev/null
  bicep lint "$file" --no-restore
done
python3 -m unittest discover -s infra/tests
uv run --locked --project src/backends/hub-api ruff check infra
uv run --locked --project src/backends/hub-api ruff format --check infra
uv run --locked --project infra/directory python -m unittest discover -s infra/directory/tests
```

The first build restores public Azure Verified Modules. The tests compile parameters with fabricated values and simulate Graph responses and registry failures. No check signs in or provisions resources. Never redirect real compiled parameters into tracked files.
