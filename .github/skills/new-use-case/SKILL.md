---
name: new-use-case
description: Scope and add a new demo use case to the Swiss Healthcare Azure AI Demo Hub. Use when the user proposes a new demo idea, wants to turn a workshop idea into a use case, or asks to add a use case to the catalog.
---

# Add a new use case

1. **Check for overlap.** Read `use-cases/README.md` and skim existing specs. If the idea overlaps an existing use case, propose a change request for that use case instead, and stop unless the user disagrees.
2. **Gather context.** If the idea came from a workshop, read the relevant `workshops/YYYY-MM-DD-topic/` folder.
3. **Clarify gaps.** Every section of `use-cases/_template.md` must be answerable. Ask the user about anything you can't reasonably infer, especially the supported perspectives (hospital, insurer, or both), the audience and current workflow for each perspective, the pain point, the expected benefit, the demo scenario, and what a person must still verify. Don't invent clinical claims or measured benefits.
4. **Create the spec.** Copy the template to `use-cases/uc-NNN-short-name.md` using the next free number. Set the status to Draft unless the user has agreed the scope, in which case use Scoped.
5. **Update the catalog.** Add a row to `use-cases/README.md` and remove the "No use cases have been added yet" line if present.
6. **Link related material.** Link the workshop folder and any change request that proposed the use case. If a `cr-NNN-new-*` request triggered this work, record the new spec in its Outcome section and mark it Implemented.
7. **Summarize.** Tell the user what you created and list open questions that still need an answer before implementation.
