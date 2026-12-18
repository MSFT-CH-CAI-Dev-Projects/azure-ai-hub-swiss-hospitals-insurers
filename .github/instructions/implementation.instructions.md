---
applyTo: "src/**,infra/**"
---

# Implementation

- Before changing behavior, identify the use case spec and, if applicable, the change request that drive the change. If neither covers the requested behavior, follow the change request workflow in `.github/copilot-instructions.md` first.
- Link new frontends, backends, and infrastructure modules from the relevant spec's Implementation links section.
- Load demo data from `data/synthetic/` rather than embedding large fixtures in source.
- Backend endpoints that produce AI output take the selected language and perspective (`hospital` or `insurer`) as explicit parameters, and prompts use both. Don't infer the perspective from other data.
- Authenticate to Azure with `DefaultAzureCredential` (or the language equivalent). Keep keys, connection strings, and other secrets out of source and infrastructure parameters.
- Read Azure endpoints and deployment names from configuration or environment variables, not hard-coded values.
- Document architecture, setup, and deployment changes in `docs/` and update maintained diagrams in `docs/diagrams/` when the architecture changes.
