# 0010: One API process for phase-one live demos

**Status:** Accepted

**Date:** 2026-12-23

**Related:** HUB-015, HUB-017, [0004 hosting](0004-azure-container-apps-hosting.md), [#39](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/39)

## Context

UC-001 keeps its live analysis in the browser. A different API process cannot verify the original analysis with its own temporary key. The hub serves a small group of presenters and must still scale to zero.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| One replica and one worker when active | No routine handoff, no additional services. | Less concurrency; replacing the process invalidates open analyses. |
| Shared signing key | Survives process replacement and scale-out. | Adds key management and private connectivity requirements. |

## Decision

Keep one active revision, zero to one replica and one API worker for phase one. Continue verifying live evidence. An unverifiable analysis requires an explicit new run, not automatic extraction or an implicit switch to a prepared example.

## Consequences

- The [rollout gate](../../infra/rollout.py) checks the scale limits and rejects overrides of the [image command](../../infra/Dockerfile).
- A restart, rollout or idle shutdown can interrupt review. Warn the presenter and require fresh review of changed findings. Reconsider [shared signing](../../backlog/shared-snapshot-signing.md) before increasing concurrency.
- Checked 2026-12-23: [Container Apps scaling limits](https://learn.microsoft.com/azure/container-apps/scale-app) apply per revision and allow a minimum of zero and maximum of one.
