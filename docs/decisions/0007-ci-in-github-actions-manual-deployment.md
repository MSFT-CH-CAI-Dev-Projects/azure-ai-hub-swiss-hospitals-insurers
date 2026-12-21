# 0007: Checks in GitHub Actions, deployment from the owner's machine

**Status:** Accepted

**Date:** 2026-12-21

**Related:** [HUB-012](../hub-requirements.md#hub-012-no-secrets-identity-based-access-to-azure), [HUB-013](../hub-requirements.md#hub-013-reproducible-deployment), [decision 0001](0001-bicep-and-azd-for-infrastructure.md), [decision 0003](0003-react-and-fastapi-stack.md)

## Context

Every pull request should be built, tested, and linted before it is merged. The repository is public, and the identifiers of the demo subscription and tenant must not appear in it. Only the hub owner deploys for now.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| GitHub Actions checks on every pull request, and deployment with `azd up` from the owner's machine | No Azure credentials or identifiers in GitHub. Simple to start. | Deployment depends on one person's machine. |
| GitHub Actions checks plus automatic deployment with OpenID Connect | Every merge is deployed automatically. | Needs a federated credential and the subscription and tenant IDs as repository variables, which a public repository exposes in workflow logs and settings. More setup than one owner needs. |
| No continuous integration | Nothing to set up. | Mistakes are found late, during the demo. |

## Decision

A GitHub Actions workflow runs on every pull request and on `main`. It lints, tests, and builds the frontend and the backend, and builds and lints the Bicep files. It doesn't connect to Azure. The hub owner deploys with `azd up` or `azd deploy` from their own machine.

## Consequences

- The pull request template's validation section names the workflow's checks.
- Automatic deployment can come later, with OpenID Connect and no secrets, through a new decision.
- The workflow uses the tooling from decision 0003. The exact commands go in the Stack line of `.github/copilot-instructions.md` once the foundation is built.
- Source checked on 2026-12-21: [Use GitHub Actions to connect to Azure with OpenID Connect](https://learn.microsoft.com/azure/developer/github/connect-from-azure-openid-connect), for the later automatic deployment.
