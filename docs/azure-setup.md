# Provisioning the hub's regional base

This is [foundation package H4](implementation/hub-foundation.md#h4). It creates billable resources, not a running website. Directory setup, presenter assignment and the first protected app rollout are separate packages. Never expose a placeholder app while waiting for sign-in.

## Prepare a private environment

Use the normal deploying account, not a directory administrator. Install the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) and [Azure Developer CLI](https://learn.microsoft.com/azure/developer/azure-developer-cli/install-azd). Sign in with `az login` and `azd auth login` to the same deployment tenant. The operator needs rights to create the resource group and resources, manage budgets and write role assignments with conditions. Contributor alone is insufficient.

From the repository root, select an existing local `azd` environment or use `azd env new` for a fresh one. Confirm the intended subscription privately. Keep these settings only in `.azure/<environment>/.env`, which Git ignores. Do not post environment dumps, raw deployment output or identifiers in GitHub.

| Setting | Value |
| --- | --- |
| `AZURE_ENV_NAME`, `AZURE_SUBSCRIPTION_ID` | The selected environment and its target subscription. |
| `AZURE_LOCATION` | `switzerlandnorth`. The template rejects other regions. |
| `HUB_BUDGET_EMAIL` | A monitored mailbox authorised to receive spending alerts. No default. Never put an address in the repository. |
| `HUB_BUDGET_AMOUNT` | Positive whole amount in the subscription's billing currency, capped at 900. Choose the lower of 900 billing units and the conservative equivalent of CHF 900. Check currency and exchange rates monthly. |
| `HUB_BUDGET_START` | First day of the initial month, `YYYY-MM-01`. Keep the same value on subsequent runs. |
| `HUB_MODEL_CAPACITY` | Optional regional capacity units, default 10. Confirm available quota before increasing. |

`azd` supplies the current user's `AZURE_PRINCIPAL_ID` during provisioning. This user is also the initial local model evaluator. Do not override it with another person's identifier. Use the same account on subsequent runs: incremental deployment does not revoke earlier role assignments.

## Preview and provision

1. Check that the subscription supports resource-group budgets, regional gpt-5.1 Standard capacity and ACR Tasks. Run `azd provision --preview --no-prompt` first. Inspect the target and changes privately. Stop if unexpected resources would be affected.
2. Run `azd provision --no-prompt`. A monthly budget alerts the configured recipient at 80% of the amount. **Alerts do not stop consumption.** Check Cost Management after provisioning and monthly. If spend approaches the CHF 1,000 ceiling, suspend the workload.
3. Check the budget and recipient, the Swiss resource locations and the model version and SKU. Confirm the registry has no admin or anonymous access, the account and workspace disable local authentication, and only `ContainerAppSystemLogs` is routed to the workspace. Check the identity can read the hub repository and call the model but cannot push images. Allow time for role propagation.
4. Repeat the preview for the same environment. Keep the generated names in the ignored environment for later packages. Record only sanitised check results in the parent issue.

The [template](../infra/regional.bicep) pins Azure Verified Modules and disables module telemetry. The registry, model endpoint and Container Apps environment allow network access, not anonymous access to data. No app ingress exists at this stage. The registry is Basic; only the signed-in build operator can schedule hub builds using the granted roles. The app and operator get account-scoped model inference access, not directory rights.

## Cleanup

Keep the presentation environment deployed. For a disposable environment only, check its resource group and contents first, then run `azd down` for that environment and review the prompt. Verify that charges stop. Soft-deleted AI resources may reserve names; do not purge them automatically. Later Entra objects have a separate [lifecycle](decisions/0008-provisioning-presenter-access.md).
