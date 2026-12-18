# UC-002: Clinical coding audit

**Status:** Draft

**Perspectives:** Hospital

**Priority:** 8/10. Under SwissDRG, coding drives hospital revenue and is checked in an annual coding audit, and experienced coders are scarce.

## Workflow and value

- **Audience and setting:** Clinical coders and medical controlling staff in a hospital, after an inpatient discharge and before the invoice is generated. The demo covers acute-somatic inpatient stays, which are billed as a SwissDRG case that depends on the ICD-10-GM diagnosis and CHOP procedure codes assigned to the case.
- **Current workflow and problem:** Coders read discharge, operation, nursing, and laboratory reports and assign codes manually. The workshop source describes two risks: secondary diagnoses that were treated but are buried in free text get missed, and diagnoses without supporting documentation get coded and are later challenged in a coding review. How often this happens and how much time the review takes are assumptions that need validation with coding teams.
- **Expected benefit:** Help coders find documented diagnoses and procedures that may be missing from the code set, and codes that lack supporting documentation, with the evidence next to each finding. The demo shows this workflow; it does not claim measured revenue, accuracy, or time savings.

## Demo scope

- **Scenario:** The presenter opens a fictional inpatient case with a synthetic discharge report, operation report, nursing notes, laboratory results, and the current code set. The demo shows a list of findings: a treated condition documented in the reports but missing from the codes, a coded diagnosis with no supporting text, and a case where laboratory values suggest a condition the physician never named. The coder opens each finding, sees the quoted source text and page, accepts or rejects it, and sends a drafted physician query for the unnamed condition.
- **AI contribution:**
  - Extract documented diagnoses, procedures, and evidence of treatment effort from the synthetic reports, each with a verbatim quote and page reference.
  - Compare them with the current code set and propose candidate findings: possibly missing, possibly unsupported, or needs physician clarification.
  - Look up candidate codes in a terminology store and cite the relevant coding rule from a configured rule source.
  - When the physician has not documented a diagnosis explicitly, draft a neutral physician query instead of proposing a code. The query must not suggest a specific diagnosis or a revenue effect.
- **Human oversight and limitations:**
  - The clinical coder decides every code change. Nothing is written back to the code set without the coder's explicit acceptance.
  - The treating physician answers physician queries. AI never adds a diagnosis the physician has not documented.
  - The demo works as a documentation and evidence check, never as a tool to raise the case weight. It does not show DRG weights, revenue effects, or prices next to findings.
  - Out of scope: psychiatric and rehabilitation cases, which use other tariff systems, running a certified SwissDRG grouper, writing back to a hospital information or coding system, and outpatient cases.
  - Code sets, coding rules, and terminology in the demo are illustrative. Before any coding content is shown as accurate, check it against the current official ICD-10-GM, CHOP, and Swiss coding manual from the Federal Statistical Office (BFS).
- **Demo acceptance criteria:**
  - For the synthetic case, the demo shows at least one possibly missing code, one possibly unsupported code, and one physician query, each linked to the source quote and page.
  - Every possibly missing code and every physician query cites a source quote and page. A possibly unsupported code instead cites the code-set entry, lists the documents searched, and states "Supporting documentation not found in the supplied documents". It never claims the diagnosis is false.
  - Where documentation is ambiguous, the finding is marked as needing clarification rather than as a code proposal.
  - The coder can accept, edit, or reject each finding, and the code set changes only after acceptance.
  - The physician query is neutral: it describes the documented evidence and asks for clarification without naming a target diagnosis or revenue effect.
  - The screen shows the hospital perspective, the synthetic-data notice, and "Review by the clinical coder" on AI output.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 2 (PDF section 1B)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 4 (medical coding, inpatient part)

### Process and rules

- Swiss Federal Statistical Office: [Medical coding and classifications](https://statistik.admin.ch/de/daten-statistiken-verstehen/nomenklaturen/medkk). Publishes the coding manual, CHOP and ICD-10-GM used for inpatient data and for the SwissDRG, TARPSY and ST Reha tariffs.
- Swiss Federal Statistical Office: [Coding FAQ and clarifications](https://www.medical-classifications.bfs.admin.ch/de/faq/). Dated rulings that refer to manual rules and to the medical documentation.
- SwissDRG AG: [SwissDRG](https://www.swissdrg.org/de/akutsomatik/swissdrg). The nationwide case-based tariff for acute-somatic inpatient care.
- SwissDRG AG: [Coding revision, SwissDRG 15.0/2026](https://www.swissdrg.org/de/akutsomatik/swissdrg-system-1502026/kodierrevision). The external audit that assesses coding quality in hospitals.

### Challenge and evidence

- Studies in Health Technology and Informatics: [Improving Meditron for medical coding through fine-tuning (2026)](https://ebooks.iospress.nl/doi/10.3233/SHTI260356). A Lausanne study on synthetic vignettes found plausible labels with invalid codes, which is why the coder accepts or rejects every finding against the quoted source text. Not a SwissDRG audit evaluation.
- BMC Medical Informatics and Decision Making: [Can LLMs effectively assist medical coding? (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12362839/). International (US MS-DRG). The authors conclude the models can't yet replace expert judgment.

## Critique

- Coding-support software already exists in Swiss hospitals. The demo must show what is new: finding treated conditions buried in free text and codes without documentation, with the quoted source next to each finding.
- Coders will spot invalid or implausible ICD-10-GM and CHOP codes immediately. Validate every code the demo shows against the current catalogues, and don't let the model invent codes.
- Never show a revenue effect or suggest coding for revenue. Physician queries must stay neutral.
- Hospital-only, so it appeals mainly to medical controlling and finance, not to insurers.
