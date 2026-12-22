# 0008: Provisioning presenter access

**Status:** Accepted

**Date:** 2026-12-22

**Related:** [HUB-011](../hub-requirements.md#hub-011-named-presenters-only), [HUB-012](../hub-requirements.md#hub-012-no-secrets-identity-based-access-to-azure), [HUB-013](../hub-requirements.md#hub-013-reproducible-deployment), [0006](0006-sign-in-with-entra-id-and-user-assignment.md), [hub foundation](../implementation/hub-foundation.md)

## Context

The hub owner must be able to remove access as well as grant it. The app registration defines the `Presenter` role; its service principal (enterprise application) holds the assignments in the tenant. Owning the registration does not establish ownership of the service principal. Neither Azure subscription permissions nor the ability to assign users in the Entra portal guarantees permission to automate these operations through Microsoft Graph.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| Declare the desired assignments with the Microsoft Graph Bicep extension alone | Declarative creation and update. | Omitting a former presenter from an incremental deployment does not reliably revoke access. |
| Create the objects in Graph Bicep and reconcile assignments in a hook | Keeps creation declarative and handles removal explicitly. | Couples the directory operator to the Azure deployment and splits ownership, role and assignment checks across two steps with different permissions. |
| Reconcile the hub's registration, service principal and direct assignments with an `azd` hook | Can compare the current and intended sets, remove obsolete grants and verify the result. | Needs explicit permission checks, retry limits and safe handling of partial failures. |
| Maintain assignments manually in the portal | Simple for one presenter. | Cannot reproduce access from configuration alone. |

## Decision

Refine decision 0006 without changing the sign-in flow: because the extension alone cannot reconcile removals, keep the whole directory operation in one `azd` hook using Microsoft Graph v1.0. The normal deploying account owns both objects and is the initial presenter. A directory operator can run the same step separately with delegated permissions. Neither the running hub nor GitHub Actions gets directory write permissions.

## Consequences

- Tenant onboarding is separate. An authorised administrator handles invitations if needed. An invitation, ownership or an admin role does **not** grant `Presenter`.
- Identify the dedicated application by its environment binding and saved application ID, never display name alone. Verify the tenant, app, service principal and role before changing anything. Keep identifiers in the ignored `azd` environment only.
- Compare direct user assignments for this app and role with the explicit presenter list. Reject empty or ambiguous configuration, unexpected group grants and conflicting ownership. Remove obsolete grants before adding new ones. Read back with bounded retries for replication delay; fail provisioning on any mismatch. Never remove unrelated assignments.
- A no-change run needs only reads. If a write is denied, stop with the missing operation, not raw Graph output. Check both delegated scopes and directory roles. For example, granting a role needs `AppRoleAssignment.ReadWrite.All` and application read access, plus a supported role such as Cloud Application Administrator or equivalent custom permissions. Do not assume an owner can create the service principal or assign roles through Graph.
- The operator uses their own sign-in and local ignored environment with the target tenant, environment binding, exact callback, normal owner's and presenters' object IDs and, on repeat runs, the app ID. Exchange only these inputs and the resulting app ID through an approved private channel, never the owner's `.azure/` directory. Run the hook's directory script independently; the normal deployer then reruns provisioning to verify. No automatic elevation or stored credentials.
- Verify removal with a fresh sign-in and test expiry of the [fixed-duration application cookie](https://learn.microsoft.com/azure/templates/microsoft.app/2025-01-01/containerapps/authconfigs). Existing sessions may retain past claims; for urgent revocation restrict ingress until existing access is no longer valid. Do not claim instant session invalidation.

**Sources checked on 2026-12-22:** [incremental deployment](https://learn.microsoft.com/azure/azure-resource-manager/templates/deployment-modes), [Graph Bicep assignments](https://learn.microsoft.com/graph/templates/bicep/reference/approleassignedto?view=graph-bicep-1.0), [azd hooks](https://learn.microsoft.com/azure/developer/azure-developer-cli/azd-extensibility), [portal assignment prerequisites](https://learn.microsoft.com/entra/identity/enterprise-apps/assign-user-or-group-access-portal#prerequisites), [create service principal](https://learn.microsoft.com/graph/api/serviceprincipal-post-serviceprincipals?view=graph-rest-1.0), [add owner](https://learn.microsoft.com/graph/api/serviceprincipal-post-owners?view=graph-rest-1.0), [list](https://learn.microsoft.com/graph/api/serviceprincipal-list-approleassignedto?view=graph-rest-1.0), [grant](https://learn.microsoft.com/graph/api/serviceprincipal-post-approleassignedto?view=graph-rest-1.0) and [remove](https://learn.microsoft.com/graph/api/serviceprincipal-delete-approleassignedto?view=graph-rest-1.0) assignments, [session lifetime](https://learn.microsoft.com/entra/identity/users/users-revoke-access).
