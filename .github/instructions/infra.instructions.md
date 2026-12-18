---
applyTo: "infra/**,azure.yaml"
---

# Azure infrastructure

- Write infrastructure in Bicep under `infra/`, with `infra/main.bicep` as the entry point. Deploy with the Azure Developer CLI (`azd`) using `azure.yaml` at the repository root.
- Prefer Azure Verified Modules over hand-written resources when a module exists.
- Use Microsoft Entra ID authentication. Set `disableLocalAuth: true` on Azure AI and other services that support it. Grant access with managed identities and least-privilege role assignments, not keys or connection strings.
- Don't hard-code an Azure region. Take the location from a parameter, which `azd` sets from `AZURE_LOCATION`.
- Name resources from a `resourceToken` (for example, `uniqueString(subscription().id, environmentName, location)`) and tag them with `azd-env-name`.
- Keep parameters non-secret. Put any secret that can't be avoided in Key Vault and reference it rather than passing it as a value.
- Check Bicep resource types and API versions against current documentation (Microsoft Learn MCP or the Bicep schema) rather than relying on memory.
