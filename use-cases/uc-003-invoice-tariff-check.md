# UC-003: Outpatient invoice and tariff check

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 6/10. TARDOC started on 1 January 2026 and invoice errors are a real problem, but insurers and hospitals already run deterministic rule engines for tariff checks.

## Workflow and value

### Hospital

- **Audience and setting:** Hospital billing staff who send outpatient invoices electronically to health insurers. The check runs on an invoice draft just before it is sent.
- **Current workflow and problem:** Since 1 January 2026, TARDOC single services and outpatient flat rates (ambulante Pauschalen) replace TARMED for outpatient physician services within their scope. The workshop source describes physicians still recording single services that a flat rate already includes, and invoices missing newly required elements, which it says leads to technical returns of the invoice. Which elements are required, which tariff and schema versions apply, how insurers handle returns, and how common these errors are all need validation with billing teams and official sources.
- **Expected benefit:** Catch schema and tariff-rule errors before an invoice leaves the hospital, and explain each one in plain language with a suggested fix. No measured reduction in rejections is claimed.

### Insurer

- **Audience and setting:** Insurer invoice-processing staff who handle outpatient invoices that their rule-based intake checks flag.
- **Current workflow and problem:** Intake checks return technical error codes. Staff must interpret them and explain the rejection to the hospital. The effort involved is an assumption that needs validation with insurer users.
- **Expected benefit:** Show the same rule findings as a clear explanation and draft a message to the hospital about what to correct, for staff to review before sending.

## Demo scope

- **Scenario:** The presenter loads three synthetic outpatient invoice drafts: one valid, one that fails the XML schema, and one that bills a single service already included in a flat rate. In the hospital view, the demo lists findings for each invoice, explains each one, and suggests a correction that billing staff accept or reject. The presenter then switches to the insurer view of the same invoice, where the findings appear as intake results and the AI drafts a message to the hospital.
- **AI contribution:**
  - A deterministic validator checks the invoice against the XML schema and a configured set of tariff rules. AI does not decide whether a rule is violated.
  - AI explains each validator finding in the selected language, cites the rule source and the affected invoice line, and suggests a correction.
  - In the insurer view, AI drafts a message to the hospital listing the findings. The demo illustrates a configured technical return, not a coverage decision.
- **Human oversight and limitations:**
  - Hospital billing staff decide every correction. The demo never changes or sends an invoice by itself.
  - Insurer staff review and send any message to the hospital. AI does not decide whether to pay or reject an invoice.
  - The tariff rules in the demo are a small, configured illustration based on the rule types the workshop source describes. They are not a complete or current implementation of TARDOC, the outpatient flat rates, or the invoice standard. Check them against current official publications before presenting them as accurate.
  - Out of scope: inpatient invoices, sending invoices through a real exchange network, and integration with ERP or claims systems.
- **Demo acceptance criteria:**
  - The valid invoice passes with no findings. Each faulty invoice shows at least one finding that points to the affected line and rule.
  - Every finding comes from the deterministic validator. AI explanations never introduce findings the validator did not report.
  - Each explanation includes a suggested fix that staff can accept or reject. Accepting it updates the synthetic draft, and re-running the check clears the finding.
  - Switching perspectives keeps the same invoice and language and changes the content and reviewer role.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 3 (PDF section 1C)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 4 (medical coding, outpatient TARDOC part)

### Process and rules

- Swiss Federal Office of Public Health: [Federal Council approves TARDOC and outpatient flat rates (30 April 2025)](https://www.bag.admin.ch/de/newnsb/ZmuX5mu0cy0X4PeZqT-2o). The new tariff system replaced TARMED on 1 January 2026, and the approval is limited to 31 December 2028.
- OAAT AG: [Overall tariff system TARDOC and outpatient flat rates](https://oaat-otma.ch/). The tariff organisation publishes the current tariff versions and revisions, including an adjusted version from 1 January 2027.
- Forum Datenaustausch: [Invoice XML standard](https://www.forum-datenaustausch.ch/xml-standards/rechnung). The schemas, documentation and examples for electronic invoices (generalInvoiceRequest 5.0).

### Challenge and evidence

- Suva: [Suva saves CHF 123 million in medical costs (2026)](https://www.suva.ch/de-ch/ueber-uns/magazin-und-medien/medien/heilkostenmanagement). In 2025 Suva ran 2.9 million invoice checks and returned 297,000 invoices for correction, combining automated checks with staff expertise. Covers accident insurance and isn't specific to TARDOC.
- SRF Kassensturz/Espresso: [Doctor tariffs: system errors lead to huge invoices (2026)](https://www.srf.ch/sendungen/kassensturz-espresso/espresso/tardoc-und-ambulante-pauschale-arzt-tarife-fehler-im-system-fuehren-zu-horrenden-rechnungen). Reports disputed tariff valuations after the switch, and FMH says many hundreds of tariff positions need adjusting.
- santésuisse: [tarifsuisse annual report 2025](https://geschaeftsbericht.santesuisse.ch/fr/tarifsuisse-sa/). Preparation for the new outpatient tariff happened under time pressure, and data-based tariff controls are used to detect excessive or incorrect invoices.

## Critique

- Tariff validation is deterministic. If the demo uses a language model to apply tariff rules, billing experts will distrust it. Use a rules engine or fixed synthetic rules for the check itself.
- Let AI do what a rules engine can't: explain each rejection in plain language in the selected language, point to the documentation, and suggest a correction for a person to confirm.
- Insurers already run automated invoice checks at scale (for example, Suva reports millions of checks a year). Show the demo as an extension of these checks, not a replacement.
- TARDOC and the outpatient flat rates are revised regularly. Label the synthetic rules with a tariff version so the demo doesn't look outdated or wrong.
