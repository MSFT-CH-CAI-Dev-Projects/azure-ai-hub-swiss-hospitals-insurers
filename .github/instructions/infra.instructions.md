---
applyTo: "infra/**,azure.yaml"
---

# Azure infrastructure

These rules put HUB-012 to HUB-015 and HUB-019 in `docs/hub-requirements.md` and decisions 0001, 0004, 0005, and 0009 into practice.

- Write infrastructure in Bicep under `infra/`, with `infra/main.bicep` as the entry point. Deploy with the Azure Developer CLI (`azd`) using `azure.yaml` at the repository root.
- Prefer Azure Verified Modules over hand-written resources when a module exists.
- Never use Docker Desktop. Build deployment images in Azure Container Registry Tasks from an allowlisted context, then deploy the resulting image by digest. Stop on failure instead of falling back to a developer's machine. `azd`'s `docker.remoteBuild: true` alone does not prevent a local fallback (decision 0009).
- Use Microsoft Entra ID authentication. Set `disableLocalAuth: true` on Azure AI and other services that support it. Grant access with managed identities and least-privilege role assignments, not keys or connection strings.
- Don't hard-code an Azure region. Take the location from a parameter, which `azd` sets from `AZURE_LOCATION`. The hub's environments use `switzerlandnorth` (HUB-014).
- Deploy language models with the Standard deployment type, which processes data in the resource's region. Don't use Global or Data Zone deployment types, or a resource outside Switzerland, unless the use case's implementation plan records the product owner's agreement (HUB-014).
- Let apps scale to zero. For phase one, keep the hub at zero to one replica, one active revision and one API worker (decision 0010). Check the release gate before changing these limits. Choose services and tiers that cost little or nothing when idle. Keep a budget with an alert on the hub's resource group, below CHF 1,000 per month (HUB-015).
- Name resources from a `resourceToken` (for example, `uniqueString(subscription().id, environmentName, location)`) and tag them with `azd-env-name`. Use `rg-healthcare-hub-<resourceToken>` for the group, regional deployment scope and `AZURE_RESOURCE_GROUP` output. A replacement needs a distinct environment name and fresh generated outputs.
- Keep parameters non-secret. Put any secret that can't be avoided in Key Vault and reference it rather than passing it as a value.
- Never put subscription IDs, tenant IDs, or user object IDs in Bicep files, parameter files, or `azure.yaml`. Read them from the local `azd` environment, which git ignores.
- Check Bicep resource types and API versions against current documentation (Microsoft Learn MCP or the Bicep schema) rather than relying on memory.
