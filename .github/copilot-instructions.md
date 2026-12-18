# Copilot instructions for the Swiss Healthcare Azure AI Demo Hub

This repository is a demo hub that shows teams at Swiss hospitals and Swiss health insurers how Azure AI could support their daily work. The demos use synthetic data only and are not for clinical or production use. The root [README](../README.md) describes the layout and workflow. Follow the conventions below without being asked.

## Where things belong

- `use-cases/` has one current spec per demo, named `uc-NNN-short-name.md`, plus the catalog in `use-cases/README.md`.
- `changes/` holds change requests for use cases whose implementation has already started, and for hub-wide changes to existing code or infrastructure.
- `backlog/` holds ideas parked for much later. Don't work on a backlog idea unless the user asks to promote it to a change request or use case.
- `src/frontends/` and `src/backends/` hold application code. `infra/` holds Azure infrastructure as code.
- `data/synthetic/` holds maintained synthetic fixtures, grouped by `uc-NNN/` or `shared/`.
- `workshops/YYYY-MM-DD-topic/` holds rough envisioning material. `docs/` holds maintained hub-wide documentation, and maintained diagrams go in `docs/diagrams/`.

Place new files according to this layout. If something doesn't fit, ask rather than inventing a new top-level folder.

## How to handle requests

- **The use case spec is the source of truth** for what a demo should do. Read the relevant spec before changing its implementation, and don't implement behavior that contradicts it.
- **Clarifications** (wording, typos, details that don't change behavior) can be edited directly in the spec.
- **Changes before implementation** go directly into the spec. While a use case has no implementation yet (status Draft or Scoped, with no code linked), update its spec for any change, including new behavior or scope. Don't create a change request.
- **Changes after implementation has started** need a change request. If the user asks for one and no request exists, use the `change-request` skill to draft it, confirm the scope with the user, then implement.
- **New use cases** get a spec directly. Use the `new-use-case` skill for a single idea, and the `workshop-to-use-cases` skill to turn a workshop into use cases. Both check first that the idea isn't already covered by an existing spec, because the same idea often comes up in several workshops.
- **Ideas for much later** go to `backlog/` as a short note, not a change request. If the user says an idea isn't for now, park it there.
- **Close the loop.** After implementing a request, update the spec and any affected docs, fill in the request's Outcome section, and mark it Implemented. A request must not end in Implemented while the spec still describes the old behavior.
- Keep `uc-NNN` IDs stable. Reference them in change requests, fixture folders, and workshop links. Use `hub` for changes that span the whole hub.
- If the project uses GitHub Issues for change requests, use the issue instead of creating a duplicate Markdown file.

## Technical conventions

- **Stack:** Not chosen yet. When the first app is added, record its build, run, and test commands here.
- **Azure:** Infrastructure is Bicep deployed with `azd`. No Azure region is fixed yet. Take the location from parameters or environment, never hard-code it.
- **Authentication:** Use `DefaultAzureCredential` (or the language equivalent) with managed identity in Azure and the developer's `az login` locally. Don't use API keys or connection strings.
- **UI design:** Frontends must look deliberately designed, not generic. Use the `frontend-design` skill for any UI work.
- **Languages:** Demos support German, French, Italian, and English. AI prompts and outputs must follow the language the user selects.
- **Perspectives:** Every use case shows the hospital perspective, the insurer perspective, or both, and its spec says which. Every demo screen must make the current perspective visible, and AI prompts and outputs must follow the selected perspective. Frontend rules are in `.github/instructions/frontend.instructions.md`.
- **Current APIs:** Azure AI and Foundry SDKs change quickly. Before writing or changing Azure SDK, Foundry, or Bicep code, check current usage with the Microsoft Learn MCP server or the Azure skills when they're available, rather than relying on memory.

## Non-negotiable rules

- Never add real patient, insured-person, staff, hospital, or insurer data, even if de-identified, and never copy content from production systems. Fabricate all data. This keeps the demos clear of personal data under the Swiss Federal Act on Data Protection (nDSG/revFADP).
- Never commit credentials, keys, or connection strings. Use managed identity or Key Vault references in code and infrastructure.
- Demos must present AI output as decision support that a qualified person reviews, not as an autonomous clinical, coding, or coverage decision.
