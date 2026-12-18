# UC-001: Individual-medicine cost approval

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 9/10. Hospitals and insurers both handle a high and rising number of individual-case requests, and the review is criticised as not very transparent (FOPH 2020 evaluation).

## Workflow and value

### Hospital

- **Audience and setting:** A hospital-based treating physician, supported by staff who prepare reimbursement requests, before treatment with a medicine that may qualify for reimbursement in an individual case under Articles 71a–71d KVV.
- **Current workflow and problem:** The treating physician submits a cost-approval request to the health insurer before treatment. Supporting medical information is needed for review. An incomplete request can delay the insurer's decision because the two-week decision period applies to complete requests. The demo assumes that checking request completeness and locating supporting facts is an administrative burden; this assumption needs validation with hospital users.
- **Expected benefit:** Help staff identify missing information and assemble a source-linked request for the physician to verify. The demo will show this workflow, not claim measured time savings or improved clinical outcomes.

### Insurer

- **Audience and setting:** The insurer's medical examiner (Vertrauensarzt/-ärztin) and staff responsible for the coverage decision.
- **Current workflow and problem:** The insurer consults its medical examiner before deciding whether to reimburse an eligible medicine in an individual case. The medical examiner assesses the medical information and advises the insurer; the insurer makes the coverage decision. The demo assumes that locating relevant facts and identifying missing information is an administrative burden; this assumption needs validation with insurer users.
- **Expected benefit:** Provide a source-linked factual summary and completeness flags to support the medical examiner's review. The insurer retains responsibility for the coverage decision; no decision-quality or cost-saving claim is made.

## Demo scope

- **Scenario:** Use a fully fictional request for reimbursement of a medicine in an individual case. Show hospital staff checking a synthetic request and its supporting documents for configured completeness, correcting or flagging missing information, and preparing a draft for physician review. Then switch to the insurer perspective to show the same request as a source-linked factual summary for the medical examiner. Do not model a real medicine, indication, patient, or coverage outcome.
- **AI contribution:** Extract and organize facts from the supplied synthetic request and documents, identify missing or conflicting fields against an explicitly configured demo checklist, and draft a concise summary with references to its source document and page or field. If information is absent or ambiguous, mark it as unknown or needing review. Do not assess therapeutic benefit, recommend treatment, determine legal eligibility, or recommend approval or rejection. This use case covers only Articles 71a–71d KVV individual-medicine reimbursement; it is not a general approval workflow for every costly treatment.
- **Human oversight and limitations:** The treating physician verifies the medical facts and request before submission. The insurer's medical examiner independently assesses the medical evidence and advises the insurer. Authorized insurer staff make the coverage decision. AI output is a draft for review and must never be submitted or treated as a clinical or coverage decision without the responsible person's action.
- **Demo acceptance criteria:**
  - With synthetic complete and incomplete requests, the demo identifies checklist items that are present or missing without filling gaps by inference.
  - Each extracted fact and completeness finding links to its source document and page or structured field; unsupported content is marked unknown or needing review.
  - The insurer view presents a factual draft without a therapeutic-benefit score or approval/denial recommendation.
  - Switching perspectives keeps the same case and selected language while showing the appropriate content and reviewer role.
  - Every demo screen identifies the active perspective, synthetic data, and AI-generated content as requiring human review.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md)
- Workshop source: [KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf)

### Process and rules

- Swiss Federal Office of Public Health: [Reimbursement for medicinal products in individual cases](https://www.bag.admin.ch/de/verguetung-von-arzneimitteln-im-einzelfall)
- Swiss Federal Office of Public Health: [Reimbursement for the cost of medicinal products in individual cases (English)](https://www.bag.admin.ch/en/reimbursement-for-the-cost-of-medicinal-products-in-individual-cases). The treating physician must apply before treatment starts.
- CSS provider instructions: [Cost approval under Article 71 KVV](https://www.css.ch/de/leistungserbringer/leistungen-abrechnen/formulare/kostengutsprache-kvv71.html)
- Swiss Society of Medical Examiners: [Standard cost-approval request form](https://www.vertrauensaerzte.ch/links/covercommitment/71abonko/index.phtml)

### Challenge and evidence

- Swiss Federal Office of Public Health: [Evaluation of Art. 71a–71d KVV, executive summary (2020, PDF)](https://www.bag.admin.ch/dam/de/sd-web/pT3RYbEO5lzl/2020-evaluation-art-71a-71d-kvv-executive-summary.pdf). It reports a high and steadily rising number of cost-approval requests. Providers and patient organisations describe the insurers' review as not very transparent.

## Critique

- This is the strongest candidate for the first demo. Both perspectives do real reading and evidence-assembly work, which is where AI helps most.
- The medical examiner's judgment is the core of the process. The demo must assemble and cite evidence, never suggest an approval, rejection, or reimbursement percentage.
- Medical examiners and oncologists will check the cited evidence. The synthetic study summaries and guideline excerpts must be plausible, and every statement must link to its source.
- Request volume and time savings are not measured. Don't claim them until users have confirmed them.
