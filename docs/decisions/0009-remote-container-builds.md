# 0009: Remote container builds

**Status:** Accepted

**Date:** 2026-12-22

**Related:** [HUB-019](../hub-requirements.md#hub-019-container-builds-without-docker-desktop), [0001 deployment](0001-bicep-and-azd-for-infrastructure.md), [0004 hosting](0004-azure-container-apps-hosting.md), [0007 CI](0007-ci-in-github-actions-manual-deployment.md)

## Context

The owner needs to deploy from a machine without Docker Desktop. A Dockerfile is a build recipe, not a requirement to install Docker Desktop. Public pull requests must not have Azure credentials.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| `azd` with `docker.remoteBuild: true` | Normally builds in Azure Container Registry (ACR). | If ACR returns `TasksOperationsNotAllowed`, `azd` automatically attempts a local build. There is no switch to disable that fallback. |
| Explicit ACR Tasks quick build, then deploy the existing image | No local engine, explicit access control, and a failed build stops deployment. | Requires ACR Tasks permission and a separate build step. |
| Build and publish from GitHub Actions | No local build. | Publishing to Azure from CI would change decision 0007. |

## Decision

Build release images in the hub's Switzerland North registry with ACR Tasks. The owner starts the build and uses `azd` to deploy the resulting image. For CI only, build and discard a test image on a GitHub-hosted Linux runner using its Docker Engine, without signing in to Azure or pushing an image.

## Consequences

- Run npm and uv directly for development. Do not install or start Docker Desktop. If ACR Tasks is unavailable, report the cause and stop; do not fall back to local builds.
- Provision the registry first. Submit a minimal, allowlisted build context with `az acr build --source-acr-auth-id '[caller]'`. Never upload local environment files, repository history, credentials or test fixtures. Use a unique tag per build, wait for success and resolve its digest. Deploy that digest, never `latest` or a previous build after a failure.
- In repository-permissions mode, use Container Registry Tasks Contributor for scheduling and Container Registry Repository Writer limited to the hub repository for the caller. The app identity only needs Container Registry Repository Reader for that repository. No registry admin password.
- Check the subscription permits task runs at provisioning time. Regional availability alone does not guarantee eligibility. Include build charges in the hub budget.

**Checked on 2026-12-22:** The subscription's `Microsoft.ContainerRegistry` provider lists Switzerland North for registries, tasks and runs. Microsoft Learn: [ACR cloud builds](https://learn.microsoft.com/azure/container-registry/container-registry-quickstart-task-cli), [caller identity for quick builds](https://learn.microsoft.com/azure/container-registry/container-registry-rbac-abac-repository-permissions), [registry roles](https://learn.microsoft.com/azure/container-registry/container-registry-rbac-built-in-roles-overview), [azd fallback](https://learn.microsoft.com/azure/developer/azure-developer-cli/remote-builds), [deploying an existing image](https://learn.microsoft.com/azure/developer/azure-developer-cli/azd-schema).
