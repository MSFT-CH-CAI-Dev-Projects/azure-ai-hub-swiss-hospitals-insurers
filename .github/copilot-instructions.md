# Copilot instructions for the Swiss Healthcare Azure AI Demo Hub

This repository is a demo hub that shows teams at Swiss hospitals and Swiss health insurers how Azure AI could support their daily work. The demos use synthetic data only and are not for clinical or production use. The root [README](../README.md) describes the layout and workflow. Follow the conventions below without being asked.

## Where things belong

- `use-cases/` has one current spec per demo, named `uc-NNN-short-name.md`, plus the catalog in `use-cases/README.md`.
- `docs/hub-requirements.md` holds the hub-wide requirements (`HUB-NNN`) that every demo must meet, such as languages, sign-in, and design. `docs/decisions/` holds decision records, and `docs/implementation/` holds one implementation plan per use case.
- `backlog/` holds ideas parked for much later. Don't work on a backlog idea unless the user asks to promote it.
- `src/frontends/` and `src/backends/` hold application code. `infra/` holds Azure infrastructure as code.
- `data/synthetic/` holds maintained synthetic fixtures, grouped by `uc-NNN/` or `shared/`.
- `workshops/YYYY-MM-DD-topic/` holds rough envisioning material. `docs/` holds maintained hub-wide documentation, and maintained diagrams go in `docs/diagrams/`.

Place new files according to this layout. If something doesn't fit, ask rather than inventing a new top-level folder.

## How to handle requests

