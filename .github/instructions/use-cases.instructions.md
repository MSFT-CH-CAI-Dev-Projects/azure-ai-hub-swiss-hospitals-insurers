---
applyTo: "use-cases/**"
---

# Use case specs

- Base each new spec on `use-cases/_template.md` and keep its sections. Name it `uc-NNN-short-name.md`, using the next free number from the catalog.
- Every spec must have a matching row in the `use-cases/README.md` catalog with the same ID, title, and status. Update the row whenever the title or status changes.
- Describe the current agreed scope only. Don't keep a history of changes in the spec; that history lives in `changes/`.
- State the supported perspectives (hospital, insurer, or both) in the spec and the catalog. For a use case with both, describe the audience, current workflow, value, scenario, and reviewing role for each perspective.
- Write from the user's point of view first: audience, current workflow, and value. Keep implementation details in technical docs and link to them from the Implementation links section.
- Acceptance criteria must be observable in the demo using synthetic inputs.
