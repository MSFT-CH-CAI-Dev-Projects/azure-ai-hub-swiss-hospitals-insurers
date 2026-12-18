---
applyTo: "use-cases/**"
---

# Use case specs

## One spec per use case

- Each use case exists once. Before creating a spec, run the duplicate check in the `new-use-case` skill against the catalog, every existing spec, and `backlog/`. The same idea often comes up in several workshops.
- If an idea is already covered, don't create a new spec. Add the workshop link to the existing spec's Implementation links. If the idea adds behavior the spec doesn't cover, update the spec directly while its implementation hasn't started, or propose a change request once it has.
- Create a new spec only when the audience, the workflow, or the AI contribution is substantially different from every existing spec. State in the new spec's Critique how it differs from the closest existing use case.

## Structure and content

- Base each new spec on `use-cases/_template.md` and keep its sections in order: Status, Perspectives, Priority, Workflow and value, Demo scope, Implementation links (with Process and rules, and Challenge and evidence), and Critique. Name it `uc-NNN-short-name.md`, using the next free number from the catalog.
- Every spec must have a matching row in the `use-cases/README.md` catalog with the same ID, title, perspectives, priority, and status. Update the row whenever one of these changes.
- The priority (N/10) rates the real need of Swiss hospitals or insurers, not implementation effort. Keep the Critique section current so known risks are addressed during implementation.
- Describe the current agreed scope only. Don't keep a history of changes in the spec. Before implementation starts, update the spec directly. After that, the history of behavior changes lives in `changes/`.
- State the supported perspectives (hospital, insurer, or both) in the spec and the catalog. For a use case with both, describe the audience, current workflow, value, scenario, and reviewing role for each perspective under Hospital and Insurer subheadings.
- Write from the user's point of view first: audience, current workflow, and value. Keep implementation details in technical docs and link to them from the Implementation links section.
- Acceptance criteria must be observable in the demo using synthetic inputs, and always cover source links, the visible perspective, and the selected language.

## Sources and claims

- Back the spec with web sources: Swiss official sources for the process or legal basis, and evidence that the problem is real or that AI can help. Open every link before adding it, and don't cite anything you couldn't open.
- Say what each source shows and its limits, for example international, a preprint, or draft law. Don't present a source as proof of a measured benefit.
- Mark workflow problems that no source supports as assumptions that need validation with users. Don't invent clinical claims, volumes, or savings.
