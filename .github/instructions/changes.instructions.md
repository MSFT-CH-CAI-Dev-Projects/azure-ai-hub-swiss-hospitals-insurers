---
applyTo: "changes/**"
---

# Change requests

- Change requests are only for use cases whose implementation has already started, and for hub-wide changes to existing code or infrastructure. Before implementation starts, update the use case spec directly instead.
- Base each request on `changes/_template.md`. Name it `cr-NNN-uc-NNN-short-title.md`, `cr-NNN-hub-short-title.md`, or `cr-NNN-new-short-title.md`, using the next free `cr-NNN` number in the folder.
- One request covers one independently deliverable change. Split unrelated changes into separate requests.
- Statuses are Proposed, Accepted, In progress, Implemented, and Closed. Don't mark a request Implemented until its acceptance criteria are verified and the target spec has been updated.
- Don't rewrite the Why or Requested change sections after the request is accepted. Record scope changes as a note or a new request.
