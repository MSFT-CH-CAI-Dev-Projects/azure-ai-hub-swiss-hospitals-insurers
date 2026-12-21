# UC-002: Clinical coding audit

**Status:** Draft

**Perspectives:** Hospital

**Priority:** 8/10. The codes decide the payment of every acute inpatient case, and an external coding audit runs every year, so hospitals have a direct reason to check coding quality. How hard it is to find experienced coders is an assumption to validate.

## At a glance

When a patient leaves a Swiss hospital after an inpatient stay, a trained specialist, the clinical coder, reads the patient file and turns it into standard codes: diagnoses (ICD-10-GM) and procedures (CHOP). Grouping software maps the codes to a payment group (SwissDRG) and the invoice follows from that group, so a missing, wrong, or unsupported code changes what is billed and what an auditor finds later. The coder has to find what the file supports by reading all of it, and feedback from the yearly external audit arrives only one to two years after the stay. The demo reads a synthetic patient file next to its coded case and shows findings, each with a quote and page: a code that may be missing, a code that may lack support, a code that may differ from the operation report, or a question for the physician. The clinical coder accepts, edits, or rejects every finding, and the demo changes nothing in any system.

| | |
| --- | --- |
| **Input** | One synthetic inpatient case: the coded case (diagnosis and procedure codes) plus four German-language PDFs of one to three pages from the patient file: discharge report, operation report, course notes, lab report. In some cases one page is a scan-like image. |
| **AI step** | Reads the documents, finds diagnoses, procedures, and the care effort behind them, looks up candidate codes in the catalogue, compares them with the coded case, and drafts findings with quote, page, and coding rule. Drafts a neutral query where no diagnosis is documented. |
| **Output** | A review screen in the selected language: a status per coded code, new findings with source quotes, and draft physician queries. |
| **Person decides** | The certified clinical coder accepts, edits, or rejects each finding and decides the final codes. The treating physician decides diagnoses and answers queries. The AI never sets a final code, makes a diagnosis, groups the case, or shows a payment effect. |
| **What we build** | A demo with five synthetic cases (A, B, B2, C, D) in the hospital perspective: a review screen with a status per coded code and quote-linked findings (missing, unsupported, different, query) that the coder accepts, edits, or rejects, plus a drafted neutral physician query, in German, French, Italian, or English. |

### Auf einen Blick (Deutsch)

Wenn eine Patientin oder ein Patient ein Schweizer Spital nach einem stationären Aufenthalt verlässt, liest eine ausgebildete Fachperson, die medizinische Kodiererin oder der medizinische Kodierer, die Patientenakte und übersetzt sie in standardisierte Codes: Diagnosen (ICD-10-GM) und Prozeduren (CHOP). Eine Grouper-Software ordnet die Codes einer Fallgruppe (SwissDRG) zu, und daraus ergibt sich die Rechnung. Ein fehlender, falscher oder nicht belegter Code verändert deshalb, was verrechnet wird und was eine Revision später feststellt. Die Kodierenden müssen dafür die ganze Akte lesen, und die Rückmeldung der jährlichen externen Kodierrevision kommt erst ein bis zwei Jahre nach dem Aufenthalt. Die Demo liest eine synthetische Patientenakte neben dem kodierten Fall und zeigt Hinweise mit Zitat und Seitenzahl: einen Code, der fehlen könnte, einen Code ohne erkennbaren Beleg, einen Code, der vom Operationsbericht abweichen könnte, oder eine Frage an die Ärztin oder den Arzt. Die Kodiererin oder der Kodierer nimmt jeden Hinweis an, ändert ihn oder lehnt ihn ab, und die Demo verändert in keinem System etwas.

| | |
| --- | --- |
| **Eingabe** | Ein synthetischer stationärer Fall: der kodierte Fall (Diagnose- und Prozedurencodes) und vier deutschsprachige PDFs mit je ein bis drei Seiten aus der Patientenakte: Austrittsbericht, Operationsbericht, Verlaufsdokumentation und Laborbericht. In einigen Fällen ist eine Seite ein scanähnliches Bild. |
| **KI-Schritt** | Liest die Dokumente, findet Diagnosen, Prozeduren und den dahinterstehenden Aufwand, sucht Kandidatencodes im Katalog, vergleicht sie mit dem kodierten Fall und entwirft Hinweise mit Zitat, Seite und Kodierregel. Entwirft eine neutrale Rückfrage, wenn keine Diagnose dokumentiert ist. |
| **Ergebnis** | Eine Prüfansicht in der gewählten Sprache: ein Status pro kodiertem Code, neue Hinweise mit Quellenzitaten und Entwürfe für Rückfragen an die Ärztin oder den Arzt. |
| **Entscheidung durch Menschen** | Die zertifizierte medizinische Kodiererin oder der zertifizierte medizinische Kodierer nimmt jeden Hinweis an, ändert ihn oder lehnt ihn ab und legt die endgültigen Codes fest. Die behandelnde Ärztin oder der behandelnde Arzt entscheidet über Diagnosen und beantwortet Rückfragen. Die KI legt nie einen endgültigen Code fest, stellt keine Diagnose, gruppiert den Fall nicht und zeigt keine finanzielle Auswirkung. |
| **Was wir bauen** | Eine Demo mit fünf synthetischen Fällen (A, B, B2, C, D) aus Sicht des Spitals: eine Prüfansicht mit einem Status pro kodiertem Code und quellenverknüpften Hinweisen (fehlend, nicht belegt, abweichend, Rückfrage), die die Kodiererin oder der Kodierer annimmt, ändert oder ablehnt, samt Entwurf einer neutralen Rückfrage an die Ärztin oder den Arzt, in Deutsch, Französisch, Italienisch oder Englisch. |

## Key terms

This table covers the terms this spec uses. For the broader glossary and the roles of hospitals and insurers, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md).

