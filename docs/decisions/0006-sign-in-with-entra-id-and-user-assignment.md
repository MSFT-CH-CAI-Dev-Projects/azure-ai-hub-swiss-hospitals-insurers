# 0006: Sign-in with Microsoft Entra ID and user assignment

**Status:** Accepted

**Date:** 2026-12-21

**Related:** [HUB-011](../hub-requirements.md#hub-011-named-presenters-only), [HUB-012](../hub-requirements.md#hub-012-no-secrets-identity-based-access-to-azure), [HUB-013](../hub-requirements.md#hub-013-reproducible-deployment), [HUB-017](../hub-requirements.md#hub-017-no-usage-tracking), [decision 0004](0004-azure-container-apps-hosting.md)

## Context

HUB-011 lets only presenters the hub owner has granted access use the hub. The hub runs in a Microsoft-managed demo tenant, and an app can't be registered in the Microsoft corporate tenant. HUB-012 forbids secrets, and HUB-013 requires the setup to be code.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| Container Apps built-in authentication with a single-tenant app registration in the demo tenant, user assignment required, and an app role checked by the API | No sign-in code in the frontend and no tokens in the browser. Without a client secret, it uses the implicit flow and only needs an ID token. Entra refuses accounts that aren't assigned. | Built-in authentication can't run on a developer machine, so local development needs a stand-in. |
| Sign-in in the frontend with MSAL, and the API validating access tokens | Works the same locally and in Azure. | More code in the frontend and the API, and tokens in the browser. |
| An app in the Microsoft corporate tenant, limited to Microsoft employees | Matches the earlier wording of HUB-011. | Not possible: the product owner can't register apps there. |
| A client secret for the built-in authentication | Gives the app access tokens. | A secret to store and rotate, against HUB-012. The hub doesn't need access tokens. |
| No sign-in | Simplest. | The hub's AI endpoints would be open to anyone on the internet. |

## Decision

The container app uses its built-in authentication with Microsoft Entra ID, without a client secret. The app registration lives in the demo tenant, accepts only accounts of that tenant, and requires user assignment. Presenters get the app role "Presenter", and the API also checks that role on every request. The app registration, its service principal, and the role assignments are defined in Bicep with the Microsoft Graph extension, or created by an `azd` hook if the extension can't do a step.

## Consequences

- Unassigned accounts are refused at sign-in. The API's role check is a second line of defence, for example against accounts that can bypass the assignment.
- The API reads the signed-in user's roles from the `X-MS-CLIENT-PRINCIPAL` header that built-in authentication adds. It doesn't log or store who signed in (HUB-017).
- The object IDs of presenters come from the local `azd` environment and are never committed. At first, the only presenter is the hub owner.
- For local development, the API accepts a fixed local presenter only when an explicit local setting is on. That setting is never set in Azure.
- To add a presenter, the hub owner needs them as a user of the demo tenant, which may need a tenant administrator, and then adds their object ID and runs `azd provision`.
- The hub foundation plan settles the details: the redirect address, the Microsoft Graph extension version, and whether the API answers unauthenticated requests with 401 instead of a redirect.
- Sources checked on 2026-12-21:
  - [Enable authentication and authorization in Azure Container Apps with Microsoft Entra ID](https://learn.microsoft.com/azure/container-apps/authentication-entra): "When the client secret isn't set, implicit flow is used and only an ID token is returned."
  - [Restrict a Microsoft Entra app to a set of users](https://learn.microsoft.com/entra/identity-platform/howto-restrict-your-app-to-a-set-of-users).
  - [Microsoft Graph Bicep templates](https://learn.microsoft.com/graph/templates/bicep/reference/overview?view=graph-bicep-1.0): applications, service principals, and app role assignments can be defined in Bicep.
  - The demo tenant allows users to register apps. Inviting guests is limited to administrators and guest inviters.
