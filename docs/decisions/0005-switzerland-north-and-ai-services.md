# 0005: Switzerland North and the hub's AI services

**Status:** Accepted

**Date:** 2026-12-21

**Related:** [HUB-012](../hub-requirements.md#hub-012-no-secrets-identity-based-access-to-azure), [HUB-014](../hub-requirements.md#hub-014-switzerland-first), [HUB-015](../hub-requirements.md#hub-015-always-available-at-low-idle-cost), all use cases

## Context

HUB-014 requires the hub to run in Switzerland and to process language model requests there. The product owner decided to use gpt-5.1 in Switzerland North for all language model work, and to use classical machine learning in Azure Machine Learning where it fits better than a language model.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| Switzerland North, Standard (regional) deployments | Data is processed in Switzerland. gpt-5.1 is available with enough quota. | Fewer and older models than in other deployment types. |
| Switzerland North resource with Data Zone Standard (EU) deployments | Newer models such as gpt-5.4 and gpt-5.5. | Requests may be processed anywhere in the EU Data Zone, not only in Switzerland. |
| Global Standard deployments | The newest models and the highest quota. | Requests may be processed in any Azure region. |
| Sweden Central or another EU region | Broadest service and model choice in Europe. | Not in Switzerland. |

## Decision

All hub resources go in Switzerland North. Language model work uses a gpt-5.1 (version 2025-11-13) deployment of type Standard in a Microsoft Foundry resource. Document extraction uses Azure AI Document Intelligence, and classical machine learning uses Azure Machine Learning, both in Switzerland North. It is the only combination that keeps processing in Switzerland.

## Consequences

- A use case that needs a model or service that isn't available in Switzerland North needs the product owner's agreement and a note in its implementation plan (HUB-014). This may apply to UC-004, UC-007, and UC-010.
- gpt-5.1 version 2025-11-13 is listed with a retirement date of 2027-07-13. Before then, we move to the regional replacement available in Switzerland North, through a new decision that supersedes this one.
- Each use case plan confirms which Document Intelligence models and other Foundry Tools it needs in Switzerland North.
- Sources checked on 2026-12-21:
  - [Deployment types for Microsoft Foundry Models](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types#data-processing-locations): Standard deployments process data in the deployment's region, and Data Zone deployments within the data zone.
  - [Model retirement schedule](https://learn.microsoft.com/azure/foundry/openai/concepts/model-retirement-schedule): gpt-5.1 2025-11-13 is GA with retirement 2027-07-13.
  - The model list and quota of the hub's subscription in Switzerland North: gpt-5.1 2025-11-13 with Standard deployment, and about 620,000 tokens per minute of free quota.
  - The resource provider locations of the hub's subscription: Document Intelligence (F0 and S0), Foundry (AIServices S0), and Azure Machine Learning workspaces are available in Switzerland North.
