---
name: triage-demo-feedback
description: Review presenter or audience feedback about an existing demo hub. Use for testing notes, screenshots, mixed hub and scenario requests, or deciding which improvements to reuse across industries. Separate observations, decisions and delivery work before implementation.
---

# Triage demo feedback

Use the current repository's terminology, requirements, approval rules and issue templates. Do not assume a particular industry, pair of roles or Azure service.

## 1. Reconstruct the walkthrough

1. Read the whole session, including images, in order. Preserve the original observations, unanswered questions and links. Before publishing screenshots, inspect the pixels and metadata for account names, tenant identifiers, environment URLs and private data. Exclude unsafe originals and use only sanitised copies in public commits and issues.
2. Read the relevant specs, hub requirements, decisions and plans. Check existing issues and actual behaviour before calling something a bug. A deployed demo may still be awaiting acceptance.
3. Trace the path as a presenter: discovery, introduction, mode, scenario, processing, review, handoff if applicable, outcome and exit. Identify the first step where the presenter cannot tell what happened or what to do next.

## 2. Separate scope from disposition

Give each distinct point a stable number. Merge repeated observations without losing their sources. Split a reusable interaction from the content or policy supplied by a specific demo.

| Scope | Test | Example |
| --- | --- | --- |
| Template-wide candidate | Does the pattern still make sense with different roles, terminology and services? | Explain the current step and suggest the next action. |
| Industry-wide | Would another demo in this industry need the same convention? | Which perspectives, terminology and disclosures the hub uses. |
| Use-case-specific | Does it depend on a particular document, decision, rule or workflow? | Which evidence can resolve a conflicting value. |

For each point note **observation → current behaviour and evidence → recommendation → decision needed**. Classify it independently as a question, existing behaviour, defect, extension, new workflow or later idea. A question about storage is not consent to record sessions. Do not turn a scenario shortcut into a universal rule.

## 3. Resolve and route

- Answer factual questions first. Separate simulated roles from access permissions, a scenario from a run, and curated examples from presenter history.
- Give the owner one short decision list with defaults and trade-offs. Flag changes to privacy, sign-in, costs, external actions or required human review. Record what was agreed separately from the raw notes.
- Route agreed behaviour to the appropriate requirement or spec. Follow the local change-request process for already implemented surfaces, the bug process for a mismatch, and the planning process for a scoped demo. Recheck affected acceptance criteria and approval gates. Link to one source of truth; do not keep a parallel request file.
- Put a durable constraint in the narrowest applicable instructions, a repeatable procedure in a skill, and an observable invariant in a test. Do not put rollout status in any of them.

## 4. Verify and reuse

Try a short meeting with only a completed example, a longer live run and a failure or unresolved outcome. Check that a presenter new to the domain can explain the problem, actions, sources and outcome. Check that switching views does not expose private working data. Report what was tested locally and what still needs a signed-in presenter.

Follow the host repository's review policy for a working revision. In this hub, use the [Azure review handoff](../implement-use-case/SKILL.md#azure-review-handoff) before requesting another walkthrough. A mock-up review is not a deployment or acceptance of the implementation.

After the pilot works, extract only proven generic components, tests and guidance. Document the version, required per-hub inputs, migration steps and smoke checks for existing hubs. A template change does not update existing repositories automatically. Never transfer private configuration, identities, domain fixtures or role-specific approval rules. Make cross-repository changes only within the owner's approved scope.