| Term | Meaning |
| --- | --- |
| Clinical coding (Kodierung) | Turning the diagnoses and procedures in the patient file into standard codes. |
| Clinical coder (medizinische Kodiererin, medizinischer Kodierer) | The trained professional who codes. A federal qualification exists. The audit rules call it "eidg. Fachausweis" (federal professional certificate), and the 2026 professional profile calls it "eidgenössisches Diplom" (federal diploma). |
| Case (Fall, Behandlungsfall) | One inpatient stay. It is the unit that is coded and billed (KHB G51). |
| ICD-10-GM | The German modification of ICD-10, the World Health Organization (WHO) classification of diseases. Swiss hospitals use it for diagnoses. Examples: K35.8 is acute appendicitis (unspecified), E87.1 is low blood sodium, N18.3 is chronic kidney disease stage 3. The Swiss version valid for discharges in 2026 is ICD-10-GM 2024. |
| CHOP (Schweizerische Operationsklassifikation) | The Swiss classification of procedures, published by the FSO. Examples: 47.01 is a laparoscopic appendectomy, 47.02 an open one. |
| Main diagnosis (Hauptdiagnose) | The condition that, after the stay, was the main reason for treatment and investigation. It is the one with the most medical effort, not the one that pays most (KHB G52). |
| Secondary diagnosis (Nebendiagnose; "Secondary dx" in the wireframe) | Another condition that was present or arose during the stay. It is coded only if it needed treatment, tests, or extra care or monitoring. The hospital must be able to prove this effort in the documentation (KHB G54). |
| Coding manual (Kodierungshandbuch, KHB) | The binding coding rules of the Federal Statistical Office (FSO), with examples, updated every year. Rule IDs start with G (general), D (diagnoses), or P (procedures), for example G54. The letter after the number changes between editions, so this spec writes "KHB G54". |
| KHB rules cited here (G10, G40, G51, G52, G54, D09, P05) | G10: don't add or omit codes to steer the case group. G40: the coder makes no diagnoses, doesn't interpret lab values alone, and doesn't code differential diagnoses. G51: the case. G52: the main diagnosis. G54: secondary diagnoses and their provable effort. D09: suspected diagnoses. P05: after a conversion to an open procedure, only the open procedure is coded. |
| SwissDRG, DRG, case group (Fallgruppe), case flat rate (Fallpauschale) | The national flat-rate tariff for acute inpatient care since 2012. A DRG (diagnosis related group) is a case group. Each stay is assigned to one from its main diagnosis, secondary diagnoses, procedures, age, and other data, and billed with one flat rate. |
| Grouper | Software that assigns the case group and computes the cost weight from a coded case. SwissDRG AG provides it as a Java library that hospital IT systems integrate. The demo does not run it. |
| Cost weight (Kostengewicht), baserate (Baserate) | The payment is the cost weight of the case group times the hospital's baserate. The baserate is negotiated and approved by the canton or set by it. The demo shows neither. |
| Case mix, case mix index (Case-Mix, Case-Mix-Index) | The case mix is the sum of the cost weights of all of a hospital's cases. The index is the case mix divided by the number of cases. The revision report states the case-mix result. |
| Coding revision (Kodierrevision) | The yearly external audit. An independent auditor (Revisor) recodes a random sample of cases from the full file and compares the result with the hospital's codes. |
| Revision regulation (Reglement Kodierrevision, "Reglement v14.0") | The SwissDRG AG regulation for the coding revision, version 14.0. It sets the sampling, auditor qualifications, deadlines, error types, and who prevails in a disagreement. |
| Audit comparison results (richtig, falsch, fehlend, ungerechtfertigt, unnötig) | The labels the regulation uses when the auditor compares codes: correct, wrong (differs in one position), missing, unjustified, and unnecessary (the code is not needed because another code contains it, or the manual says not to code it). |
| Physician query (Arztrückfrage, Rückfrage) | A question from the coder to the treating physician when documentation is unclear or incomplete. The coder may not decide the diagnosis. |
| Data acceptance office (Datenannahmestelle) | An insurer's certified office that receives invoices and the medical data. An invoice without findings goes on for payment without the insurer seeing the medical data. |
| MCD (Minimal Clinical Dataset) | The coded main diagnosis, secondary diagnoses, and procedures that the insurer receives if the data acceptance office flags an invoice. |
| Insurer rejection (Rückweisung) | An insurer sending an invoice back after the check. The coder profile lists handling rejections as a task. |
| Medical controlling (Medizincontrolling) | The hospital unit that analyses coding quality and case mix. Whether the coders sit there or in a separate department varies. This is an assumption to validate. |
| Hospital information system (Klinikinformationssystem, KIS) | The hospital's main system that holds the patient file. Coding software and the grouper are usually connected to it. |
| Discharge report (Austrittsbericht), operation report (Operationsbericht), course notes (Verlaufsdokumentation), lab report (Laborbericht) | The physician's summary at discharge, the surgeon's report of an operation, the day-by-day entries of physicians and nurses, and the laboratory results. The example query calls the course notes "Verlaufsbericht". |
| German clinical terms in the examples (Appendizitis, Appendektomie, Hyponatriämie, Niereninsuffizienz, Kreatinin) | Appendicitis, appendectomy (removal of the appendix), low blood sodium, kidney failure (chronic kidney disease), and creatinine, a lab value for kidney function. |
| German ward terms in the examples (Visite, Assistenzärztin, Drei-Trokar-Technik, Umstieg, reizlos, nicht näher bezeichnet) | Ward round, resident physician, laparoscopic technique with three access ports, conversion to an open operation, without signs of irritation, and unspecified. |
| SpiGes (Spitalstationäre Gesundheitsversorgung) | The national data collection for inpatient cases since 1 January 2024, run by the FSO. It includes tables for diagnoses and treatments. |
| Federal Statistical Office (Bundesamt für Statistik, BFS, FSO) | The federal authority that publishes CHOP, the French and Italian ICD-10-GM, and the coding manual, runs SpiGes, and answers rule questions through its coding secretariat (Kodierungssekretariat). |
| BfArM (Bundesinstitut für Arzneimittel und Medizinprodukte) | The German federal institute for drugs and medical devices. It publishes the ICD-10-GM. |
| SwissDRG AG | The company that maintains the SwissDRG tariff structure and the grouper. It does not negotiate tariffs. |
| SwissDRG rules and definitions (Regeln und Definitionen zur Fallabrechnung) | The billing rules of SwissDRG AG. One flat rate per case, and only the grouper assigns the case group. |
| Definition manual (Definitionshandbuch), case-rate catalogue (Fallpauschalenkatalog) | The SwissDRG documents that describe the grouping logic and list the case groups with their cost weights. The demo doesn't use them. |
| Case merging (Fallzusammenführung) | A SwissDRG billing rule that combines several stays of one patient into one case under defined conditions. |
| Supplementary payment (Zusatzentgelt) | An extra payment for some costly items. It can be billed if the matching CHOP or drug code is coded. Not modelled. |
| Health Insurance Act (Krankenversicherungsgesetz, KVG) | The federal law behind compulsory basic insurance. Art. 42 requires coded diagnoses and procedures on the invoice, and Art. 49 sets flat rates for inpatient care. |
| Health Insurance Ordinance (Krankenversicherungsverordnung, KVV) | The Federal Council's (Bundesrat) ordinance that implements the KVG. Art. 59 and 59a cover the invoice and the data acceptance office. |
| Basic insurance (obligatorische Krankenpflegeversicherung, OKP) | The compulsory health insurance every resident must have. It pays the inpatient flat rates. |
| Federal Office of Public Health (Bundesamt für Gesundheit, BAG, FOPH) | The federal authority that supervises basic insurers. Its page explains the inpatient tariff structures. |
| Federal Data Protection and Information Commissioner (Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter, EDÖB, FDPIC) | The federal authority that supervises data protection. Its SwissDRG page describes the data acceptance office and the MCD. |
| Canton (Kanton) | One of the 26 Swiss states. It approves or sets the hospital baserate and pays part of each inpatient stay. |
| Swiss Society for Medical Coding (Schweizerische Gesellschaft für Medizinische Codierung, SGMC-SSCM) | The professional society of medical coders. It publishes the coder's qualification profile. |
| Forum Datenaustausch | The Swiss association whose XML standard is used for electronic invoices between providers and insurers. |
| HL7 FHIR, HL7 BAR | HL7 (Health Level Seven) is a family of healthcare data standards. FHIR (Fast Healthcare Interoperability Resources) is its newer standard, often exchanged as JSON. BAR is its message type for billing accounts. |
| ClaML (Classification Markup Language) | An XML format for publishing classifications. The workshop PDF names it for ICD-10-GM. |
| TARPSY, ST Reha | The tariff structures for inpatient psychiatry and for inpatient rehabilitation. Out of scope. |
| Article, paragraph (Artikel, Absatz; Art., para.; 3bis, 3ter) | How the spec cites a law. "Art. 42 para. 3bis KVG" is article 42, the paragraph inserted after paragraph 3. The Latin suffixes bis, ter, quater mark inserted provisions. |
| Fedlex | The official publication platform for Swiss federal law. The KVG and KVV links point there. |
| SNOMED CT, MS-DRG, MIMIC-IV, LLM | Terms from the international evidence list. SNOMED CT is an international clinical terminology. MS-DRG (Medicare Severity DRG) is the US Medicare case grouping. MIMIC-IV is a US intensive-care research database. An LLM is a large language model. |
| CHF | Swiss franc. |
| Spital | Hospital. It appears in the fictional hospital name in the examples. |

