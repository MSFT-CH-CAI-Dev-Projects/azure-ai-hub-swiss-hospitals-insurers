# Saving runs across sessions

**Revisit:** Only after the first hub version and all catalogued use cases are implemented. Until then, live work stays in the current tab. Reviewed examples are not saved presenter sessions.

## Idea

Store the working state of a demo in Azure, for example the findings a presenter accepted, corrected, or dismissed in UC-001, so that it survives a browser reload and can be continued on another device or by another presenter. Today, each demo keeps its state in the browser session and offers a "Reset demo" button (HUB-017).

## Why it could be worth it

A presenter could prepare a case before a meeting and continue it live, or show how a hospital and an insurer work on the same request over several days.

## Notes for later

- Storing demo actions on the server touches HUB-017 (no usage tracking). Promoting this idea needs a change to that requirement or a clear rule that the stored state holds no user identity.
- Open questions: which store fits (for example Azure Cosmos DB or Table Storage), how long the state is kept, and whether presenters share a case or each has their own.
