# UC-008: Long case-file and hospital policy agent

**Status:** Draft

**Perspectives:** Hospital and insurer

## Workflow and value

### Hospital

- **Audience and setting:** Nurses, physicians, and quality managers in a hospital who need to find the current version of an internal procedure (SOP), hygiene rule, or device manual during a shift.
- **Current workflow and problem:** Large hospitals manage many internal directives and procedures. Searching takes time, and staff risk following an outdated version. The search effort is an assumption that needs validation with hospital users.
- **Expected benefit:** Answer questions only from approved, current documents, with the version date and a link to the cited section. No measured time saving is claimed.

### Insurer

- **Audience and setting:** Case managers and medical examiners at an insurer who handle long-running cases, such as daily sickness allowance, accident insurance, or supplementary insurance applications.
- **Current workflow and problem:** Long cases build up many pages of certificates, specialist reports, rehabilitation reports, and correspondence. Staff read the whole file to build a timeline before deciding on next steps. The reading time is an assumption that needs validation with insurer users.
- **Expected benefit:** Build a chronological timeline of the case with a page citation for every entry, and point out conflicting statements or open questions, for staff to check.

## Demo scope

- **Scenario:**
  - Insurer: The presenter opens a fictional case file of synthetic scanned documents. The demo shows a timeline where each entry links to the highlighted page in the original document, a list of conflicting statements between reports, and open questions. The case manager checks the cited pages.
  - Hospital: The presenter switches to the hospital view and asks a question about a fictional procedure. The demo answers with a short checklist, the document version and date, and a preview of the cited section. When asked about a document that has been replaced, it answers from the current version and says so. When no approved current version exists, or two versions conflict, it does not answer and refers to the fictional document owner. When asked about something not covered, it says it can't answer. The responsible clinical professional opens the cited procedure and accepts, edits, or rejects the draft checklist.
- **AI contribution:**
  - Read synthetic scanned documents, including tables and dates, with page coordinates.
  - Insurer: extract dated events into a timeline and flag contradictions between documents, with a citation for each.
  - Hospital: answer questions only from documents marked approved and current, citing version, date, and section.
  - Every statement links to a source. If no source supports it, the system doesn't make it.
- **Human oversight and limitations:**
  - Insurer: the case manager or medical examiner checks the cited pages and makes every decision. The demo does not draft a coverage or benefit decision.
  - Hospital: the answer helps staff find the official document, which remains authoritative. Staff follow the cited document, not the summary. The responsible clinical professional must accept, edit, or reject the draft checklist before it is marked as reviewed.
  - Each perspective uses its own synthetic documents. The demo does not transmit documents between the hospital and the insurer.
  - All procedures and manuals in the demo are fictional and are not clinical guidance.
  - Out of scope: real document management systems, real case files, and access-rights management beyond the demo.
- **Demo acceptance criteria:**
  - Every timeline entry and every answer sentence links to a page or section in the source. Clicking it opens the highlighted source.
  - The timeline shows at least one flagged contradiction between two synthetic reports, with both sources cited.
  - The hospital answer cites only approved, current documents and shows the version date. A question about a replaced document is answered from the current version, with a note.
  - A question about a document with no approved current version, or with conflicting versions, gets no answer and a referral to the fictional document owner.
  - The hospital view shows "Review by the responsible clinical professional", and the checklist is marked as reviewed only after that person accepts or edits it.
  - A question with no supporting source gets a clear "not found in approved documents" answer instead of a guess.
  - Switching perspectives keeps the language and changes the content, data, and reviewer role.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 8 (PDF section 6)

### Process and rules

- Federal Social Insurance Office: [Explanatory report on the ATSV amendment (2019, PDF)](https://www.bsv.admin.ch/dam/de/sd-web/Bttb0IirSOGU/EB_Aenderung_ATSV_Observationen.pdf). Explains record keeping (ATSG Art. 46) and file access (Art. 47), and notes that complex social-insurance files are often very large, so an index helps people find documents.
- Federal Council: [Feasibility study on a cantonal cost-equalisation fund (2026, PDF)](https://www.bag.admin.ch/dam/de/sd-web/OseWxCPCANUa/Umsetzung%20der%20sozialen%20Krankenversicherung%20durch%20eine%20kantonale%20Kostenausgleichskasse%20Machbarkeitspr%C3%BCfung.pdf). Describes how medical examiners check the conditions for insurers' benefit obligations under KVG Art. 57 and pass on only the information needed.
- Swiss Federal Office of Public Health: [Quality contracts in health insurance](https://www.bag.admin.ch/de/krankenversicherung-qualitaetsvertraege). KVG Art. 58a requires binding quality measures. It doesn't prescribe how SOPs are versioned.
- Federal Data Protection and Information Commissioner: [AI and data protection](https://www.edoeb.admin.ch/en/ai-and-data-protection). Covers transparency and the right to have certain automated individual decisions reviewed by a person.

### Challenge and evidence

- npj Digital Medicine: [Clinical safety and hallucination rates of LLMs for medical text summarisation (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12075489/). An international study found a 1.47% hallucination rate and a 3.45% omission rate. That's why every summary statement links to its source document. Not measured on Swiss insurer files.
- npj Digital Medicine: [Retrieval-augmented LLMs for evidence-based neurology (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11880332/). International. Retrieval improved accuracy but still produced potentially harmful answers and some fabricated citations. That's why the agent answers only from approved documents and refuses otherwise.
