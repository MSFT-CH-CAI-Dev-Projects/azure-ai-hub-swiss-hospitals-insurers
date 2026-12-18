# UC-004: Document and claim intake

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 7/10. Insurers receive a large volume of paper and photographed receipts, especially where patients pay first and claim the money back.

## Workflow and value

### Hospital

- **Audience and setting:** Administrative staff in a hospital admissions or referral office who process incoming referrals before a patient can be scheduled.
- **Current workflow and problem:** Referring practices send referral letters, external lab results, medication plans, and sometimes handwritten registration forms as scans or secure email. Staff type the details into the hospital information system by hand. The volume and effort are assumptions that need validation with hospital users.
- **Expected benefit:** Extract the referral details into a structured record that staff check and correct instead of retyping. No measured time saving is claimed.

### Insurer

- **Audience and setting:** Claims processing staff at a health insurer who handle receipts that insured persons upload themselves, for example for supplementary insurance benefits or bills they paid first.
- **Current workflow and problem:** Insured persons upload photos of pharmacy receipts, glasses, fitness subscriptions, dental bills, or foreign-language hospital receipts. These don't arrive as structured electronic invoices, so staff read and enter them by hand. Staff also check that a claim is complete and that the details match across documents. A missing attachment, or service dates that differ between the invoice and the claim form, leads to a query and a delay. The volume and effort are assumptions that need validation with insurer users.
- **Expected benefit:** Extract receipt data, flag missing attachments and mismatches between documents, match the data against the coverage rules of a fictional policy, and prepare a proposed outcome or a query that staff confirm or change. No measured cost saving is claimed.

## Demo scope

- **Scenario:**
  - Hospital: The presenter uploads a synthetic scanned referral letter and a handwritten registration form. The demo shows the extracted fields next to the source image with the source regions highlighted, flags missing or unreadable fields, and lets staff correct and confirm the record.
  - Insurer: The presenter switches to the insurer view and uploads synthetic receipt photos, including one in Spanish from a stay abroad. The demo shows extracted data, a translation, the matching rule from the fictional policy terms, and a proposed outcome. Staff confirm, change, or reject it. A second claim has an invoice and a claim form with different service dates, and a required attachment is missing. The demo shows both source regions side by side, lists the missing attachment against the configured checklist, and drafts a query. Staff edit and approve the query, and its sending is simulated.
  - Switching: Each perspective has its own open synthetic dossier, the hospital's referral and registration dossier and the insurer's claim dossier. When the presenter switches views, the demo keeps each perspective's open dossier, selected document, and review progress. Switching back returns to the same document with corrections and confirmations intact. One perspective's documents, extracted data, and review state never appear in the other perspective.
- **AI contribution:**
  - Extract printed text, handwriting, checkboxes, and tables from the synthetic documents, with a confidence value and source region for each field.
  - Translate foreign-language receipts into the selected language. If the language is unsupported or detection is uncertain, keep the original, mark the translation as unavailable, and route the receipt to manual review without a proposed outcome.
  - Insurer: compare the extracted data with configured rules from fictional policy terms, explain which rule applies, and propose an outcome.
  - Insurer: compare the documents of one claim with each other, flag mismatches and missing attachments against a configured checklist, and draft a query. A flag is neither a coverage commitment nor a rejection.
  - Route each document to a review queue with the reason, for example low confidence, a missing field, or a rule that needs judgment.
- **Human oversight and limitations:**
  - Hospital administrative staff confirm every extracted record before it counts as entered. Clinical staff, not the demo, decide on urgency and scheduling.
  - Insurer claims staff decide every payment or rejection. The demo never pays or rejects automatically, even for high-confidence cases. It may sort cases by confidence so staff can work through clear cases quickly.
  - Each perspective uses its own synthetic documents. The demo does not transmit documents between the hospital and the insurer.
  - Coverage rules come from fictional policy terms. They don't represent any real insurer's products.
  - Out of scope: writing to a real hospital information or claims system, sending letters to patients or insured persons, and processing real email.
- **Demo acceptance criteria:**
  - Each extracted field shows its value, confidence, and highlighted source region. Unreadable or missing fields are flagged rather than guessed.
  - The Spanish receipt is translated, and the original text stays visible. A receipt in an unsupported language goes to manual review with the reason shown and no proposed outcome.
  - In the insurer view, each proposed outcome names the fictional policy rule it is based on, and staff must confirm before the outcome counts.
  - Low-confidence or rule-conflicting cases appear in the review queue with a visible reason.
  - For the claim with conflicting service dates, both values are shown with their highlighted source regions, the missing attachment is named, and a draft query is offered. Nothing is sent until staff approve it, and sending is simulated.
  - Switching perspectives keeps the language and changes the content and reviewer role together. Each perspective's open dossier, selected document, and unsaved review progress are restored when the presenter switches back. No document or extracted data from the other perspective appears.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 4 (PDF section 2)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 3 (document and benefit check)

### Process and rules

- Swiss Federal Office of Public Health: [Benefits abroad for insured persons resident in Switzerland](https://www.bag.admin.ch/de/leistungen-im-ausland-fuer-versicherte-mit-wohnsitz-in-der-schweiz). Coverage of treatment abroad depends on the country and the treatment, which is one reason why insurer staff decide every payment.
- Federal Data Protection and Information Commissioner: [Disclosure of patient data](https://www.edoeb.admin.ch/de/bekanntgabe-von-patientendaten). Health data are sensitive personal data, and only the data the recipient needs may be shared.

### Challenge and evidence

- SWICA: [Submitting invoices and claim receipts](https://www.swica.ch/en/private/services/aendern/rueckforderung). An example of a Swiss insurer accepting photographed invoices through its app, portal or post.
- prio.swiss: [Invoice control: four billion francs saved for the insured (2026)](https://prio.swiss/fr/controle-des-factures-quatre-milliards-de-francs-deconomies-au-benefice-des-assures/). Swiss insurers check about 150 million medical invoices a year with automated checks and human review. The figure covers all invoices, not only photographed receipts.
- arXiv: [ClinOCR-Bench, a clinical scanned-document OCR benchmark (2026)](https://arxiv.org/abs/2607.03650). International preprint, not peer reviewed. It shows that scanning artefacts reduce OCR quality, which is why the demo shows confidence and asks a person to check unclear fields.

## Critique

- Extracting text from documents is a commodity, and many insurers already outsource scanning. The demo is unlikely to surprise anyone. Position it as a quick, reliable introductory demo, not the highlight.
- The value is in what comes after extraction: confidence per field, translation, rule checks, cross-document mismatches, and a review queue with reasons. Make these visible. The mismatch check and the drafted query, added after a second workshop raised the idea, lift the demo above plain text extraction.
- The hospital perspective is weaker than the insurer perspective. Make sure the hospital documents and the review step reflect a real hospital task.
- Use realistic synthetic receipts, including poor photos and handwriting. Clean scans make the demo look trivial.