- **The use case spec is the source of truth** for what a demo should do. Read the relevant spec before changing its implementation, and don't implement behavior that contradicts it.
- **Files record what is true, GitHub Issues track the work** ([decision 0002](../docs/decisions/0002-specs-in-repo-work-in-github-issues.md)). Specs, hub requirements, decisions, and implementation plans live in the repository. Implementation work, change requests, and bugs are issues with a scope label (`uc-NNN` or `hub`). Link between them rather than copying content.
- **Presenter feedback:** Use `triage-demo-feedback` for notes on existing demos. Separate reusable template candidates, industry conventions and individual scenarios. Keep workshop observations distinct from approved behaviour and from sign-off.
- **Owner review:** By default, deploy a tested, merged, user-facing revision to the existing protected Azure hub **before** asking the owner to try it. Follow the [Azure review handoff](skills/implement-use-case/SKILL.md#azure-review-handoff). Share the verified Container Apps link privately, not local setup instructions. This is a review milestone, not a deployment on every merge. Respect an explicit request to hold deployment.
- **Clarifications** (wording, typos, details that don't change behavior) can be edited directly in the spec.
- **Changes before a use case is Implemented** go directly into the spec, including new behavior or scope, and including while it is being built, as long as the user agrees. Once a spec is Scoped, a change also means revisiting the readiness check, the implementation plan, and the affected issues, as described in the `implement-use-case` skill. Don't create a change request.
- **Changes after a use case is Implemented** need a change request issue. Use the `change-request` skill to draft it, confirm the scope with the user, then implement. If a demo doesn't do what its spec says, open a Bug issue instead.
- **Implementing a use case** follows the `implement-use-case` skill: readiness check (Draft to Scoped), implementation plan, issues, build, and verification, with the user's sign-off after the readiness check, the plan, and the verification. Before the first demo, the same skill sets up the shared hub foundation.
- **Hub-wide requirements** that apply to every demo or to the hub itself, such as languages, sign-in, design, or hosting, go into `docs/hub-requirements.md` with the `hub-requirement` skill, not into a use case spec. Technical choices that affect more than one use case get a decision record in `docs/decisions/`.
- **New use cases** get a spec directly. Use the `new-use-case` skill for a single idea, and the `workshop-to-use-cases` skill to turn a workshop into use cases. Both check first that the idea isn't already covered by an existing spec, because the same idea often comes up in several workshops.
- **Ideas for much later** go to `backlog/` as a short note, not a change request. If the user says an idea isn't for now, park it there.
- **Close the loop.** The pull request that implements a change also updates the spec, the hub requirements, the implementation plan, and any affected docs. Never close an issue while the spec still describes the old behavior.
- Keep `uc-NNN` and `HUB-NNN` IDs stable. Reference them in issues, pull requests, fixture folders, and workshop links. Use `hub` for work that spans the whole hub.
- **The repository is public.** Issues, pull requests, and commits must not contain customer names, internal information, or real data.

## Technical conventions

- **Stack:** React, TypeScript and Vite (Node.js 24) plus FastAPI (Python 3.12 and uv). In `src/frontends/hub/` run `npm run typecheck && npm run lint && npm test && npm run build && npm run test:browser`. In `src/backends/hub-api/` run `uv run --locked ruff check && uv run --locked ruff format --check && uv run --locked pytest -q && uv build --wheel`. After the frontend build, `uv run --locked python dev.py --presenter` serves the fictional presenter on loopback only. See [setup and verification](../docs/README.md#local-foundation-checks) and [infrastructure checks](../infra/README.md#local-checks).
- **Containers:** Never use or require Docker Desktop. Build deployment images remotely with Azure Container Registry Tasks, with no automatic local fallback. Keep GitHub Actions checks on hosted Linux runners without Azure access (HUB-019, decision 0009).
- **Resource groups:** Use `rg-healthcare-hub-<resourceToken>` and a distinct `azd` environment per deployment (HUB-013). Never copy generated outputs or an Entra app binding to a replacement environment.
- **Azure:** Infrastructure is Bicep deployed with `azd`. The hub runs in Switzerland North, and language model work uses a gpt-5.1 Standard deployment that processes data in Switzerland (HUB-014, decision 0005). Where a task needs classification, regression, or prediction, consider classical machine learning in Azure Machine Learning instead of a language model. Take the location from parameters or environment, never hard-code it.
- **Authentication:** Use `DefaultAzureCredential` (or the language equivalent) with managed identity in Azure and the developer's `az login` locally. Don't use API keys or connection strings.
- **UI design:** Frontends must look deliberately designed, not generic. Use the `frontend-design` skill for any UI work.
- **Languages:** Demos support German, French, Italian, and English. AI prompts and outputs must follow the language the user selects.
- **Demo modes:** Each demo must support "Run live" and "Explore a completed run" before publication (HUB-020). Supply a reviewed example from the real pipeline, not a saved presenter session or test answer key. Never substitute an example for failed live processing.
- **Presenter guidance:** Design for customer presentations. Explain the business process separately from the architecture and data flow. Show the current step, responsible role and next action. Distinguish a blocked step from a dedicated completion screen with a business and technical recap (HUB-021). Keep shared components independent of individual cases.
- **Perspectives:** Every use case shows the hospital perspective, the insurer perspective, or both, and its spec says which. Every demo screen must make the current perspective visible, and AI prompts and outputs must follow the selected perspective. Frontend rules are in `.github/instructions/frontend.instructions.md`.
- **Current APIs:** Azure AI and Foundry SDKs change quickly. Before writing or changing Azure SDK, Foundry, or Bicep code, check current usage with the Microsoft Learn MCP server or the Azure skills when they're available, rather than relying on memory.

## Non-negotiable rules

- Never add real patient, insured-person, staff, hospital, or insurer data, even if de-identified, and never copy content from production systems. Generate and supply all fictional material needed for each demo, including PDFs and attachments (HUB-001). This keeps the demos clear of personal data under the Swiss Federal Act on Data Protection (nDSG/revFADP).
- Never commit credentials, keys, or connection strings. Use managed identity or Key Vault references in code and infrastructure.
- Never commit, log, or write into issues, pull requests, or Copilot memory the identifiers of the Azure environment: subscription IDs, tenant IDs, or the object IDs of users. Keep them in the local, git-ignored `azd` environment (`.azure/<environment>/.env`).
- Demos must identify AI-assisted values where they appear and present them as decision support that a qualified person reviews, not as an autonomous clinical, coding, or coverage decision.
- Only presenters the hub owner has granted access, signed in with an account of the hub's own Microsoft Entra tenant, may open the hub or call its APIs (HUB-011). Never add anonymous access, shared accounts, or access for other organisations.
