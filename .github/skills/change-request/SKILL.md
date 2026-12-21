---
name: change-request
description: Draft, implement, and close change requests for the Swiss Healthcare Azure AI Demo Hub. Use when the user asks to change, extend, or fix the behavior of a demo whose implementation has already started, or a hub-wide change to existing code, or asks to implement or close an existing change request. Before implementation starts, update the use case spec directly instead.
---

# Change request workflow

## Decide whether a request is needed

- Use case not yet implemented (status Draft or Scoped, with no code linked): don't create a request. Update the spec directly, including for new behavior or scope, and keep it consistent with the template.
- Wording fixes and clarifications that don't change behavior: edit the spec directly and skip the request.
- Behavior changes to a use case whose implementation has started, and hub-wide changes to existing code or infrastructure: continue below.
- A feature list with several independent changes: create one request per independently deliverable change, and tell the user how you split them.
- An idea the user doesn't want to pursue now: add it to `backlog/` instead of drafting a request.
- Promoting a backlog idea: draft the request below, then delete the backlog file and its row in `backlog/README.md`.

## Draft the request

1. Identify the target from `use-cases/README.md`: a `uc-NNN` spec, `hub`, or `new` for a new use case. Read the target spec.
2. Copy `changes/_template.md` to `changes/cr-NNN-<target>-short-title.md` using the next free `cr-NNN` number.
3. Fill in Why, Requested change (including what must stay unchanged and what is out of scope), and concrete acceptance criteria that can be checked against synthetic inputs.
4. Leave the status as Proposed and ask the user to confirm the scope. Set it to Accepted once they agree.

## Implement the request

1. Set the status to In progress.
2. Make the code, infrastructure, and synthetic data changes needed. Stay within the requested scope.
3. Verify each acceptance criterion and tick it off. If one can't be met, stop and discuss it with the user rather than quietly changing the criterion.

## Close the request

1. Update the target spec so it describes the new current behavior, including At a glance in English and German, the diagrams, the worked example, and any new foreign-language terms in Key terms. Update the catalog row if the title, status, or "In short" sentence changed.
2. Update affected docs and diagrams in `docs/`.
3. Fill in the Outcome section with links to the updated spec, the implementation or pull request, and how it was verified. Set the status to Implemented.
4. If the request is declined or abandoned, set the status to Closed and record why in Outcome.
