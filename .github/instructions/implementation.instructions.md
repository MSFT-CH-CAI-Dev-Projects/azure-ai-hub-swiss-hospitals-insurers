---
applyTo: "src/**,infra/**"
---

# Implementation

- Before changing behavior, identify the use case spec, its implementation plan in `docs/implementation/`, and the issue that drive the change. If none of them covers the requested behavior, follow the request handling in `.github/copilot-instructions.md` first.
- Work on one issue at a time: a Task sub-issue of an implementation, a Bug, or a small change request. Use a branch `uc-NNN/short-name` (or `hub/short-name`) and a pull request that closes the issue. Follow the `implement-use-case` skill, or the `change-request` skill for change requests.
- Meet the hub requirements in `docs/hub-requirements.md` and follow the accepted decisions in `docs/decisions/`. If you need a choice that affects more than one use case, propose a decision record first.
- Protect the hub app and every API so that only signed-in presenters with the Presenter app role can use them (HUB-011, decision 0006). Check the role in the API on every request, not only at sign-in. Never add anonymous endpoints.
- Don't record who uses the hub or what they do (HUB-017). Add no analytics, user-level telemetry, or server-side store of demo actions, and don't log names, e-mail addresses, or object IDs of signed-in users. Keep demo state in the browser session unless the spec says otherwise.
- Link new frontends, backends, and infrastructure modules from the relevant spec's Implementation links section and from its implementation plan.
- Load demo data from `data/synthetic/` rather than embedding large fixtures in source.
- For HUB-020, list and serve only reviewed, packaged examples behind the same Presenter guard as live cases. Resolve known run IDs, never client paths. Completed runs never invoke processing, including translation, and never enter the live review path. Reject missing or incompatible examples explicitly. Test both modes, isolation, failure and zero processing calls during replay (decision 0011).
- Backend endpoints that produce AI output take the selected language and perspective (`hospital` or `insurer`) as explicit parameters, and prompts use both. Don't infer the perspective from other data.
- Authenticate to Azure with `DefaultAzureCredential` (or the language equivalent). Keep keys, connection strings, and other secrets out of source and infrastructure parameters.
- Read Azure endpoints and deployment names from configuration or environment variables, not hard-coded values.
- Keep local development and tests independent of a container runtime. Never use Docker Desktop. Run disposable image checks on hosted Linux CI without Azure access; build deployment images in Azure (HUB-019, decision 0009).
- Document architecture, setup, and deployment changes in `docs/` and update maintained diagrams in `docs/diagrams/` when the architecture changes.
