param location string
param resourceToken string
param tags object
@secure()
param operatorId string
@secure()
param budgetEmail string
param budgetAmount int
param budgetStart string
param modelCapacity int

var repository = 'hub-${resourceToken}'
var accountName = 'ai-hub-${resourceToken}'
var deploymentName = 'gpt-51-${resourceToken}'
var documentAccountName = 'di-hub-${resourceToken}'

// The budget AVM targets the subscription. Limit this budget to the hub's own group.
resource budget 'Microsoft.Consumption/budgets@2024-08-01' = {
  name: 'budget-hub-${resourceToken}'
  properties: {
    category: 'Cost'
    amount: budgetAmount
    timeGrain: 'Monthly'
    timePeriod: {
      startDate: '${budgetStart}T00:00:00Z'
    }
    notifications: {
      actualSpend: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 80
        thresholdType: 'Actual'
        contactEmails: [budgetEmail]
      }
    }
  }
}

module identity 'br/public:avm/res/managed-identity/user-assigned-identity:0.6.0' = {
  name: 'identity-${resourceToken}'
  params: {
    name: 'id-hub-${resourceToken}'
    location: location
    tags: tags
    enableTelemetry: false
  }
}

module registry 'br/public:avm/res/container-registry/registry:0.13.3' = {
  name: 'registry-${resourceToken}'
  dependsOn: [budget]
  params: {
    name: 'acrhub${resourceToken}'
    location: location
    tags: tags
    enableTelemetry: false
    acrSku: 'Basic'
    acrAdminUserEnabled: false
    anonymousPullEnabled: false
    publicNetworkAccess: 'Enabled'
    networkRuleSetDefaultAction: 'Allow'
    roleAssignmentMode: 'AbacRepositoryPermissions'
    azureADAuthenticationAsArmPolicyStatus: 'enabled'
  }
}

// The workspace AVM exports shared keys. Use the resource directly to avoid reading them.
resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-hub-${resourceToken}'
  location: location
  tags: tags
  dependsOn: [budget]
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
    features: {
      disableLocalAuth: true
    }
  }
}

module environment 'br/public:avm/res/app/managed-environment:0.17.1' = {
  name: 'environment-${resourceToken}'
  params: {
    name: 'cae-hub-${resourceToken}'
    location: location
    tags: tags
    enableTelemetry: false
    publicNetworkAccess: 'Enabled'
    zoneRedundant: false
    workloadProfiles: [
      {
        name: 'Consumption'
        workloadProfileType: 'Consumption'
      }
    ]
    appLogsConfiguration: {
      destination: 'azure-monitor'
    }
    diagnosticSettings: [
      {
        name: 'system-${resourceToken}'
        workspaceResourceId: logs.id
        logCategoriesAndGroups: [
          { category: 'ContainerAppSystemLogs' }
        ]
        metricCategories: []
      }
    ]
  }
}

module foundry 'br/public:avm/res/cognitive-services/account:0.19.3' = {
  name: 'foundry-${resourceToken}'
  dependsOn: [budget]
  params: {
    name: accountName
    location: location
    tags: tags
    enableTelemetry: false
    kind: 'AIServices'
    sku: 'S0'
    customSubDomainName: accountName
    publicNetworkAccess: 'Enabled'
    disableLocalAuth: true
    deployments: [
      {
        name: deploymentName
        model: {
          format: 'OpenAI'
          name: 'gpt-5.1'
          version: '2025-11-13'
        }
        sku: {
          name: 'Standard'
          capacity: modelCapacity
        }
        versionUpgradeOption: 'NoAutoUpgrade'
      }
    ]
  }
}

module documents 'br/public:avm/res/cognitive-services/account:0.19.3' = {
  name: 'documents-${resourceToken}'
  dependsOn: [budget]
  params: {
    name: documentAccountName
    location: location
    tags: tags
    enableTelemetry: false
    kind: 'FormRecognizer'
    sku: 'S0'
    customSubDomainName: documentAccountName
    disableLocalAuth: true
    publicNetworkAccess: 'Enabled'
  }
}

// The built-in crypto role also permits operations unrelated to snapshot signing.
resource signer 'Microsoft.Authorization/roleDefinitions@2022-04-01' = {
  name: guid(resourceGroup().id, 'uc-001-snapshot-signer')
  properties: {
    roleName: 'UC-001 snapshot signer ${resourceToken}'
    type: 'CustomRole'
    assignableScopes: [resourceGroup().id]
    permissions: [
      {
        actions: []
        dataActions: [
          'Microsoft.KeyVault/vaults/keys/read'
          'Microsoft.KeyVault/vaults/keys/sign/action'
          'Microsoft.KeyVault/vaults/keys/verify/action'
        ]
      }
    ]
  }
}

module snapshots 'br/public:avm/res/key-vault/vault:0.15.0' = {
  name: 'snapshots-${resourceToken}'
  dependsOn: [budget]
  params: {
    name: 'kv-hub-${resourceToken}'
    location: location
    tags: tags
    enableTelemetry: false
    sku: 'standard'
    enableRbacAuthorization: true
    enableSoftDelete: true
    enablePurgeProtection: true
    enableVaultForDeployment: false
    enableVaultForDiskEncryption: false
    enableVaultForTemplateDeployment: false
    publicNetworkAccess: 'Enabled'
    networkAcls: {
      bypass: 'None'
      defaultAction: 'Allow'
    }
    keys: [
      {
        name: 'uc-001-snapshot'
        tags: tags
        kty: 'RSA'
        keySize: 2048
        keyOps: ['sign', 'verify']
        roleAssignments: [
          {
            roleDefinitionIdOrName: signer.name
            principalId: identity.outputs.principalId
            principalType: 'ServicePrincipal'
          }
        ]
      }
    ]
  }
}

module access './access.bicep' = {
  name: 'access-${resourceToken}'
  params: {
    registryName: registry.outputs.name
    repository: repository
    accountName: foundry.outputs.name
    documentAccountName: documents.outputs.name
    identityPrincipal: identity.outputs.principalId
    operatorId: operatorId
  }
}

output registryName string = registry.outputs.name
output registryEndpoint string = registry.outputs.loginServer
output imageRepository string = repository
output environmentName string = environment.outputs.name
output environmentDomain string = environment.outputs.defaultDomain
output identityName string = identity.outputs.name
output aiAccountName string = foundry.outputs.name
output modelDeployment string = deploymentName
output documentEndpoint string = documents.outputs.endpoint
output snapshotKeyUri string = snapshots.outputs.keys[0].uri
