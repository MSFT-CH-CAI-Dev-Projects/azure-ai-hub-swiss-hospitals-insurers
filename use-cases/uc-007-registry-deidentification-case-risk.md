# UC-007: Registry extraction, de-identification, and case risk flags

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 5/10. Cancer registry reporting and removing identifiers for research are real hospital needs, but the insurer case flags are weaker and sensitive.

## Workflow and value

### Hospital

- **Audience and setting:** Study nurses, registry data managers, and physicians in a hospital who report to national quality and disease registries or prepare data for research.
- **Current workflow and problem:** Staff read pathology, operation, and discharge reports, redact names by hand, and type values such as tumour stages or complications into registry forms. The time this takes is an assumption that needs validation with hospital users.
- **Expected benefit:** Remove direct identifiers from reports and pre-fill registry fields with a source reference for each value, for staff to check. No measured time saving is claimed.

### Insurer

- **Audience and setting:** Case managers at an insurer who handle daily sickness allowance (Krankentaggeld) or accident insurance cases, where early return-to-work support matters.
- **Current workflow and problem:** The workshop source describes complex cases that turn long-term being noticed only after months, when the window for return-to-work support may have closed. How often this happens is an assumption that needs validation with insurer users.
- **Expected benefit:** When a new medical report arrives, extract evidence such as the degree of work incapacity and changes in therapy, and flag cases that a case manager may want to review earlier. No predictive accuracy is claimed.

## Demo scope

- **Scenario:**
  - Hospital: The presenter loads a synthetic pathology report and discharge report. The demo shows the report with identifiers redacted, then a pre-filled registry form for a fictional registry schema. Each value links to the source text. The study nurse confirms or corrects each field.
  - Insurer: The presenter switches to the insurer view and opens a fictional sickness allowance case with a timeline of synthetic medical certificates. A new report arrives. The demo extracts the work-incapacity period and percentage and the dates of follow-up reports, each with its source, and shows which configured indicators flagged the case for review. A second synthetic case triggers no indicator and stays unflagged. The case manager decides whether to act.
- **AI contribution:**
  - Detect and redact or pseudonymize direct identifiers, such as names, dates of birth, social security (AHV) numbers, and addresses, in synthetic reports.
  - Extract typed values into a fixed schema, with the source text for each value.
  - Hospital: check that all required fields in the fictional registry schema are filled.
  - Insurer: apply transparent, configured indicator rules to the extracted evidence and explain why a case is flagged. The illustrative rules are administrative, for example a certificate extended three or more times in a row, or no follow-up report on file after a configured interval. Missing data is shown as missing and never counts as an indicator by itself.
- **Human oversight and limitations:**
  - Hospital: the study nurse or registry data manager confirms every value before a record counts as complete. The demo never submits to a real registry.
  - Insurer: the case manager decides whether and how to act. A flag only prioritizes review. It never changes benefits, coverage, or premiums, and it is not used for underwriting.
  - Indicators only route a case to review. They do not establish deterioration, prognosis, or a delayed return to work.
  - Each perspective uses its own synthetic documents. The demo does not transmit data between the hospital and the insurer.
  - The demo does not show a statistical probability, such as the chance of a case lasting more than a set number of days, because no validated model or real outcome data stands behind it.
  - De-identification in the demo is illustrated on synthetic data only. It is not evidence that the method meets legal de-identification requirements for real data.
  - Registry schemas are fictional simplifications. They don't reproduce a real registry's official specification.
  - Out of scope: real registry submission, research data export, and integration with hospital or claims systems.
- **Demo acceptance criteria:**
  - All synthetic direct identifiers in the demo reports are redacted, and the redacted view shows where each redaction happened.
  - Each pre-filled registry value links to its source text. Values not found in the report stay empty and are flagged rather than guessed.
  - In the insurer view, each flag lists the indicators that triggered it, with links to the source text, and shows no probability score. The unflagged case shows that no indicator applied.
  - The study nurse or case manager must confirm before a value counts as final or a flag is closed.
  - Switching perspectives keeps the language and changes the content, data, and reviewer role.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 7 (PDF section 5)

### Process and rules

- National Agency for Cancer Registration (NKRS): [Obligation to report and reporting process](https://www.nkrs.ch/en/information-for-reporting-agencies/obligation-to-report-and-reporting-process). Physicians, hospitals and laboratories must report specified cancers to the cantonal registry within four weeks.
- Federal Data Protection and Information Commissioner: [Human research](https://www.edoeb.admin.ch/en/human-research). The Human Research Act distinguishes identifiable, coded and anonymised health data.
- Federal Data Protection and Information Commissioner: [Research and data protection](https://www.edoeb.admin.ch/en/research-and-data-protection). Anonymisation requires re-identification to be impossible or disproportionately difficult, and coded data count as pseudonymised. This page covers research unrelated to health and is cited only for these definitions.
- AHV/IV Information Centre: [Disability insurance, general information](https://www.ahv-iv.ch/de/Sozialversicherungen/Invalidenversicherung-IV/Allgemeines). Daily sickness-benefit insurers may report a case to disability insurance for early detection after informing the insured person, and this isn't a benefit application.

### Challenge and evidence

- Applied Clinical Informatics: [A transformer-based pipeline for German clinical document de-identification (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11710903/). A German hospital study reached a macro F1 of 0.95. That's good but not perfect, which is why the demo shows where each redaction happened and doesn't present the result as legally de-identified. Not evidence of Swiss legal compliance.
- Systematic Reviews: [Work-related interventions for return to work in people on sick leave (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9446672/). International review that found no conclusive evidence on which intervention works best. That's why the demo flags cases for review and makes no prognosis.

## Critique

- This use case combines two unrelated ideas. Consider splitting it: registry extraction and identifier removal for hospitals (about 7/10) and case flags for insurers (about 4/10).
- Insurer side: flagging people on sick leave can sound like surveillance to a Swiss audience. Keep the flags administrative and transparent, never a prognosis or score about a person.
- There is no conclusive evidence on which return-to-work interventions work best. Don't suggest that an early flag improves outcomes.
- Removing identifiers is good but not perfect even in published research. Don't present the redacted output as legally anonymised.