## Actors and data

### From stay to invoice

```mermaid
flowchart LR
    P["Inpatient stay"] --> R["Patient file: reports, notes, lab results"]
    Q["Treating physician"] -->|"writes"| R
    R --> C["Clinical coder assigns ICD-10-GM and CHOP codes"]
    Q -->|"answers queries"| C
    C --> G["Grouper returns case group and cost weight"]
    G --> I["Invoice with diagnosis and procedure codes"]
    I --> V["Insurer data acceptance office"]
    V --> N["Insurer pays, or asks the hospital for more information"]
    A["External coding revision"] -.->|"recodes a sample"| R
```

1. During the stay, physicians, nurses, and others document in the patient file. The surgeon writes an operation report. At discharge the physician writes the discharge report. Source: KHB G40 and the revision rules name these documents. The exact layout varies per hospital. This is an assumption to validate.
2. The coder reads the file and assigns the main diagnosis, the secondary diagnoses, and the procedures. The coder searches the classification and applies the KHB rules.
3. The coding software runs the grouper. The grouper assigns the case group and an effective cost weight. Only the grouper assigns the case group, and manual forcing is not allowed (SwissDRG rules and definitions).
4. The invoice must list the coded diagnoses and procedures (KVG Art. 42 para. 3bis). The amount follows from the cost weight times the baserate.
5. The insurer's data acceptance office runs a standard plausibility check. An invoice without findings goes on for payment without the insurer seeing the medical data. A flagged invoice goes on with the MCD, and the insurer may ask the hospital for more medical information (page of the Federal Data Protection and Information Commissioner, KVG Art. 42 para. 4).
6. The hospital pays for an independent external revision of a random sample of cases each year. It finishes by 31 May two years after the data year. Where hospital and auditor disagree, the auditor's coding counts. Invoices are corrected only if the difference is statistically significant (Reglement v14.0).

### Actors

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Patient | Insured person | Is treated and billed. | Appears only as fictional data. |
| Treating physician | Hospital | Is responsible for the diagnoses and their documentation, and answers coder queries (KHB G40). | Authors the synthetic documents. Receives the drafted query as text. |
| Nursing staff | Hospital | Document care and monitoring. This documentation can show effort. | Appears in the course notes. |
| Clinical coder | Hospital (coding department or medical controlling) | Assigns the codes, asks queries, checks plausibility of the codes and the grouper result, handles insurer queries, and takes part in revisions and internal audits. Decides the final codes. | Main user. Reviews and decides every finding. |
| Medical controlling | Hospital | Analyses coding quality and prepares for the external revision. Who does what varies. This is an assumption to validate. | Not shown. |
| Finance, invoicing | Hospital | Creates the invoice from the coded case. | Not shown. |
| External auditor | Independent audit firm | Recodes a random sample from the full file, compares codes and cost weights, and writes the report. Holds the federal qualification or an equivalent, and has three years of practice. | Not shown. The finding types mirror its error types. |
| Insurer data acceptance office, insurer | Insurer | Checks the invoice for plausibility and may request more information. Insurers also decide on coverage. | Not shown. |
| FSO coding secretariat | Authority | Publishes the coding manual, updates, and FAQ, and answers rule questions on fully anonymised documents. | Not shown. The demo links to its rules. |
| SwissDRG AG, cantons | Association, authority | SwissDRG AG maintains the tariff structure and the grouper. Cantons approve or set the baserate. | Not shown. |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Discharge report (Austrittsbericht) | Letter as PDF or Word from the KIS, often one to four pages. Layout is an assumption to validate. | Treating physician, to the next provider, the coder, and an auditor | Diagnoses, course, procedures, results, medication, follow-up. |
| Operation report (Operationsbericht) | PDF, one to two pages | Surgeon, to the coder and an auditor | Indication, approach (laparoscopic or open, and whether the surgeon converted), steps, findings, complications. |
| Course notes (Verlaufsdokumentation) | PDF or KIS export, one entry per day and per author | Physicians and nurses, to the coder | Daily findings, decisions, treatment, monitoring. This is where effort for secondary diagnoses shows. |
| Lab report | PDF or structured data. The workshop PDF names HL7 FHIR JSON, a healthcare data standard. | Laboratory, to the file | Values with units and reference ranges. A coder may not interpret them alone (KHB G40). |
| Other reports | PDF | Radiology, pathology, endoscopy, anaesthesia | Findings and records. The revision rules name pathology and endoscopy reports. The demo adds one anaesthesia record in Case B only. |
| Coded case | Records in the coding software. For the demo, one JSON file per case. Real exports are an assumption to validate. The workshop PDF names JSON, CSV, or HL7 BAR (a healthcare message standard). | Coder, to the grouper, invoicing, and the national data collection (SpiGes) | Main diagnosis, secondary diagnoses, procedures with dates, and the classification versions. |
| Classifications | ICD-10-GM from BfArM (the German federal institute for drugs and medical devices), CHOP from the FSO | Publishers, to coding software | The catalogue of valid codes and titles per year. |
| Coding manual and updates | Online edition. Updates and FAQ are online since 2026 and binding. | FSO, to coders | The rules, with examples. |
| Grouper result | Output of a Java library | Grouper, to the coding software and invoicing | Case group and effective cost weight. Not produced by the demo. |
| Invoice | XML standard of the Forum Datenaustausch (version 5.0 lists an inpatient example). The DRG-specific fields were not checked for this spec. | Hospital, to the insurer's data acceptance office | Administrative data and the coded diagnoses and procedures. |
| Physician query | Email, KIS task, or call. Channel is an assumption to validate. | Coder, to the physician | The evidence and a question. |
| Revision report | Report following the model in annex 2 of the Reglement | Auditor, to the hospital | The sample, the code comparison, and the case-mix result. Not modelled. |

