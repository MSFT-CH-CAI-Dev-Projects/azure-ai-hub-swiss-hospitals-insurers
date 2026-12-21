# 0004: Azure Container Apps hosting

**Status:** Accepted

**Date:** 2026-12-21

**Related:** [HUB-010](../hub-requirements.md#hub-010-one-hub-with-a-landing-page), [HUB-011](../hub-requirements.md#hub-011-named-presenters-only), [HUB-012](../hub-requirements.md#hub-012-no-secrets-identity-based-access-to-azure), [HUB-014](../hub-requirements.md#hub-014-switzerland-first), [HUB-015](../hub-requirements.md#hub-015-always-available-at-low-idle-cost), [decision 0003](0003-react-and-fastapi-stack.md)

## Context

The hub must stay deployed, scale to zero when idle, cost less than CHF 1,000 per month, and run in Switzerland North. The product owner chose Azure Container Apps. This record also covers how the frontend and the backend are arranged on it.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| One container app that serves the built frontend and the API from the same address | One sign-in session for both, no cross-origin setup, and no tokens in the browser. One image to build and one app to scale. | Frontend and backend are deployed together. |
| Two container apps, one for the frontend and one for the API | Frontend and backend scale and deploy separately. | Needs cross-origin settings and a way to pass the sign-in to the API, and both apps start cold. |
| Azure App Service | Simple and well known. | No scale to zero on the dedicated plans, so it costs money when idle. |
| Azure Static Web Apps with a separate API | Made for single-page apps. | Not available in a Swiss region (checked 2026-12-21). |
| Azure Kubernetes Service | Full control. | Far more than a demo hub needs, and it doesn't scale to zero cheaply. |

## Decision

We host the hub on Azure Container Apps (consumption plan) in Switzerland North, as one container app. The FastAPI backend serves the API under `/api` and the built React app for every other path. The app has a minimum of zero replicas and a small maximum.

## Consequences

- When the app has scaled to zero, there are no compute charges. The first request after an idle period waits a few seconds while a replica starts.
- `azd` builds the image and pushes it to an Azure Container Registry. Logs go to a Log Analytics workspace. The app pulls images and calls Azure services with a managed identity.
- If a later demo needs its own app, for example for a long-running job, it gets its own container app in the same environment.
- Sources checked on 2026-12-21: [Billing in Azure Container Apps](https://learn.microsoft.com/azure/container-apps/billing) ("When a revision is scaled to zero replicas, no resource consumption charges are incurred"), [Set scaling rules in Azure Container Apps](https://learn.microsoft.com/azure/container-apps/scale-app), and the resource provider locations in the hub's subscription (Container Apps available in Switzerland North, Static Web Apps not available in a Swiss region).
