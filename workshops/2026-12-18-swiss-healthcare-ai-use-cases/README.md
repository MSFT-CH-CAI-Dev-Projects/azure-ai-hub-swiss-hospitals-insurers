# Swiss healthcare AI use cases

Initial envisioning material for AI use cases in Swiss healthcare, based on Azure AI Foundry.

The source document is [KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf](KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf) (German, December 2026). It describes reference scenarios for hospitals and health insurers for information only. Its figures are examples, and tariff and regulatory details must be checked against current official sources before any are used in a demo.

## Ideas from the session

The document groups its ideas into six numbered use cases, with use case 1 split into parts 1A, 1B, and 1C. Because those three parts have different users, timing, and inputs, we treat them as separate use cases, giving eight in total.

| # | Idea | PDF section | Who it's for | Summary |
| --- | --- | --- | --- | --- |
| 1 | Cost approval engine | 1A | Hospitals and insurers | Before a planned, costly treatment, checks that the evidence for a cost approval request (Kostengutsprache) is complete and pre-fills the request. On the insurer side, drafts a decision for the medical examiner. |
| 2 | Clinical coding audit | 1B | Hospitals | After an inpatient stay, compares clinical reports with the ICD-10-GM and CHOP codes assigned for SwissDRG billing. Flags missing or unsupported diagnoses with the source text and coding rule, and drafts a query to the physician instead of adding codes itself. |
| 3 | Invoice and tariff check | 1C | Hospitals and insurers | Before an outpatient invoice is sent, checks the XML against the schema and the TARDOC and outpatient flat-rate rules, and explains each error with a suggested fix. |
| 4 | Document and claim intake pipeline | 2 | Hospitals and insurers | Extracts data from scanned referrals, forms, and photographed receipts, checks it against rules, and processes clear cases automatically. Uncertain cases go to a review queue. |
| 5 | Bed and theatre forecast with fair shift replanning | 3 | Hospitals | Forecasts bed and staffing demand 48 to 72 hours ahead and proposes replacement shifts that comply with the Swiss Labour Act (ArG) and are spread fairly. Uses anonymized data only. |
| 6 | Swiss German voice and triage agent | 4 | Hospitals and insurers | Answers routine phone calls in Swiss German, French, or Italian, such as rescheduling or preparation questions. Gives no medical advice and transfers urgent calls to staff. |
| 7 | Registry, de-identification, and case risk engine | 5 | Hospitals and insurers | Removes personal identifiers from clinical reports and extracts structured data for national registries and research. For insurers, scores the risk that a case becomes long-term. |
| 8 | Long case-file and hospital policy agent | 6 | Insurers and hospitals | Summarizes long case files into a timeline with page-level citations. For hospitals, answers questions from approved, current SOPs and policies, citing the source. |

The document also describes how ideas 1, 2, and 3 could be chained into one billing workflow, with a cost-approval check before admission and a combined coding and invoice check after discharge. That would be a later change that links the three use cases once each one exists.

## Next steps

Each idea now has a Draft spec in [use-cases/](../../use-cases/README.md):

| # | Spec |
| --- | --- |
| 1 | [UC-001: Individual-medicine cost approval](../../use-cases/uc-001-cost-approval.md) |
| 2 | [UC-002: Clinical coding audit](../../use-cases/uc-002-clinical-coding-audit.md) |
| 3 | [UC-003: Outpatient invoice and tariff check](../../use-cases/uc-003-invoice-tariff-check.md) |
| 4 | [UC-004: Document and claim intake](../../use-cases/uc-004-document-claim-intake.md) |
| 5 | [UC-005: Bed and theatre forecast with fair shift replanning](../../use-cases/uc-005-capacity-forecast-shift-replanning.md) |
| 6 | [UC-006: Swiss German voice and triage agent](../../use-cases/uc-006-voice-triage-agent.md) |
| 7 | [UC-007: Registry extraction, de-identification, and case risk flags](../../use-cases/uc-007-registry-deidentification-case-risk.md) |
| 8 | [UC-008: Long case-file and hospital policy agent](../../use-cases/uc-008-case-file-policy-agent.md) |

The specs narrow some ideas from the source document so that AI output stays decision support that a person reviews. For example, idea 1 covers only individual-medicine reimbursement, idea 4 has no automatic payouts or rejections, and idea 7 flags cases with explained indicators instead of a probability score. Each spec lists the assumptions that still need validation with hospital and insurer users before it moves to Scoped.
