# Change requests

Use the [template](_template.md) for a change to a use case whose implementation has already started, or for a hub-wide change to existing code or infrastructure. Before implementation starts, edit the [use case spec](../use-cases/README.md) directly instead, even for new behavior. New use cases get a spec directly. Ideas for much later go to the [backlog](../backlog/README.md), not here.

- Use one file per independently deliverable change. Name it `cr-NNN-uc-NNN-short-title.md` or `cr-NNN-hub-short-title.md` for a hub-wide change. Use `cr-NNN-new-short-title.md` for a new use case that doesn't have an ID yet.
- Start at **Proposed**. Move to **Accepted** when agreed and **In progress** when work starts. A declined request can be marked **Closed** with the reason.
- Once the acceptance checks pass, update the canonical spec and affected docs, link the result, and mark the request **Implemented**.
- If using GitHub Issues, use the same fields in the issue instead of maintaining a duplicate file.