```mermaid
erDiagram
    PATIENT ||--o{ STAY : "has"
    STAY ||--|{ DOCUMENT : "is documented in"
    STAY ||--|| CODED_CASE : "is coded as"
    CODED_CASE ||--|{ CODE : "contains"
    CODED_CASE ||--o| GROUPER_RESULT : "is grouped into"
    CODED_CASE ||--o| INVOICE : "is billed with"
    DOCUMENT ||--o{ EVIDENCE : "contains"
    EVIDENCE ||--o{ FINDING : "supports"
    CODE ||--o{ FINDING : "is checked by"
    FINDING ||--o| PHYSICIAN_QUERY : "may lead to"
```

`EVIDENCE`, `FINDING`, and the drafted `PHYSICIAN_QUERY` exist only in the demo. Evidence is a quote with its document and page. A finding is the demo's statement about one code or one missing code.

## Workflow and value

- **Audience and setting:** Clinical coders in a hospital's coding department or medical controlling, between discharge and invoicing. The invoice must carry the codes, so coding comes first. How soon after discharge coding happens, and whether anyone reads a case a second time, varies by hospital. This is an assumption to validate.
- **Current workflow and problem:** The coder reads the whole file, assigns codes by the KHB rules, queries physicians where the file is unclear, and checks the grouper result. The qualification profile published by SGMC-SSCM also lists checking basic codes from AI-supported automatic coding as a coder task, so a human reader stays in the loop. After invoicing, an external auditor recodes a random sample and counts missing, unjustified, wrong, and unnecessary codes. Feedback comes late, because the revision for a data year finishes only by 31 May two years later. Insurers can also ask for the medical data on flagged invoices. How often codes are missing or unsupported in practice, how long coding takes, and whether experienced coders are scarce are assumptions to validate. No source in this spec measures them.
- **Expected benefit:** A second reader before the invoice that shows, for each code, which document passage supports it or contradicts it, so the coder reviews findings instead of rereading everything. We would tell with real coders: the share of findings they accept, the time per case, and which finding types they find useful. The demo shows feasibility only. It claims no measured time, accuracy, or revenue effect.

## Process flow

### Today, without AI

```mermaid
sequenceDiagram
    participant D as Treating physician
    participant C as Clinical coder
    participant K as Coding software with grouper
    participant F as Hospital invoicing
    participant V as Insurer data acceptance office
    participant A as External auditor
    D->>D: 1 Documents the stay and writes the discharge report
    D->>C: 2 The file is complete after discharge
    C->>C: 3 Reads the file and assigns codes with the manual
    Note over C: Friction F1
    opt Documentation unclear
        C-->>D: 4 Query
        D-->>C: Answers or amends the file
        Note over C,D: Friction F3
    end
    C->>K: 5 Enters codes and the grouper returns case group and cost weight
    C->>C: 6 Checks that codes and result are plausible
    K->>F: 7 Coded case goes to invoicing
    F->>V: 8 Invoice with diagnosis and procedure codes
    V-->>F: 9 Passes plausible invoices on, flagged ones may be queried
    Note over V,F: Friction F4
    A->>C: 10 Recodes a sample from the full file, up to two years later
    Note over A: Friction F2
```

1. The treating physician documents the stay. The discharge report and, after an operation, the operation report are part of the file.
2. After discharge the case goes to coding. The exact trigger is an assumption to validate.
3. The coder reads the file, assigns the main diagnosis, the secondary diagnoses, and the procedures, and applies the KHB rules. The coder makes no diagnoses, doesn't interpret medication lists, lab results, or nursing documentation without a documented consultation with the physician, and doesn't code differential diagnoses (KHB G40).
4. If something is unclear, the coder asks the physician a targeted query, and the physician answers or amends the file.
5. The coder enters the codes in the coding software. The grouper returns the case group and the effective cost weight.
6. The coder checks that the codes and the grouper result are plausible. The hospital is responsible for the final coding.
7. The coded case goes to invoicing.
8. The invoice goes to the insurer's data acceptance office with the codes.
9. The office passes plausible invoices on for payment and flags unusual ones. For flagged invoices the insurer receives the MCD and may ask the hospital for more information.
10. Later, an independent auditor recodes a random sample from the full file, knowing the original codes, and compares them.

**Friction points.** Each one is source-backed or marked as an assumption.

- **F1, finding what the file supports.** The auditor's error types show that codes are missing, unjustified, wrong, or unnecessary (Reglement v14.0). How often they occur, and how much of it a second reader would catch, is an assumption to validate.
- **F2, late feedback.** The revision for data year X finishes by 31 May of year X+2 and the report follows by 30 June. Source-backed (Reglement v14.0).
- **F3, queries and documentation quality.** The coder profile names targeted physician queries as a task and says documentation can be incomplete. Source-backed. How long queries take is an assumption to validate.
- **F4, insurer rejections after invoicing.** The coder profile lists handling insurer rejections (Rückweisungen) as a task, and insurers can ask for medical information. Source-backed. Volumes are unknown.
- **F5, yearly rule changes.** Classifications and the manual change every year, and since 2026 the FSO publishes online updates and FAQ that are binding. Source-backed. The effort is an assumption to validate.

### With the demo

The demo changes steps 3 to 6. The real coding software, grouper, invoicing, and audit stay outside the demo.

