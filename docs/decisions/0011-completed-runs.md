# 0011: Package curated completed runs with each demo

**Status:** Accepted

**Date:** 2026-12-23

**Related:** [HUB-020](../hub-requirements.md#hub-020-live-and-completed-runs), HUB-001, HUB-003 to HUB-006, HUB-011, HUB-017, [#40](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/40)

## Context

Presenters sometimes have time to show a result and explain one finding, but not to wait for processing. They need the same source links and human review context as in a live demo. They do not need a history of who presented what.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| Record presenter sessions | Captures ad hoc runs. | Conflicts with HUB-017 and needs storage, access and retention rules. |
| Show screenshots or test expectations | Quick to prepare. | Cannot reliably trace a real result to its sources or inspect intermediate steps. |
| Package reviewed runs | Reproducible walkthroughs with no new service or inference during playback. | Requires regeneration and review when the demo changes. |

## Decision

Generate at least one completed example per demo with its actual pipeline and maintained synthetic inputs, outside presenter sessions. Package the reviewed example with the app and use a shared chooser and step viewer behind the existing presenter guard.

## Consequences

- A versioned example identifies the case, input and pipeline versions, model or rules used, ordered steps and results. Preserve source references and original quotes. Distinguish model output, fixed rules and scripted human actions. Keep the original AI draft visible beside any scripted correction.
- Prepare all four languages and each supported perspective in advance, using stable step IDs. Switching views must not rerun a model, change facts or lose the selected step. Inputs and examples remain protected even when opened directly.
- Allowlist presentation data only. No uploads, private notes, identities, raw service responses, hidden reasoning, session proofs or test answer keys. Preserve actual AI and rule results. Regenerate rejected outputs rather than hand-editing them. Record the generator, versions, date and review by role, including source checks, translation meaning and prohibited conclusions. This is not clinical validation.
- Keep examples read-only and independent of live requests. An unavailable or incompatible example gets its own error. Never substitute an example on a live failure. Reset and sign-out discard session state, not packaged material.
- No new Azure service is needed. [Continuing an earlier live session](../../backlog/persistent-demo-state.md) and [shared signing](../../backlog/shared-snapshot-signing.md) remain separate ideas.
