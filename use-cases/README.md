# Use case catalog

Each use case has one canonical specification named `uc-NNN-short-name.md`, created from the [template](_template.md). Keep the ID stable if the title changes. Priority rates the real need of Swiss hospitals or insurers out of 10. Each spec's Critique section lists risks to watch for during implementation.

Describe the current agreed scope in the spec. Link to technical docs and source code instead of duplicating implementation details. Until a use case is Implemented, change its spec directly. After that, changes go through change request issues. The [implementation plans](../docs/implementation/README.md) describe how each demo is built, and the [hub requirements](../docs/hub-requirements.md) apply to every demo.

**Status:** Draft (being written), Scoped (passed the readiness check), Implemented (demo built and verified), or Retired.

**How to read a spec.** New to Swiss healthcare? Read the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md) first. Each spec then starts with At a glance (input, AI step, output, who decides), explains its terms, actors, and documents, draws the process today and with the demo, and ends with a worked example, the synthetic data to prepare, the sources, and the critique. The "In short" column repeats the At a glance idea in one sentence.

| ID | Use case | In short | Perspectives | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| UC-001 | [Individual-medicine cost approval](uc-001-cost-approval.md) | A physician asks the insurer to pay for a medicine outside the usual rules. The demo checks the request and builds a source-linked case sheet for the medical examiner. | Hospital and insurer | 9/10 | Scoped |
| UC-002 | [Clinical coding audit](uc-002-clinical-coding-audit.md) | Clinical coders turn a hospital stay into diagnosis and procedure codes that drive payment. The demo checks the coding against the patient file and shows each finding with a quote. | Hospital | 8/10 | Draft |
| UC-003 | [Outpatient invoice and tariff check](uc-003-invoice-tariff-check.md) | Fixed tariff rules check an outpatient invoice. AI explains each finding and drafts the fix or the insurer's correction request. | Hospital and insurer | 6/10 | Draft |
| UC-004 | [Document and claim intake](uc-004-document-claim-intake.md) | Hospitals and insurers receive mixed letters, forms, receipts, and photos. AI classifies, reads, and routes them, and people confirm every record or payment decision. | Hospital and insurer | 7/10 | Draft |
| UC-005 | [Bed and theatre forecast with fair shift replanning](uc-005-capacity-forecast-shift-replanning.md) | The demo forecasts occupied beds and nurses needed on a surgical ward, then proposes rule-checked, fairly ranked replacements for a sick call. A ward manager decides. | Hospital | 7/10 | Draft |
| UC-006 | [Swiss German voice and triage agent](uc-006-voice-triage-agent.md) | A voice agent takes routine hospital and insurer calls in Swiss German, structures the request, and hands emergencies and anything unclear to staff. | Hospital and insurer | 6/10 | Draft |
| UC-007 | [Registry extraction, de-identification, and case risk flags](uc-007-registry-deidentification-case-risk.md) | Hospitals get registry records pre-filled from de-identified clinical reports. Insurer case managers get rule-based, explainable review prompts. A person confirms everything. | Hospital and insurer | 5/10 | Draft |
| UC-008 | [Long case-file and hospital policy agent](uc-008-case-file-policy-agent.md) | Staff ask questions over a long case file and the policy documents and get answers with citations, or a clear "not found", "conflicting", or "restricted". | Hospital and insurer | 8/10 | Draft |
| UC-009 | [Staff dictation into structured tasks](uc-009-staff-dictation-structured-tasks.md) | Hospital staff dictate a follow-up step. The demo turns the speech into source-linked draft tasks, asks about unclear fields, and creates mock tasks only after confirmation. | Hospital | 7/10 | Draft |
| UC-010 | [Avatar-based onboarding and role-play training](uc-010-avatar-onboarding-roleplay.md) | New hospital and insurer staff practise a sensitive phone request with an AI avatar. Feedback follows a trainer's rubric, with quotes, for trainer review. It never grades anyone. | Hospital and insurer | 5/10 | Draft |