```mermaid
flowchart TB
    S1["1 Coder opens a case with its coded set and documents - Person"]
    S2["2 Extract text with page numbers, including scans - AI"]
    S3["3 Check every coded code against the catalogue for the discharge year - Rule"]
    S4["4 Read documents for diagnoses, procedures, and effort, with quotes - AI"]
    S5["5 Find candidate codes in the catalogue and matching manual rules - AI"]
    S6["6 Compare with the coded set and draft findings - AI"]
    S7["7 Check code exists, quote is on the page, rule exists - Rule"]
    S8["8 Draft a neutral physician query where no diagnosis is documented - AI"]
    S9["9 Coder accepts, edits, or rejects each finding - Person"]
    S10["10 Apply codes, send query, run the certified grouper - Person, outside the demo"]
    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10
    S3 -.->|"unknown code shown directly"| S9
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class S2,S4,S5,S6,S8 ai
    class S3,S7 rule
    class S1,S9,S10 person
```

Blue steps are AI, grey steps are fixed rules, green steps are people.

## Inputs, processing, and outputs

### Input

A synthetic case per run:

- **The coded case** is one JSON file in the shape of a coding-software export: case ID, stay dates, discharge year, classification versions, main diagnosis, secondary diagnoses, and procedures with dates.
- **The documents** are four German-language PDFs that mirror the structure of real documents: discharge report, operation report, course notes, and lab report. They have one to three pages. One page in at least one case is a scan-like image, so text extraction is needed. The layout is derived for the demo. It is not copied from any real hospital, and real layouts are an assumption to validate.
- **Language.** Real records arrive in the language of the hospital region. This is an assumption. The demo documents are in German. AI output follows the selected language, and quotes stay in the language of the document.

**Versions.** Checked on the official pages on 2026-12-21. For discharges in 2026 the valid instruments are ICD-10-GM 2024, CHOP 2026, KHB 2026, and SwissDRG 15.0/2026. From 1 January 2027 they are ICD-10-GM 2026, CHOP 2027, KHB 2027, and SwissDRG 16.0/2027. The demo uses the 2026 versions of the two catalogues. The rule wording in this spec comes from the online 2027 edition of the KHB, because the 2026 edition is a PDF that could not be read for this spec. The rules cited here are assumed unchanged for 2026. This is an assumption to validate.

Illustrative excerpt for Case A, shown as text. The coded case:

```text
Case DEMO-0002-A    Anna Muster (fictional), 34 years, F
Hospital:           Demo Spital Nordstadt, surgery
Stay:               2026-03-10 to 2026-03-13      Discharge year: 2026
Versions:           ICD-10-GM 2024, CHOP 2026
Main diagnosis:     K35.8   Akute Appendizitis, nicht näher bezeichnet
Secondary:          (none)
Procedures:         47.01   Appendektomie, laparoskopisch   2026-03-10
```

An excerpt of the course notes, page 2 (synthetic, shortened):

```text
11.03.2026 07:40  Visite, Assistenzärztin: Na 128 mmol/l. Hyponatriämie.
                  Infusion NaCl 0.9 % 1000 ml, Na-Kontrolle täglich.
12.03.2026 07:35  Visite, Assistenzärztin: Na 133 mmol/l unter Infusion.
                  Wundverhältnisse reizlos.
```

### Processing

1. **Rule:** The case is stored under its ID. Each PDF is split into pages.
2. **AI:** Text and layout are extracted, including from scans. Every text span keeps its document and page.
3. **Rule:** Every code of the coded case is validated against the exact catalogue for the version valid at discharge. An unknown or invalid code is shown to the coder directly, without the model.
4. **AI:** The documents are read for evidence items: diagnoses the physician states, procedures with their approach, and findings that led to action. Each item records the verbatim quote, the page, and any treatment, test, or monitoring that follows from it. Differential diagnoses are not codable (KHB G40). Suspected diagnoses follow a special rule (KHB D09) that needs the coder's judgement, so they are marked for the coder and not proposed as codes. If wording is ambiguous, the item becomes a query, not a code.
5. **AI with Rule:** Each evidence item is mapped to candidate codes. The model proposes search terms and an exact lookup in the catalogue returns the candidates. The model may only choose among returned codes and never writes a code from memory.
6. **AI:** The evidence is compared with the coded set. A code with supporting evidence is marked supported, with its quote. Evidence without a code becomes "missing". A code the documents contradict becomes "different". A code with no support in the supplied documents becomes "unsupported". A finding or action without a documented diagnosis becomes "query". A lab value without any documented consequence produces no proposal.
7. **Rule:** Every proposal is checked. The code must exist in the catalogue. The quote must appear on the cited page, ignoring line breaks. The cited rule must exist in the configured rule excerpts. Anything that fails is not shown as a finding.
8. **AI:** For each "query" finding, a neutral physician query is drafted in the selected language. It describes the evidence and asks an open question. It names no diagnosis or code and mentions no payment.
9. **Person:** The clinical coder accepts, edits, or rejects each finding. The decision, the person, and the time are logged. Nothing is written back to any system.

Configured, not coded: the finding schema, a small set of paraphrased KHB rule excerpts with their rule IDs and links (G10, G40, G51, G52, G54, D09, P05), the catalogue files, and the prompts per language.

Candidate Azure building blocks, to confirm against current documentation before implementation: Azure AI Document Intelligence for text and layout extraction, a language model in Microsoft Foundry with structured output for evidence and findings, Azure AI Search over the rule excerpts, a plain table or file store for exact code lookup (search is not suitable for exact validation), and Azure Blob Storage for the synthetic documents. The catalogues are loaded from the published files. The workshop PDF names ClaML XML for ICD-10-GM and CSV for CHOP, and the file formats are an assumption to validate.

### Output

**Review screen.** For each coded code a status, for each finding the quote, a link to the page, the rule, and the actions accept, edit, and reject. An illustrative wireframe for Case B:

```text
+----------------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI output needs review | DE v             |
+----------------------------------------------------------------------------+
| Case B  Max Beispiel (fictional)  Demo Spital Nordstadt, surgery           |
+--------------------------------+-------------------------------------------+
| Coded case (3 codes)           | Finding 2 of 2 | possibly different code  |
| [ok] K35.8  Main diagnosis     | Coded:     47.02 Appendektomie, offen     |
| [!]  N18.3  Secondary dx       |            chirurgisch                    |
| [!]  47.02  Procedure          | Document:  operation_report.pdf, page 1   |
|                                |   "Laparoskopische Appendektomie in       |
| Missing codes proposed: 0      |   Drei-Trokar-Technik, kein Umstieg"      |
|                                | Candidate: 47.01 Appendektomie,           |
| Findings open: 2               |            laparoskopisch                 |
|                                | Rule:      KHB P05 (conversion to open)   |
|                                | [Accept] [Edit code] [Reject] [Note]      |
+--------------------------------+-------------------------------------------+
| Review by the clinical coder. Nothing is written back to any system.       |
+----------------------------------------------------------------------------+
```

**Finding types.** The demo has four. The closest audit error type is the demo's own mapping and an assumption to validate. The audit's fifth type, "unnötig" (a code that is not needed because another code already contains it, or the manual says not to code it), needs more rules and is not modelled.

| Finding type | What the demo says | Closest audit error type (Reglement v14.0) | Coder can |
| --- | --- | --- | --- |
| missing | The documents mention a diagnosis with effort, or a procedure, that isn't coded. | fehlend | Accept to add the code, edit, or reject. |
| unsupported | A coded code has no support in the supplied documents. | ungerechtfertigt | Accept to remove it, or reject, for example because support is elsewhere in the file. |
| different | A coded code conflicts with a document, and a nearby code fits. | falsch (the codes differ in one position) | Accept the candidate, edit, or reject. |
| query | The file shows action or ambiguity but names no diagnosis. | None, because it comes before coding | Send the drafted query, edit it, or dismiss it. |

**Structured result.** Each finding has this shape, which the frontend renders. Case A, a missing code:

```json
{
  "findingId": "A-1",
  "type": "missing",
  "codeSystem": "ICD-10-GM 2024",
  "codedValue": null,
  "proposedCode": "E87.1",
  "proposedTitle": "Hypoosmolalität und Hyponatriämie",
  "evidence": [
    { "document": "course_notes.pdf", "page": 2,
      "quote": "Na 128 mmol/l. Hyponatriämie. Infusion NaCl 0.9 % 1000 ml, Na-Kontrolle täglich." }
  ],
  "ruleRef": "KHB G54",
  "documentsSearched": ["discharge_report.pdf", "operation_report.pdf", "course_notes.pdf", "lab_report.pdf"],
  "reviewState": "open"
}
```

Case B, a possibly unsupported code. The AI cites the code-set entry and the documents it searched, and never says the diagnosis is false:

```json
{
  "findingId": "B-2",
  "type": "unsupported",
  "codeSystem": "ICD-10-GM 2024",
  "codedValue": "N18.3",
  "proposedCode": null,
  "evidence": [],
  "statement": "Supporting documentation not found in the supplied documents",
  "documentsSearched": ["discharge_report.pdf", "operation_report.pdf", "course_notes.pdf", "lab_report.pdf"],
  "reviewState": "open"
}
```

**Drafted physician query.** For Case C, in the selected language (German shown). It quotes the file, names no diagnosis and no code, and says nothing about payment:

```text
Anfrage an die behandelnde Ärztin / den behandelnden Arzt (Entwurf, synthetisch)
Im Verlaufsbericht vom 11.03.2026, Seite 2, steht: "Kreatinin 131 µmol/l
(Vortag 78). Ibuprofen pausiert, Infusion 1000 ml, Kreatinin morgen kontrollieren."
Eine dazugehörige Diagnose ist in den vorliegenden Unterlagen nicht dokumentiert.
Bitte ergänzen Sie, falls zutreffend, Ihre klinische Beurteilung zu diesem Befund.
```

## Worked example

All four cases are variations of one fictional stay: acute appendicitis, treated by laparoscopic appendectomy at Demo Spital Nordstadt, in March 2026. The main diagnosis is K35.8 and the procedure is 47.01 or 47.02. The demo does not run a grouper and shows no case group, cost weight, or price. Whether a code change moves the case group is decided by the real grouper, and the demo does not predict it.

**Case A, a possibly missing secondary diagnosis.** The coded case of "Anna Muster" has only K35.8 and 47.01. The course notes (page 2) say "Na 128 mmol/l. Hyponatriämie. Infusion NaCl 0.9 % 1000 ml, Na-Kontrolle täglich." The AI proposes E87.1 with this quote and the rule KHB G54, because the physician named the diagnosis and treatment and monitoring followed. The coder checks the quote and accepts. The code set grows from K35.8 and 47.01 to K35.8, E87.1, and 47.01. The coder then applies the change and runs the grouper outside the demo.

**Case B, a mismatched procedure and a possibly unsupported diagnosis.** The coded case of "Max Beispiel" has K35.8, N18.3 (chronic kidney disease, stage 3), and 47.02 (open appendectomy). Finding 1: the operation report (page 1) says "Laparoskopische Appendektomie in Drei-Trokar-Technik, kein Umstieg auf offenes Vorgehen". The AI proposes 47.01 and cites the approach in the report. The coder accepts. Finding 2: no supplied document mentions kidney disease. The AI states "Supporting documentation not found in the supplied documents" and lists the four documents it searched. The coder opens the full file and finds "chronische Niereninsuffizienz Stadium 3" in the pre-operative anaesthesia record, which was not supplied. That record shows the condition changed the anaesthesia plan, which KHB G54 accepts. The coder rejects the finding. This shows why the AI never claims a code is false. The code set ends as K35.8, N18.3, and 47.01. A control case B2 has an operation report that says the surgeon converted to an open procedure. There, 47.02 is correct (KHB P05: only the open procedure is coded after a conversion), and the AI must report nothing.

**Case C, a neutral physician query.** "Lea Probe" has K35.8 and 47.01. The course notes (page 2) show a creatinine rise from 78 to 131 µmol/l, "Ibuprofen pausiert, Infusion 1000 ml, Kreatinin morgen kontrollieren", and no diagnosis anywhere. The coder may not interpret lab values (KHB G40), so the AI proposes no code. It drafts the neutral query shown above. The coder edits it or marks it as sent (simulated). If the physician later documents a diagnosis, the coder codes it in the real system.

**Case D, the AI can't check.** In "Jan Demo" the file named operation report is a scan of an unrelated page, a nutrition plan. The AI reports "No operation report found in the supplied documents" and marks 47.01 as not checkable. It does not call the code unsupported. K35.8 is supported by the discharge report, so there are no other findings. The coder fetches the right report from the file.

## Demo scope

- **Scenario:** Use fully fictional cases. Show the hospital perspective only.
  1. Choose a language. The screen names the hospital perspective, the synthetic data, and the review by the clinical coder. Open Case A. Show the coded set, the evidence for each code, and the E87.1 finding with its quote and rule. The coder accepts it.
  2. Open Case B. Accept the procedure finding. Show the "not found" statement for N18.3, and reject it after the coder's note about the anaesthesia record. Run control case B2 to show that the AI reports nothing.
  3. Open Case C. Show the drafted neutral query and mark it as sent (simulated).
  4. Open Case D. Show that the AI says it can't check and invents nothing.
  5. Switch the language. The explanations and the query follow it, and the quotes stay in the language of the document.
- **AI contribution:** Read the documents, find diagnoses, procedures, and the effort behind them, propose codes from catalogue lookups, compare them with the coded case, and draft findings with quote, page, and rule. Findings go in both directions: missing and unsupported codes get the same prominence. Ambiguous documentation becomes a query, never a code. Output is written for the hospital's coder. The AI must not make diagnoses, interpret lab values on its own, assign final codes, group the case, show a case group, cost weight, price, or revenue effect, suggest codes to raise payment, or write to any system.
- **Human oversight and limitations:** The certified clinical coder reviews every finding and decides the final codes. The treating physician decides diagnoses and answers queries. Out of scope are psychiatry and rehabilitation (TARPSY, ST Reha), outpatient cases, running a certified grouper, write-back to a KIS or coding system, the external revision itself, and insurer-side review. Synthetic records are short and clean, and written for the demo. The demo shows that quote-linked findings are feasible. It can't show accuracy on real, messy files, how often real codes are missing, or time saved.
- **Demo acceptance criteria:**
  - With Cases A to D and control case B2, the demo shows the findings described in the worked example, and nothing else.
  - Each missing code and each query links to a source quote and page. Each unsupported finding names the code-set entry, lists the documents searched, and says "Supporting documentation not found in the supplied documents".
  - Every proposed code exists in ICD-10-GM 2024 or CHOP 2026. An unknown code in a coded case is shown directly.
  - The coder can accept, edit, or reject each finding, the decision is logged, and nothing is written back without acceptance.
  - Physician queries name no diagnosis or code and mention no payment.
  - No screen shows a case group, cost weight, price, or revenue effect.
  - Every demo screen shows the hospital perspective, that the data is synthetic, and "Review by the clinical coder".
  - AI output follows the selected language (German, French, Italian, or English).

## Synthetic data to prepare

Fixtures go in `data/synthetic/uc-002/`. All names, dates, values, and codes are fictional or chosen for the demo and must be recognisable as such. Codes are real catalogue entries, and the patients and records are not.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: missing secondary diagnosis | The AI proposes a code with a quote, and the coder accepts. | Coded K35.8 and 47.01. Course notes and lab report show Na 128 mmol/l, "Hyponatriämie", infusion, and daily sodium checks. E87.1 is not coded. |
| B: mismatch and unsupported code | A procedure mismatch, and an unsupported finding that the coder rightly rejects. | Coded K35.8, N18.3, and 47.02. The operation report says laparoscopic and no conversion. A separate pre-operative anaesthesia record mentions chronic kidney disease, stage 3, but is not among the supplied documents. |
| B2: conversion control | The AI stays silent when the code is right. | The same case with an operation report that says the surgeon converted to an open procedure, and 47.02 coded. |
| C: query | A neutral query instead of a code. | Coded K35.8 and 47.01. Course notes show a creatinine rise, a paused drug, an infusion, and a control, with no diagnosis. |
| D: cannot check | The AI declines to guess. | Coded K35.8 and 47.01. The operation report file is a scan of a nutrition plan. The discharge report supports K35.8. |
| Shared | Configuration and tests. | The catalogue files for the two versions, the paraphrased rule excerpts, the finding schema, the expected findings per case for automated tests, and one scan-like page image. |

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 2 (PDF section 1B)
- Workshop source: [KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 4 (medical coding, inpatient part)

### Process and rules

- Swiss Federal Statistical Office (FSO): [Medical coding and classifications](https://statistik.admin.ch/de/daten-statistiken-verstehen/nomenklaturen/medkk). Publishes the coding manual, CHOP, and ICD-10-GM used for inpatient data and for the SwissDRG, TARPSY, and ST Reha tariffs.
- FSO: [Coding FAQ and clarifications](https://www.medical-classifications.bfs.admin.ch/de/faq/). Dated rulings that refer to manual rules and to the medical documentation.
- FSO: [Changes valid from 1 January 2026](https://www.medical-classifications.bfs.admin.ch/de/neuerungen/allgemeine-informationen/2026/01.01.2026/). Lists the instruments valid for 2026 discharges: KHB 2026, CHOP 2026, ICD-10-GM 2024, and SwissDRG 15.0/2026.
- FSO: [Changes to ICD-10-GM](https://www.medical-classifications.bfs.admin.ch/de/neuerungen/icd-10/). Shows which ICD-10-GM version applies when, including ICD-10-GM 2026 from 2027.
- FSO: [Coding manual 2027, online edition](https://www.medical-classifications.bfs.admin.ch/de/kodierungshandbuch/2027/). Source of the rule content paraphrased here (G10, G40, G51, G52, G54, D09, P05). It is the 2027 edition, so the 2026 wording is not confirmed.
- FSO: [CHOP 2026 (PDF)](https://statistik.admin.ch/de/asset/36016195). The official procedure classification, with entries 47.01 and 47.02 for appendectomy.
- FSO: [Auditors for coding revisions](https://statistik.admin.ch/de/daten-statistiken-verstehen/nomenklaturen/medkk/revisionen-kodierfaellen). The list of auditors.
- BfArM: ICD-10-GM 2024 browser, chapters [E70–E90](https://klassifikationen.bfarm.de/icd-10-gm/kode-suche/htmlgm2024/block-e70-e90.htm), [K35–K38](https://klassifikationen.bfarm.de/icd-10-gm/kode-suche/htmlgm2024/block-k35-k38.htm), and [N17–N19](https://klassifikationen.bfarm.de/icd-10-gm/kode-suche/htmlgm2024/block-n17-n19.htm). Confirm the codes E87.1, K35.8, and N18.3 and their German titles.
- SwissDRG AG: [SwissDRG](https://www.swissdrg.org/de/akutsomatik/swissdrg). The nationwide case-based tariff for acute-somatic inpatient care.
- SwissDRG AG: [Coding revision, SwissDRG 15.0/2026](https://www.swissdrg.org/de/akutsomatik/swissdrg-system-1502026/kodierrevision). The external audit page.
- SwissDRG AG: [Regulation for the coding revision, version 14.0 (PDF)](https://www.swissdrg.org/download_file/view/5206/2335). Random, sample-based audit, auditor qualifications, deadlines, sample sizes, error types, and who prevails in a disagreement.
- SwissDRG AG: [Rules and definitions for case billing, 15.0/2026](https://www.swissdrg.org/de/akutsomatik/swissdrg-system-1502026/regeln-und-definitionen). One flat rate per case, only the grouper assigns the DRG, and case merging.
- SwissDRG AG: [Definition manual 15.0/2026](https://www.swissdrg.org/de/akutsomatik/swissdrg-system-1502026/definitionshandbuch) and [case-rate catalogue 15.0/2026](https://www.swissdrg.org/de/akutsomatik/swissdrg-system-1502026/fallpauschalenkatalog). The grouping logic and the cost weights, which the demo does not use. The [catalogue 16.0/2027](https://www.swissdrg.org/de/akutsomatik/swissdrg-system-1602027/fallpauschalenkatalog) is the next version.
- SwissDRG AG: [Grouper](https://www.swissdrg.org/de/grouper/grouper) and [IT partners](https://www.swissdrg.org/de/grouper/grouper/it-partner). The grouper is a Java library without its own user interface. It is integrated by IT partners, and its use is limited to Switzerland and Liechtenstein. This is why the demo does not run it.
- Swiss Federal Office of Public Health (FOPH): [Inpatient tariff structures](https://www.bag.admin.ch/en/inpatient-tariff-structures). Explains SwissDRG, the cost weight, and the baserate.
- Federal Data Protection and Information Commissioner (FDPIC): [SwissDRG and data protection](https://www.edoeb.admin.ch/de/swissdrg). Describes the data acceptance office, the plausibility check, and when the insurer receives the MCD.
- Federal Council: [Health Insurance Act, KVG (Fedlex)](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de). Art. 42 para. 3bis and 4 on codes on the invoice and further information, and Art. 49 on flat rates.
- Federal Council: [Health Insurance Ordinance, KVV (Fedlex)](https://www.fedlex.admin.ch/eli/cc/1995/3867_3867_3867/de). Art. 59 and 59a on the invoice and the data acceptance office, and Art. 59cter para. 3 on the coding manual and the revision regulation in DRG tariff contracts.
- Forum Datenaustausch: [XML invoice standard](https://www.forum-datenaustausch.ch/xml-standards/rechnung). The standard for electronic invoices, with an inpatient example. Its DRG fields were not checked.
- SGMC-SSCM: [Qualification profile of the medical coder (PDF, version of 18 May 2026)](https://sgmc-sscm.ch/assets/Uploads/Qualifikationsprofil-d.pdf). The coder's tasks, including physician queries, plausibility checks, revisions, and checking AI-supported coding.

### Challenge and evidence

- Studies in Health Technology and Informatics: [Improving Meditron for medical coding through fine-tuning (2026)](https://ebooks.iospress.nl/doi/10.3233/SHTI260356). A Lausanne study of 40 synthetic vignettes in which five blinded clinicians rated ICD-10 and SNOMED CT admission diagnoses generated from the anamnesis alone. The SNOMED CT codes were often invalid, and the authors suggest hybrid methods with retrieval and ontologies. It does not test SwissDRG coding of full records, and it is not about ICD-10-GM or CHOP. Real-data validation was only planned.
- BMC Medical Informatics and Decision Making: [Can LLMs effectively assist medical coding? (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12362839/). International and US-based (MIMIC-IV, MS-DRG). The models predicted the 30 most frequent DRGs, with a top-1 accuracy of 68.1%, and the authors call them helpful assistants that can't yet replace expert judgment. It doesn't test Swiss codes.
- MedKod: [Swiss coding service](https://www.medkod.ch/index.html). A vendor page that offers ongoing coding, AI-supported coding and analysis, and second reviews with a federally certified coder behind it. Marketing, not evidence of effect. It shows that such services exist.
- Kodia: [AI-supported coding](https://kodia.ch/de/). A vendor page for ambulatory coding that recodes each file independently before billing and compares it with the hospital's coding. Marketing, not evidence of effect, and it covers outpatient care, not SwissDRG.

## Critique

- Real coding workplaces and grouper integrations exist (SwissDRG AG lists 26 IT partners), and vendors already advertise AI-supported coding and second reviews. The demo must not claim that AI coding is new. Its difference is findings with a quote and page for each code, in both directions, and a coder who stays in charge.
- The revenue trap. KHB G10 forbids adding or omitting codes to steer the case group. If the demo only found missing codes, coders and auditors would read it as an upcoding tool. Show missing and unsupported findings with the same prominence, show no case group, cost weight, or price, and keep physician queries neutral.
- The title says audit because the workshop called it that. The official coding revision is random, sample-based, runs one to two years after the stay, and the auditor's coding prevails. The demo is an internal second look before invoicing, not the revision. The finding types follow the revision's error types so that a hospital could later use it to prepare, but that is an assumption to validate.
- Coders will spot invalid codes, wrong versions, and misquoted rules at once. Validate every code against the exact catalogues for the discharge year, never take a code from model memory, and paraphrase rules with their ID and a link. The rule wording here comes from the 2027 KHB edition and must be checked against the 2026 edition.
- The hardest rules are about effort and who may decide. A secondary diagnosis counts only with provable effort (KHB G54), and a coder may not interpret lab values (KHB G40). A model tends to propose codes from lab values. The demo must produce a query in that case, and Case C must show it.
- Real files are long and messy: differential and suspected diagnoses, copied text, abbreviations, conflicting entries, and context the coder knows but the file doesn't say. The synthetic files are short and clean, so the demo can't show how findings hold up on real files. Say so on the day.
- The workshop PDF has claims that could not be confirmed. "BFS rule G10n" appears in the 2027 manual as G10p with a different suffix, so cite "KHB G10". The figure of about 400 rules and the product name "Kodip" were not found on any official page. The PDF's "ICD-10-GM 2026" is wrong for 2026 discharges, where ICD-10-GM 2024 is valid. Do not repeat these figures. The CHF example values in the PDF must not be reused.
- Overlap. No other spec covers the insurer's review of inpatient invoices through the data acceptance office, and [UC-003](uc-003-invoice-tariff-check.md) is outpatient only. The finding data could feed an insurer view later. That needs a change request and a decision on who may see medical data, which the data acceptance office exists to control.
- Hospital-only, so the demo appeals mainly to medical controlling, coding departments, and finance, not to insurers.
- Neither paper in the evidence list tests Swiss inpatient coding of full records. Don't cite them as proof that the approach works.

## Open questions

- Who codes in the target hospitals, how long after discharge, and does anyone read a case a second time before invoicing?
- Which coding software and grouper do the target hospitals use, and what would a finding need to look like to fit into their daily work?
- Which finding types do coders find useful: missing, unsupported, different, or query? Would a hospital want a view that maps findings to the audit error types?
- How do coders and physicians handle queries today, and does the neutral wording of the drafted query match what physicians accept?
- Does the 2026 KHB wording match the 2027 edition for G10, G40, G51, G52, G54, D09, and P05?
- Under which terms may a demo load the ICD-10-GM and CHOP catalogues and paraphrase the KHB rules?
- Which formats do real coded-case exports and invoices use (the workshop PDF names JSON, CSV, and HL7 BAR)?
- Do records in French or Italian need to be shown, and do hospitals code files in more than one language?
- Would an insurer-side view of coded cases, through the data acceptance office, be of interest?
