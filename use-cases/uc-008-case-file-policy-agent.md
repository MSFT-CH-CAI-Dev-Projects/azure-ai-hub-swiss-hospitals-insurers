# UC-008: Long case-file and hospital policy agent

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 8/10. Insurer case managers and medical examiners work through very large files (the Federal Social Insurance Office notes that files in complex social-insurance procedures are often very large), and a cited timeline could reduce reading effort, which needs validation with users. Hospital staff need reliable answers from internal directives, and a second workshop raised this independently, which supports investigating the need.

## At a glance

Insurers and hospitals both work with document collections that are too long to read in full. An insurer's file for a long illness can hold dozens of certificates (example figure), reports and letters, and a hospital has many internal directives (an example size, to validate), many of which apply only to one site or one role. The demo builds a dated timeline of a fictional insurer case with a page citation for every entry, and it answers questions about that file, the insurer's policy terms, or the hospital's directives with citations that open the exact page or section. It also shows the outcomes that matter most: "not found", "two sources conflict", and "you may not read this document, ask the responsible office". A person checks the cited sources and decides, because the AI never decides coverage, never gives clinical advice, and never uses a document the user may not read.

| | |
| --- | --- |
| **Input** | Insurer: a synthetic case file of about 120 pages (scans and e-mails) plus fictional policy terms. Hospital: about 12 fictional directives with document-control metadata (version, status, validity, site, owner) and a fixed permission setting for two users. Plus a question typed in German, French, Italian, or English. |
| **AI step** | Reads the scanned pages with page positions, finds the relevant passages, and drafts a timeline entry, answer, or checklist. Every statement must carry a citation. |
| **Output** | Insurer: a timeline with deep links, a list of contradictions, certificate gaps and open questions, and cited answers. Hospital: a cited answer or checklist with version date and a preview of the source section, or an explicit referral ("not found", "conflict", "ask HR"). |
| **Person decides** | Insurer: the case manager checks the cited pages and decides the next step, the medical examiner answers medical questions, and authorised staff decide coverage. Hospital: the responsible reviewing role accepts, edits, or rejects the checklist, and staff follow the official document. The AI never assesses entitlement, drafts a coverage decision, or recommends a treatment for a patient. |
| **What we build** | An insurer view and a hospital view, in German, French, Italian, or English, on synthetic data: a cited timeline of a fictional case file of about 120 pages that flags a contradiction and a certificate gap, and cited answers about the policy terms and the hospital directives, with "not found", conflict, and restricted-document outcomes, each checked by a person. |

### Auf einen Blick (Deutsch)

Versicherer und Spitäler arbeiten mit Dokumenten, die zu umfangreich sind, um sie vollständig zu lesen. Die Akte eines langen Krankheitsfalls kann viele Arztzeugnisse, Berichte und Briefe enthalten (Beispielwert), und ein Spital hat viele interne Weisungen (Beispielgrösse, noch zu validieren), von denen etliche nur für einen Standort oder eine Rolle gelten. Die Demo erstellt für einen fiktiven Versicherungsfall eine datierte Zeitleiste, in der jeder Eintrag eine Seitenangabe trägt, und beantwortet Fragen zur Akte, zu den Versicherungsbedingungen des Versicherers oder zu den Weisungen des Spitals mit Quellenangaben, die direkt die richtige Seite oder den richtigen Abschnitt öffnen. Sie zeigt auch die wichtigsten Ausgänge: «nicht gefunden», «zwei Quellen widersprechen sich» und «Sie dürfen dieses Dokument nicht lesen, wenden Sie sich an die zuständige Stelle». Eine Person prüft die zitierten Quellen und entscheidet, denn die KI entscheidet nie über die Leistungspflicht, gibt keine klinischen Ratschläge und verwendet kein Dokument, das die Benutzerin oder der Benutzer nicht lesen darf.

| | |
| --- | --- |
| **Eingabe** | Versicherer: eine synthetische Fallakte von rund 120 Seiten (Scans und E-Mails) und fiktive Allgemeine Versicherungsbedingungen (AVB). Spital: rund 12 fiktive Weisungen mit Metadaten aus der Dokumentenlenkung (Version, Status, Gültigkeit, Standort, Verantwortliche) und eine fest hinterlegte Leseberechtigung für zwei Benutzer. Dazu eine Frage auf Deutsch, Französisch, Italienisch oder Englisch. |
| **KI-Schritt** | Liest die gescannten Seiten mit ihren Seitenpositionen, findet die relevanten Textstellen und entwirft einen Zeitleisten-Eintrag, eine Antwort oder eine Checkliste. Jede Aussage muss eine Quellenangabe tragen. |
| **Ergebnis** | Versicherer: eine Zeitleiste mit direkten Links, eine Liste der Widersprüche, der Lücken bei den Arztzeugnissen und der offenen Fragen sowie Antworten mit Quellenangaben. Spital: eine Antwort oder Checkliste mit Versionsdatum und Vorschau auf den zitierten Abschnitt oder ein ausdrücklicher Verweis («nicht gefunden», «Konflikt», «HR fragen»). |
| **Entscheidung durch Menschen** | Versicherer: Die Fallmanagerin oder der Fallmanager prüft die zitierten Seiten und entscheidet über das weitere Vorgehen, die Vertrauensärztin oder der Vertrauensarzt beantwortet medizinische Fragen, und berechtigte Mitarbeitende entscheiden über die Leistungen. Spital: Die zuständige Prüfrolle nimmt die Checkliste an, bearbeitet sie oder lehnt sie ab, und das Personal folgt dem offiziellen Dokument. Die KI beurteilt nie einen Anspruch, entwirft keinen Leistungsentscheid und empfiehlt keine Behandlung für eine Patientin oder einen Patienten. |
| **Was wir bauen** | Eine Versicherer- und eine Spitalansicht auf Deutsch, Französisch, Italienisch oder Englisch mit synthetischen Daten: eine Zeitleiste mit Quellenangaben für eine fiktive Fallakte von rund 120 Seiten, die einen Widerspruch und eine Lücke bei den Arztzeugnissen markiert, sowie Antworten mit Quellenangaben zu den Versicherungsbedingungen und zu den Spitalweisungen, mit den Ausgängen «nicht gefunden», Konflikt und eingeschränktes Dokument, jeweils von einer Person geprüft. |

## Key terms

The terms below are the ones this spec uses, core terms first. For the broader glossary, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md).

| Term | Meaning |
| --- | --- |
| Case file (Akte, Fallakte, Dossier) | Insurer: everything collected about one claim or case, kept in date order. Often scanned paper, PDF, e-mail, and forms mixed together. |
| Directive (Weisung), SOP (Standardarbeitsanweisung) | A binding internal rule of the hospital for how a task is done. An SOP (Standard Operating Procedure) is a step-by-step version, for example for cleaning a device. |
| Retrieval with citation | The AI first retrieves relevant passages from the document set and writes its answer only from them. Each statement points to document, page or section, and version. This pattern is also called retrieval-augmented generation (RAG). |
| Role-based access | Each user may read only certain documents, based on role and site. The agent must see exactly what the user may see. |
| Document-control system (Dokumentenlenkungssystem) | The hospital system that holds the official version of each directive with approval status, validity dates, department, and site. |
| Version, status (freigegeben), validity (Gültig ab) | A directive has numbered versions. Only one approved version (*freigegeben*) is "current"; older ones are "replaced". A draft isn't binding. *Gültig ab* is the date from which a version applies. |
| Site (Standort) | A hospital can have several locations, and a directive can apply to only one of them. |
| Document owner (Dokumentverantwortliche/r) | The named person or office responsible for a directive. Can answer when sources conflict or are missing. |
| Daily sickness allowance (Krankentaggeld, Taggeld, KTG) | Insurance that replaces part of the wage, for example 80 percent, when an employee can't work because of illness. It can be offered under the KVG (social insurance) or under the private-law VVG, and the Federal Council reports that most of it is private-law (see Process and rules). KTG also starts the fictional case number KTG-DEMO-0001. |
| Collective daily-allowance policy (Kollektiv-Taggeld) | A daily-allowance policy that an employer takes out for its employees. The demo's fictional policy is "AVB Kollektiv-Taggeld 2025". |
| General insurance conditions (Allgemeine Versicherungsbedingungen, AVB) | The insurer's standard contract terms: for example waiting period, daily-allowance level, maximum duration, and duties to report. In this spec, they are the insurer's "policy set". |
| Medical certificate (Arztzeugnis, Arbeitsunfähigkeitszeugnis) | A physician's statement of the period and degree of incapacity and whether it is due to illness or accident. For employers, it has no diagnosis. Certificates usually cover no more than about one month and are renewed, which is why long cases collect many of them (FMH guide). |
| Incapacity for work (Arbeitsunfähigkeit) | The person can't do their usual job fully or partly because of health (ATSG Art. 6). Stated as a percentage, for example 50 %. |
| Work capacity (Arbeitsfähigkeit) | The share of the usual work a person can still do. 50 % work capacity means 50 % incapacity, so a report can state either one. |
| Usual job (angestammte Tätigkeit) | The job the person did before the illness. In the example reports, incapacity and work capacity are judged against it. |
| Waiting period (Wartefrist) | The first days of an illness for which a daily-allowance policy doesn't pay. Set in the policy terms. |
| Maximum benefit duration (Leistungsdauer) | How long the daily allowance is paid at most. In the example terms, 730 days minus the waiting period (AVB Art. 11). |
| Insured wage (versicherter Lohn) | The wage on which the daily allowance is based. The example terms pay 80 % of it (AVB Art. 12). |
| Specialist report (Facharztbericht), rehabilitation report (Rehabilitationsbericht) | Longer medical documents from a specialist physician or a rehabilitation clinic. In the demo they run 4 to 10 pages each. |
| Expert opinion (Gutachten) | A medical assessment that the insurer orders from independent experts (ATSG Art. 44). |
| File index (Aktenverzeichnis) | A list of the documents in a file with date, number, and a short description. Federal rules require one for social-insurance files (ATSV Art. 8). |
| Absence notice (Abwesenheitsmeldung) | The employer's message to the insurer that an employee is absent. In the demo, the first document of the case file (an e-mail). |
| Case manager (Fallmanager, Sachbearbeiter) | Insurer employee who follows a long case, requests missing documents, and proposes next steps. Job titles vary by insurer (assumption to validate). |
| Medical examiner (Vertrauensarzt) | Independent physician who advises the insurer on medical questions. By law, the examiner passes on to insurer staff only the information they need (KVG Art. 57). |
| Patient record (Krankengeschichte, Patientendossier) | Hospital: all documents about one patient across stays. The hospital side of this demo does **not** read it (see Open questions). |
| Social insurance (Sozialversicherung) | Insurance set up by federal law with common rules, such as basic health insurance (KVG) and accident insurance (UVG). Files of these insurances follow the ATSG and ATSV. |
| ATSG and ATSV | The General Part of Social Insurance Law (Allgemeiner Teil des Sozialversicherungsrechts, ATSG) and its ordinance (ATSV, SR 830.11). They set common rules for social insurances, including how files are kept. They apply directly to KVG and UVG files, **not** to private-law (VVG) policies such as most daily-allowance insurance or supplementary insurance. |
| Health Insurance Act (Krankenversicherungsgesetz, KVG) | The federal law on compulsory basic health insurance. It also covers voluntary daily-allowance insurance (Art. 67 ff.) and limits what the medical examiner passes on (Art. 57). |
| Accident Insurance Act (Unfallversicherungsgesetz, UVG) | Federal act on compulsory accident insurance for employees. Also a social insurance under the ATSG. |
| Insurance Contract Act (Versicherungsvertragsgesetz, VVG) | Private insurance law. It covers supplementary insurance and most daily-allowance insurance, so the ATSG and ATSV file rules don't bind these policies. |
| Supplementary insurance (Zusatzversicherung) | Voluntary insurance on top of basic insurance, under the VVG. |
| Data Protection Act (Datenschutzgesetz, DSG) | The federal data protection law. Health data is sensitive data under it, and large-scale processing needs an impact assessment (DSG Art. 5 lit. c, Art. 22). |
| Systematic Compilation of Federal Legislation (Systematische Rechtssammlung, SR) | The numbering of Swiss federal law. The number identifies a law, for example SR 830.11 for the ATSV. |
| Article, paragraph, letter (Artikel Art., Absatz para., Buchstabe lit.) | How laws are cited. "Art. 5 lit. c" is article 5, letter c, and "Art. 67 ff." means article 67 and the following articles. |
| HR (human resources) | The hospital department for personnel matters. It owns the HR directives in the demo, some of which are restricted to HR staff. |
| Hygiene training (Hygieneschulung) | A staff training on hygiene rules. It is the subject of the fictional hospital directives HR-A-021 and HR-B-009. |
| Attendance record (Nachweis) | The proof that a person took part in a training. In the example directive, it is entered in the learning portal. |
| Learning portal (Lernportal) | A hospital's online system for trainings. In the example directive, attendance is recorded there. |
| Training lead (Schulungsleitung) | The person who runs a training and confirms date and initials (Kürzel) in the example directive. |
| Staff development (Personalentwicklung) | A hospital unit that typically runs staff training. It is the fictional owner's unit in the example directive. |
| Demo document IDs (HR-A-021, HR-DIR-014, SOP-LAB-008) | Fictional identifiers of the demo's directives. They are made up for the demo and follow no real numbering scheme. |
| Health insurer (Krankenversicherer, Krankenkasse) | The organisation that offers health insurance. *Krankenkasse* is the everyday word. "Demo Krankenkasse AG" is the fictional insurer. |
| Hospital (Spital) | The German word for hospital. "Demo Spital Nordstadt" is the fictional hospital. |
| Public limited company (Aktiengesellschaft, AG) | A common Swiss company form. It appears in the fictional names Demo Krankenkasse AG and Muster Logistik AG. |
| Swiss Medical Association (Verbindung der Schweizer Ärztinnen und Ärzte, FMH) | The professional body of Swiss physicians. Its legal guide, written with the SAMW, explains what certificates contain. |
| Swiss Academy of Medical Sciences (Schweizerische Akademie der Medizinischen Wissenschaften, SAMW) | Co-author of the FMH legal guide on certificates. |
| Swissnoso | Swiss association of infection-prevention professionals. Its handbook is the source for what directive metadata should state. |
| Federal Social Insurance Office (Bundesamt für Sozialversicherungen, BSV) | The federal authority for social insurance. Its 2019 report is the source for very large social-insurance files. |
| Federal Office of Public Health (Bundesamt für Gesundheit, BAG) | The federal authority for health insurance. Source for the quality-contract rules. |
| Federal Data Protection and Information Commissioner (Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter, EDÖB) | The federal data protection supervisor. Its page is the source for the data protection and AI guidance. |
| Federal Council (Bundesrat), Federal Supreme Court (Bundesgericht) | The federal government and the highest Swiss court. Both are named in the sources: the Federal Council in its reports, the court for continuous page numbering of files. |
| Fedlex | The official Swiss platform for federal law. Source for the law texts cited here. |

## Actors and data

### Actors

```mermaid
flowchart LR
    subgraph INS["Insurer case"]
        EMP["Employer"]
        PHY["Physician, clinic"]
        CM["Case manager"]
        ME["Medical examiner"]
    end
    subgraph HOSP["Hospital directives"]
        DO["Document owner, quality management"]
        DCS["Document-control system"]
        NUR["Nurse, physician"]
        HR["HR staff"]
    end
    EMP -->|"notifies absence"| CM
    PHY -->|"certificates, reports"| CM
    CM -->|"medical questions"| ME
    DO -->|"publishes directives"| DCS
    NUR -->|"asks, reads"| DCS
    HR -->|"asks, reads"| DCS
```

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Insured person (Anna Muster, fictional) | Patient / insured | Is ill, gets certificates, receives the daily allowance. Appears only in the documents. | Not shown |
| Employer (Muster Logistik AG, fictional) | Employer | Reports the absence, takes out the collective policy, and answers questions. | Not shown; one e-mail in the file |
| Treating physician, specialist, rehabilitation clinic | Hospital / practice / clinic | Issue certificates and reports over the months. | Not shown; their documents are in the file |
| Case manager | Insurer (Demo Krankenkasse AG) | Reads the file, requests missing documents, decides the next step. | Insurer view, main user |
| Medical examiner | Insurer | Answers medical questions on the file. | Named as reviewer for medical questions; not shown |
| Authorised insurer staff | Insurer | Decide coverage and payment. | Not shown, out of scope |
| Nurse or physician (site A) | Hospital (Demo Spital Nordstadt) | Needs the current procedure for their own site. | Hospital view, first user |
| HR staff (site B) | Hospital | Needs HR directives, including restricted ones. | Hospital view, second user |
| Document owner, quality management | Hospital | Writes, approves, and maintains directives. Gets referrals when sources conflict. | Named in answers; not shown |
| Responsible reviewing role | Hospital | Clinical professional for clinical procedures, HR or the document owner for HR directives. Reviews each answer. | Hospital view, reviewer step |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Medical certificate (Arbeitsunfähigkeitszeugnis) | PDF or scan, 1 page | Physician to insured person, employer, insurer | Physician, person, addressee, start date and end date or next visit, degree of incapacity, illness or accident, signature and date (FMH guide). |
| Specialist report, rehabilitation report | Scan, 4 to 10 pages | Specialist or clinic to insurer | History, findings, assessment, recommended work capacity. Often long, with tables. |
| Letters, e-mails, forms | PDF, TIFF, JPG, DOCX, EML | Insurer, employer, insured person, physicians | Notices, questions, answers, questionnaires. Formats as listed in the workshop PDF. |
| File index (Aktenverzeichnis) | PDF, 1 to 3 pages | Insurer, internal | Date, number, short description per document. |
| Policy terms (AVB) | PDF, about 24 pages | Insurer to employer and insured persons | Waiting period, allowance level, maximum duration, duties. |
| Hospital directives, SOPs, hygiene rules, device manuals | PDF or DOCX, 1 to 20 pages | Document owner to staff | Procedures, checklists, responsibilities, retention periods. |
| Document-control metadata | JSON | Document-control system to the agent | Per version: ID, title, version, status, valid from and to, site, department, owner, who may read it. |
| Patient record | Not in the demo | Hospital, internal | Not used. See Open questions. |
| Demo outputs | JSON and screen | Agent to the user | Timeline entries, flagged contradictions, answers with citations, and an audit entry per answer. |

```mermaid
erDiagram
    CASE_FILE ||--|{ DOCUMENT : contains
    DOCUMENT ||--|{ PAGE : has
    PAGE ||--o{ TIMELINE_EVENT : supports
    DIRECTIVE ||--|{ DIRECTIVE_VERSION : has
    DIRECTIVE_VERSION ||--|{ SECTION : has
    ROLE }o--o{ DOCUMENT : "may read"
    ROLE }o--o{ DIRECTIVE_VERSION : "may read"
    USER }o--|| ROLE : has
    USER ||--o{ ANSWER : asks
    ANSWER ||--|{ CITATION : contains
    CITATION }o--o| PAGE : "points to"
    CITATION }o--o| SECTION : "points to"
    DIRECTIVE_VERSION {
        string status "approved, replaced, draft"
        date validFrom
        string site
        string owner
    }
```

## Workflow and value

### Hospital

- **Audience and setting:** Nurses, physicians, quality managers, and other staff in a hospital who need to find the current version of an internal procedure (SOP), hygiene rule, device manual, or HR directive during their work. New staff who don't yet know where to look.
- **Current workflow and problem:** Large hospitals manage many internal directives and procedures, often per site or department. The workshop PDF speaks of "well over a thousand" directives (an example value, to validate). Staff search by keyword, see several versions, drafts, and documents for other sites, and must check status, validity date, and site by eye. Staff then risk following an outdated version or one meant for another site. Source-backed: the Swissnoso handbook expects each hospital to define internally which guidelines are valid, to avoid duplication and ambiguity, and expects easy access to current guidelines and documents that state author, issuing department, publication date, and validity date. It covers infection prevention only. The search effort and the frequency of wrong-version use are assumptions that need validation with hospital users.
- **Expected benefit:** Answer questions only from approved, current documents that the person may read and that apply to their site or department, with the version date and a link to the cited section. When the agent can't answer, it says so and names who to ask. No measured time saving is claimed. We would tell by a user test in which staff find the right document faster and with fewer wrong-version answers, measured with hospital staff and not assumed here.

### Insurer

- **Audience and setting:** Case managers and medical examiners at an insurer who handle long-running cases, such as daily sickness allowance, accident insurance, or supplementary insurance applications.
- **Current workflow and problem:** Long cases build up many pages of certificates, specialist reports, rehabilitation reports, and correspondence. Staff read the whole file to build a timeline before deciding on next steps. Source-backed: files in complex social-insurance procedures are often very large, contain documents from other insurers, and documents obtained several times create redundancies that a chronological file doesn't reveal (Federal Social Insurance Office, 2019). Certificates are limited to about a month, so a long illness produces many (FMH guide). The reading time is an assumption that needs validation with insurer users. The workshop PDF mentions more than one hour per file for 100 to 300 pages, as an example value.
- **Expected benefit:** Build a chronological timeline of the case with a page citation for every entry, and point out conflicting statements, certificate gaps, and open questions, for staff to check. We would tell by a test in which case managers rebuild a timeline with and without the demo, with errors counted. No time saving is claimed here.

## Process flow

### Today, without AI

**Insurer.** One long case, from the first notice to a review point.

```mermaid
sequenceDiagram
    participant S as Physician, clinic, employer
    participant C as Case manager
    participant F as File and policy terms
    participant M as Medical examiner
    S->>C: 1 Send certificates, reports, letters over months
    C->>F: 2 Register each document and file it in date order
    Note over F: Friction I1, file grows to hundreds of pages
    C->>F: 3 Open the file at a review point
    C->>F: 4 Read page by page to rebuild the timeline
    Note over C,F: Friction I2, reading time
    C->>C: 5 Note contradictions and certificate gaps by hand
    Note over C: Friction I3, easy to miss
    C->>F: 6 Look up waiting period and maximum duration in the policy terms
    C->>M: 7 Send medical questions with page references
    M-->>C: 8 Medical assessment
    C->>C: 9 Decide the next step
```

1. Physicians, clinics, and the employer send documents over months. The insurer registers each and files it in date order. For social-insurance files, the ATSV requires systematic, chronological keeping and a file index (Art. 8). For private-law daily-allowance policies, the practice is internal (assumption to validate).
2. At a review point, for example a new certificate, a query, or the end of a certificate period, the case manager opens the file.
3. **Friction I1 and I2:** The file is very large and can hold repeated documents. Reading it to rebuild what happened takes time. Source-backed for size and redundancy (Federal Social Insurance Office, 2019). The reading time itself is an assumption.
4. **Friction I3:** The case manager notes contradictions, such as two different incapacity percentages for the same period, and gaps without a certificate, by hand. Assumption: this is easy to miss deep in a file.
5. The case manager looks up the waiting period and maximum duration in the separate policy terms. Assumption: a context switch that costs time.
6. The case manager sends medical questions to the medical examiner with page references, receives an assessment, and decides the next step.

**Hospital.** One member of staff with a question.

```mermaid
flowchart TD
    Q["1 Staff member needs a rule while working"]
    S["2 Keyword search in intranet or document-control system"]
    R["3 Many hits: old versions, drafts, other sites - friction H1"]
    C["4 Open candidates, check status, validity and site by eye - friction H2"]
    A["5 Ask a colleague or quality management if unsure - friction H3"]
    D["6 Follow the document found"]
    Q --> S --> R --> C --> D
    C -->|"unclear"| A --> D
    classDef friction fill:#fee2e2,stroke:#b91c1c,color:#0f172a
    class R,C,A friction
```

1. A nurse, physician, or other staff member needs a rule, for example how to record a hygiene training or how to clean a device.
2. They search by keyword in the intranet or document-control system.
3. **Friction H1:** The search returns many hits across versions, drafts, and sites. Assumption: scale per the workshop PDF's example value.
4. **Friction H2:** They open candidates and check status, validity date, and site by eye. The information is normally present, because the Swissnoso handbook expects documents to state author, department, publication date, and validity date, but each hit needs checking. The risk of following an outdated or other-site version is an assumption.
5. **Friction H3:** If unsure, they ask a colleague or quality management. Assumption.

### With the demo

The demo changes the reading, searching, and checking steps. The decisions stay with people.

**Insurer view.**

```mermaid
flowchart TD
    I1["1 Case file and policy terms (AVB), synthetic - input"]
    I2["2 Read text, tables, dates with page positions - AI"]
    I3["3 Split into passages, index with document and page - Rule"]
    I4["4 Extract dated events and statements - AI"]
    I5["5 Flag contradictions, certificate gaps, open questions - AI"]
    I6["6 Check every item has a page and a quote that appears there - Rule"]
    I7["7 Timeline with deep links, conflicts, open questions - output"]
    I8["8 Question about the file or policy terms - Person"]
    I9["9 Find passages, answer with citations or say not found - AI"]
    I10["10 Case manager checks the cited pages - Person"]
    I11["11 Medical questions go to the medical examiner - Person"]
    I12["12 Case manager decides the next step - Person"]
    I1 --> I2 --> I3 --> I4 --> I5 --> I6 --> I7 --> I10
    I3 --> I9
    I8 --> I9 --> I10
    I10 --> I11 --> I12
    I10 --> I12
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class I2,I4,I5,I9 ai
    class I3,I6 rule
    class I8,I10,I11,I12 person
```

**Hospital view.**

```mermaid
flowchart TD
    H1["1 Question from a signed-in user with role and site - Person"]
    H2["2 Keep only documents the user may read: approved, current, own site - Rule"]
    H3["3 Find matching passages in what is left - AI"]
    H4{"4 What did the search find?"}
    H5["5 Write short answer or checklist with version, date, section - AI"]
    H6["6 Check every sentence has a citation and a matching quote, drop the rest - Rule"]
    H7["7 Say: not found in approved documents - Rule"]
    H8["8 Versions conflict or none is current: refer to the document owner - Rule"]
    H9["9 Restricted topic: add referral to the responsible office, no content - Rule"]
    H10["10 Reviewing role accepts, edits, or rejects - Person"]
    H11["11 Audit entry: time, role, versions used, AI output, decision - Rule"]
    H1 --> H2 --> H3 --> H4
    H4 -->|"one current source"| H5 --> H6 --> H9 --> H10
    H4 -->|"nothing"| H7
    H4 -->|"conflict or no current version"| H8
    H7 --> H11
    H8 --> H11
    H10 --> H11
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class H3,H5 ai
    class H2,H6,H7,H8,H9,H11 rule
    class H1,H10 person
```

Blue steps are AI, grey steps are fixed rules, green steps are people. The agent never reads a document the user may not read: step 2 filters before the search, so a restricted document can't reach the model.

## Inputs, processing, and outputs

### Input

**Insurer.** A synthetic case file of about 120 pages in 33 documents (scans as TIFF or JPG, PDFs, DOCX, and e-mails as EML), plus the policy terms. An excerpt of the file index of the main case, in German as in a real Swiss file, with English notes:

```text
AKTENVERZEICHNIS  KTG-DEMO-0001  Anna Muster (synthetisch)
Nr   Datum        Dokument                                          Seiten
001  2026-01-12   Abwesenheitsmeldung Arbeitgeber (E-Mail)               1
002  2026-01-14   Arztzeugnis, 100 % ab 12.01.2026                       1
...
017  2026-05-18   Facharztbericht Orthopädie                             4
018  2026-05-20   Rehabilitationsbericht                                 9
```

Two cited passages the agent finds in documents 017 and 018:

```text
Doc 017, page 3:  "Beurteilung: Die Patientin bleibt bis 30.06.2026 zu 100 %
                   arbeitsunfähig in der angestammten Tätigkeit."
                  (The patient remains 100 % unable to work in her usual job until 2026-06-30.)
Doc 018, page 7:  "Arbeitsfähigkeit in der angestammten Tätigkeit: 50 % ab
                   25.05.2026, stufenweise Steigerung empfohlen."
                  (Work capacity in the usual job: 50 % from 2026-05-25, gradual increase recommended.)
```

An excerpt of the fictional policy terms:

```text
AVB Kollektiv-Taggeld 2025 (Demo Krankenkasse AG, fiktiv)
Art. 9   Wartefrist: Die Wartefrist beträgt 30 Tage ab Beginn der Arbeitsunfähigkeit.
Art. 11  Leistungsdauer: Das Taggeld wird längstens während 730 Tagen abzüglich der
         Wartefrist ausgerichtet.
Art. 12  Höhe: Das Taggeld beträgt 80 % des versicherten Lohnes.
(Waiting period 30 days. Maximum 730 days minus the waiting period. 80 % of insured wage.
 All values fictional.)
```

**Hospital.** About 12 fictional directives and SOPs in German, at least one in French, each with metadata from the (simulated) document-control system. A fictional policy excerpt and its metadata:

```text
HR-A-021  Hygieneschulung: Nachweis (Standort A)       Version 2.1, freigegeben
Gültig ab 2026-03-01 | Verantwortlich: Beat Beispiel (fiktiv), Personalentwicklung
3.2 Nachweis   Die Teilnahme an einer Hygieneschulung wird innert 5 Arbeitstagen im
               Lernportal erfasst. Die Schulungsleitung bestätigt Datum und Kürzel.
               Papierlisten werden nicht mehr verwendet.
3.3 Gültigkeit Die Schulung gilt 24 Monate ab dem Schulungsdatum.
(3.2: record attendance in the learning portal within 5 working days, the trainer confirms
 date and initials, no paper lists. 3.3: valid for 24 months. All values fictional.)
```

```json
{
  "id": "HR-A-021", "title": "Hygieneschulung: Nachweis (Standort A)",
  "version": "2.1", "status": "approved", "validFrom": "2026-03-01", "validTo": null,
  "site": "A", "department": "Human Resources", "owner": "Beat Beispiel",
  "readableBy": ["nurse", "physician", "hr"], "supersedes": "2.0"
}
```

The fixed, fictional permission setting for the two demo users:

```json
{
  "users": [
    { "id": "user-nurse-a", "role": "nurse", "site": "A" },
    { "id": "user-hr-b", "role": "hr", "site": "B" }
  ],
  "restricted": { "HR-DIR-014": ["hr"] }
}
```

The site B directive (HR-B-009) says to record attendance in the HR portal within 10 working days, allows paper lists, and sets validity to 12 months. The HR directive HR-DIR-014 (restricted to HR) says HR also enters each attendance in the personnel file. Both are fictional.

The demo's data is synthetic and cleaner than real files: no crooked scans, handwriting, stamps, or duplicate documents. It can't show how the agent copes with those.

### Processing

1. **Rule.** Load the synthetic documents, the file index and the policy terms (insurer), or the documents with their document-control metadata (hospital). Keep the original pages and sections so a citation can open and highlight them.
2. **AI.** Read each scanned page: text, tables, and dates with page number and position (the position makes the highlight possible). Digital PDFs and e-mails need no reading step.
3. **Rule.** Split the text into passages. Store with each passage its document, page or section, version, status, validity, site, and who may read it.
4. **AI (insurer).** Extract dated events and statements, such as certificate period and degree of incapacity, report conclusions, and letters, each with the page and the quoted text.
5. **Rule (insurer).** Detect certificate gaps by date arithmetic on the extracted periods. Use the file index, when present, to order and label documents, but don't rely on it: the timeline comes from the page content.
6. **AI (insurer).** Compare statements about the same period or topic and flag contradictions, with both sources. Collect open questions, such as a recommendation with no later follow-up.
7. **AI (both).** For a question, retrieve passages **only from documents the user may read**, then write a short answer or checklist from those passages, in the selected language, with a citation for each statement.
8. **Rule (both).** Quality gate: drop every statement without a citation, and check that the quoted text appears on the cited page or section. A failed check is shown as "not verified", never as fact.
9. **Rule (hospital).** Apply the hospital rules from the metadata: only approved, current versions for the user's site. A replaced version is answered from the current version, with a note. Two versions both marked current, or no approved version, produce no answer and a referral to the document owner. A configured referral list names the responsible office for restricted topics, such as HR, and holds no document content.
10. **Person.** The case manager (insurer) checks the cited pages. The responsible reviewing role (hospital) accepts, edits, or rejects the draft checklist before it is marked as reviewed.
11. **Rule.** Write an audit entry: time, user role, document versions used, AI output, and the person's decision. This follows the audit trail the workshop PDF asks for.

**Access rule (requirement).**

- The agent must only retrieve, cite, and summarise what the signed-in user may read. This is a requirement, not a demo detail.
- It is enforced in the search itself, by a filter on the user's role or groups, and again when a citation link opens. An instruction such as "don't reveal HR documents" in the prompt isn't access control.
- The agent runs with the user's identity or group claims. A shared service identity that reads everything and filters afterwards is not acceptable.
- A document the user may not read is not retrieved, quoted, summarised, counted, or named. At most, the user sees the responsible office from the referral list.
- Permissions are stored with each indexed passage and must be refreshed when they change (assumption to validate how real systems do this).
- In the demo, permissions are a fixed fictional setting for two users. Real document management and access-rights systems are out of scope.
- Real-world support for the principle: social insurers must protect files against unauthorised access (ATSV Art. 8a), and the medical examiner of a basic insurer passes on to insurer staff only the information needed for the decision (KVG Art. 57). Assumption to validate: case managers and medical examiners need different visibility of medical content.

**Candidate Azure building blocks** (all to be confirmed against current documentation before implementation):

- Azure AI Document Intelligence, layout model: text, tables, page numbers, and bounding polygons for scanned pages.
- Azure AI Search (Foundry IQ): hybrid keyword and vector search over passages with metadata fields. Document-level access control or security filters can limit results to what a user may read, and agentic retrieval can return an answer with citations. Some features are marked preview in the documentation, so check before relying on them.
- A language model deployed in Microsoft Foundry for extraction and answer drafting. The model is not chosen yet.
- Microsoft Entra ID for sign-in and group claims, and Azure Blob Storage for the synthetic documents and page images.
- The region isn't fixed. Take it from deployment parameters. The workshop PDF also names API Management and customer-managed keys for production, which are out of scope for the demo.

### Output

**Outcomes.** Every question ends in one of these, and the screen says which.

| Outcome | When | What the user sees |
| --- | --- | --- |
| Answered | A readable, approved, current source supports the answer | Short answer or checklist with citations, version date, a preview of the source section, and the reviewing role. |
| Not found | No readable source supports an answer | "Not found in approved documents" (hospital) or "Not found in this file" (insurer). No guess. |
| Conflict or no current version | Two versions are marked current, or none is approved | No answer. Both sources are named and the user is referred to the document owner. |
| Restricted | The topic is covered by a document the user may not read | Any answer from readable documents, plus "ask the responsible office". No content or title of the restricted document. |
| Declined | The question asks for a coverage decision, an entitlement, or a patient-specific recommendation | A statement that the demo doesn't do this, with the relevant passages if any, and the person who decides. |

An insurer's contradiction between two reports is not a refusal. It is shown as a flagged item with both sources.

**Insurer view.** A timeline with deep links, contradictions, gaps, and a question box. An illustrative wireframe:

```text
+--------------------------------------------------------------------------+
| INSURER VIEW | Synthetic data | AI output needs review | Language: DE    |
+--------------------------------------------------------------------------+
| Case KTG-DEMO-0001   Anna Muster   33 documents, 118 pages + AVB         |
| Ask about this file: [ Which waiting period applies?   ] [Ask]           |
+--------------------------------------+-----------------------------------+
| Timeline (22 entries)                | Source: doc 018, page 7           |
| 2026-01-12 Absence notified    [1]   | +-------------------------------+ |
| 2026-01-14 Certificate 100%   [2]    | | ...Arbeitsfähigkeit 50 %      | |
| 2026-03-14 GAP: no certificate       | | ab 25.05.2026...              | |
| 2026-05-18 Specialist 100%    [3]    | +-------------------------------+ |
| 2026-05-20 Rehab 50%  [!]     [4]    | Conflict C-01                     |
| ...                                  | A: doc 017, page 3 (100 %)        |
| Open questions (2)                   | B: doc 018, page 7 (50 %)         |
+--------------------------------------+-----------------------------------+
| Reviewer: case manager   [ ] I checked the cited pages   [Mark as read]  |
+--------------------------------------------------------------------------+
```

Each timeline entry and each contradiction has this structured shape, which the frontend renders:

```json
{
  "id": "C-01", "kind": "conflict", "topic": "Degree of incapacity from 2026-05-25",
  "a": { "document": "017", "page": 3, "quote": "bleibt bis 30.06.2026 zu 100 % arbeitsunfähig" },
  "b": { "document": "018", "page": 7, "quote": "50 % ab 25.05.2026" },
  "reviewState": "open"
}
```

**Hospital view.** A cited answer with a preview of the source and the reviewing role. An illustrative wireframe:

```text
+--------------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI output needs review | Language: DE   |
+--------------------------------------------------------------------------+
| Signed in: nurse, Site A (Demo Spital Nordstadt)                         |
| Question: [ Wie dokumentiere ich eine Hygieneschulung?    ] [Ask]        |
+--------------------------------------+-----------------------------------+
| Answer (draft, for review)           | Source: HR-A-021 v2.1, 3.2        |
| Record the attendance in the         | +-------------------------------+ |
| learning portal within 5 working     | | Die Teilnahme wird innert     | |
| days.  [HR-A-021 v2.1, 3.2]          | | 5 Arbeitstagen im Lernportal  | |
| Training is valid 24 months.         | | erfasst ...                   | |
| [HR-A-021 v2.1, 3.3]                 | +-------------------------------+ |
| Valid from 2026-03-01                | Status: approved, current         |
| Not shown: documents you may not     | Owner: Beat Beispiel (fictional)  |
| read or that apply to other sites.   | Details beyond this: ask HR       |
+--------------------------------------+-----------------------------------+
| Reviewer: HR or document owner      [Accept]  [Edit]  [Reject]           |
+--------------------------------------------------------------------------+
```

The structured answer has this shape:

```json
{
  "outcome": "answered", "language": "en", "user": { "role": "nurse", "site": "A" },
  "answer": [
    { "text": "Record the attendance in the learning portal within 5 working days.",
      "citations": [ { "document": "HR-A-021", "version": "2.1", "validFrom": "2026-03-01",
                       "section": "3.2", "quote": "innert 5 Arbeitstagen im Lernportal erfasst" } ] }
  ],
  "referral": { "reason": "restricted", "office": "Human Resources" },
  "reviewerRole": "HR or document owner", "reviewState": "open"
}
```

Not assessed by the demo: coverage, entitlement, benefit amount, which of two conflicting medical reports is right, and any recommendation for a patient.

## Worked example

All names and values are fictional.

**Case A: long daily-allowance case (insurer).** On 2026-06-10, a case manager at Demo Krankenkasse AG opens KTG-DEMO-0001 for Anna Muster, employed at Muster Logistik AG, which has a collective policy with the AVB above. The file has 33 documents and 118 pages: an employer notice, 5 certificates, 3 specialist reports, 1 rehabilitation report, 1 questionnaire, and 22 letters and e-mails. The demo builds a timeline of 22 entries, each with a document and page. It flags:

- **C-01, contradiction:** doc 017 p. 3 says 100 % incapacity until 2026-06-30, while doc 018 p. 7 says 50 % work capacity from 2026-05-25. Both are cited.
- **G-01, gap:** the certificates cover 2026-01-12 to 2026-03-13 and from 2026-03-27, so no certificate covers 14 to 26 March.
- **O-01, open question:** doc 018 p. 7 recommends a gradual return, but no later document says whether it began.

The case manager opens pages 3 and 7, requests the missing certificate from the treating physician, and sends the medical question to the medical examiner. The AI doesn't say which report is right.

**Case B: questions on the file and the policy terms (insurer).** "Which waiting period applies?" is answered: "30 days", citing AVB Art. 9, and the first certificate starting 2026-01-12 (doc 002 p. 1). The demo doesn't compute a benefit start date. "Did the employer offer an adjusted workplace?" returns "Not found in this file", with the number of documents searched. "Does she still have a claim in August?" is declined as an entitlement decision. The demo shows AVB Art. 11 and the case manager as the person who decides.

**Case C: HR question, two users (hospital).** "How do I record a completed hygiene training?" The nurse at site A gets the site A answer from HR-A-021 v2.1 (5 working days, learning portal, 24 months), with a note that anything beyond recording the attendance is for HR. She never sees HR-B-009 (site B) or HR-DIR-014 (restricted). The HR user at site B gets the site B answer (HR portal, 10 working days, 12 months, paper lists allowed) and the HR directive's rule that HR also enters the attendance in the personnel file. The reviewer is HR or the document owner, who accepts, edits, or rejects the draft.

**Case D: conflicting versions (hospital).** "When is the lab sample courier picked up?" The fixtures hold two versions of SOP-LAB-008, both flagged current, with different times. The demo gives no time. It names both versions and refers to the document owner, Laboratory (fictional).

**Case E: replaced document (hospital).** "How do I clean infusion pump X1 (fictional)?" The agent answers a five-step checklist from SOP-DEV-014 v3.0 and notes that v2.0 was replaced on 2026-09-01. A clinical professional accepts, edits, or rejects the draft. The steps are fictional and not clinical guidance.

## Demo scope

- **Scenario:**
  1. The presenter selects German and the insurer view, and opens Case A. The timeline shows entries that each link to the highlighted page in the original document, a list of conflicting statements (C-01), and open questions, including the certificate gap (G-01). The case manager checks the cited pages.
  2. The presenter asks the questions of Case B: a cited answer from the file and the policy terms, a "not found", and a declined entitlement question.
  3. The presenter switches to the hospital view. The language stays, and the content, data, and reviewer role change. Signed in as a nurse at site A, the presenter asks about a fictional procedure (Case E). The demo answers with a short checklist, the document version and date, and a preview of the cited section. When asked about a document that has been replaced, it answers from the current version and says so.
  4. The presenter asks Case D. When no approved current version exists, or two versions conflict, the demo does not answer and refers to the fictional document owner. When asked about something not covered, such as visitor parking fees, it says it can't answer.
  5. The responsible clinical professional opens the cited procedure and accepts, edits, or rejects the draft checklist.
  6. The presenter asks the HR question of Case C, once as a nurse at site A and once as a new HR staff member at site B. The fixtures include an HR directive that only the HR user may read and two site-specific directives that differ. The nurse gets no answer from the restricted directive and is referred to HR. Each user gets only the guidance for their own site.
- **AI contribution:**
  - Read synthetic scanned documents, including tables and dates, with page coordinates.
  - Insurer: extract dated events into a timeline and flag contradictions between documents, with a citation for each. Answer questions about the file and the policy terms with citations.
  - Hospital: answer questions only from documents marked approved and current, that the fictional user may read, and that apply to their site or department, citing version, date, and section. Give no patient-specific recommendations.
  - Every statement links to a source. If no source supports it, the system doesn't make it.
  - The AI must not decide coverage or entitlement, choose which of two conflicting reports is right, give clinical advice, fill gaps by guessing, or use a document the user may not read.
- **Human oversight and limitations:**
  - Insurer: the case manager or medical examiner checks the cited pages and makes every decision. The demo does not draft a coverage or benefit decision.
  - Hospital: the answer helps staff find the official document, which remains authoritative. Staff follow the cited document, not the summary. The responsible reviewing role must accept, edit, or reject the draft checklist before it is marked as reviewed: a clinical professional for clinical procedures, HR or the named document owner for HR directives.
  - Each perspective uses its own synthetic documents. The demo does not transmit documents between the hospital and the insurer.
  - All procedures and manuals in the demo are fictional and are not clinical guidance.
  - Out of scope: real document management systems, real case files, and real access-rights management. Read permissions in the demo are a fixed, fictional configuration for two users. Hospital patient records, formal case-file indexing by the insurer, and production security are also out of scope.
- **Demo acceptance criteria:**
  - Every timeline entry and every answer sentence links to a page or section in the source. Clicking it opens the highlighted source.
  - The timeline shows at least one flagged contradiction between two synthetic reports, with both sources cited, and the certificate gap as an open item.
  - An insurer question about the file or the policy terms is answered with citations. A question with no supporting passage gets "Not found in this file". A question that asks for a coverage decision is declined.
  - The hospital answer cites only approved, current documents and shows the version date. A question about a replaced document is answered from the current version, with a note.
  - A question about a document with no approved current version, or with conflicting versions, gets no answer and a referral to the fictional document owner.
  - The hospital view shows the responsible reviewing role for each answer (clinical professional for clinical procedures, HR or the document owner for HR directives), and a checklist is marked as reviewed only after that role accepts or edits it.
  - A question with no supporting source gets a clear "not found in approved documents" answer instead of a guess.
  - The user without access gets no answer from the restricted HR directive and is referred to the responsible office. Each user gets only the directive for their own site. A document a user may not read, or one for another site, is never cited or summarized.
  - Each answer and timeline writes an audit entry (time, user role, document versions used, AI output, reviewer decision) that the presenter can show.
  - Switching perspectives keeps the language and changes the content, data, and reviewer role.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - AI output follows the selected language (German, French, Italian, or English). Quotes from sources stay in the source language.

## Synthetic data to prepare

Synthetic data is cleaner and shorter than real files, so it can't show how the agent copes with poor scans, handwriting, or contradictory metadata in real systems.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: Long insurer case | Timeline, contradiction, gap, open question. | KTG-DEMO-0001: 33 documents and 118 pages (scans, PDFs, DOCX, EML), a file index, 5 certificates with a gap, specialist reports 017 (100 %) and 018 (50 %), and a recommended return that is never followed up. |
| B: Policy terms and questions | Cited answers, "not found", and declined questions. | AVB Kollektiv-Taggeld 2025, about 24 pages, with Art. 9, 11, and 12. Questions on waiting period, adjusted workplace, and entitlement. |
| C: HR question, two users | Role-based access and site scope. | HR-A-021 v2.1 (site A), HR-B-009 v1.4 (site B), HR-DIR-014 v3.0 (HR only), and a fixed permission setting for a nurse at site A and an HR user at site B. |
| D: Conflicting or missing versions | Referral to the document owner. | SOP-LAB-008 v1.0 and v2.0 both flagged current with different pick-up times. SOP-ADM-005 with only a draft version. |
| E: Replaced document | Answer from the current version, with a note and a checklist. | SOP-DEV-014 v2.0 (replaced 2026-09-01) and v3.0 (approved), fictional infusion pump X1. |
| F: Not covered | Explicit "not found in approved documents". | A question about visitor parking fees that no document covers. |
| G: Languages | Language handling. | Most documents in German, at least one in French. The same questions in German, French, Italian, and English. |

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 8 (PDF section 6)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 5 (knowledge agent for internal policies)
- Azure building blocks to confirm: [Document Intelligence layout model](https://learn.microsoft.com/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0) returns pages, paragraphs, and bounding polygons. [Document-level access control in Foundry IQ (Azure AI Search)](https://learn.microsoft.com/azure/search/search-document-level-access-overview) restricts search results to what a user may read, and part of it is in preview. [Security filters for trimming results](https://learn.microsoft.com/azure/search/search-security-trimming-for-azure-search) is the simpler string-filter approach. [Agentic retrieval](https://learn.microsoft.com/azure/search/agentic-retrieval-overview) can return answers with citations.

### Process and rules

- Fedlex: [ATSV, Ordinance on the General Part of Social Insurance Law (SR 830.11)](https://www.fedlex.admin.ch/eli/cc/2002/569/de). Art. 8 requires systematic, chronological file keeping with a file index that clearly references each document's content. Art. 8a requires protection against unauthorised access, unlogged changes, and loss. Read in the version of 1 January 2024. Applies to social insurance, not to private-law policies.
- Fedlex: [ATSG, General Part of Social Insurance Law (SR 830.1)](https://www.fedlex.admin.ch/eli/cc/2002/510/de). Art. 6 defines incapacity for work, Art. 33 confidentiality, Art. 44 expert opinions, Art. 46 file keeping, and Art. 47 file access. Read in the version of 1 January 2024.
- Federal Social Insurance Office: [Explanatory report on the ATSV amendment (2019, PDF)](https://www.bsv.admin.ch/dam/de/sd-web/Bttb0IirSOGU/EB_Aenderung_ATSV_Observationen.pdf). Explains record keeping (ATSG Art. 46) and file access (Art. 47), and notes that complex social-insurance files are often very large, may contain documents from other insurers, and that repeated documents create redundancies. The Federal Supreme Court requires continuous page numbering and generally a file index.
- Fedlex: [KVG, Health Insurance Act (SR 832.10)](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de). Art. 57 para. 7 limits what the medical examiner passes on to insurer staff. Art. 67 ff. cover the voluntary daily-allowance insurance under the KVG.
- Federal Council: [Feasibility study on a cantonal cost-equalisation fund (2026, PDF)](https://www.bag.admin.ch/dam/de/sd-web/OseWxCPCANUa/Umsetzung%20der%20sozialen%20Krankenversicherung%20durch%20eine%20kantonale%20Kostenausgleichskasse%20Machbarkeitspr%C3%BCfung.pdf). Describes how medical examiners check the conditions for insurers' benefit obligations under KVG Art. 57 and pass on only the information needed.
- Federal Council: [Report on the postulate 24.3465, options for daily sickness allowance insurance (2026, PDF)](https://www.bag.admin.ch/dam/de/sd-web/o28MVudm68Ve/Bericht%20des%20Bundesrates%20in%20Erf%C3%BCllung%20des%20Postulates%2024.3465.pdf). Explains that daily allowance is offered under the KVG or under the private-law VVG, typical durations of 720 or 730 days minus the waiting period, and that case management is a tool. A 2009 evaluation by the Federal Office of Public Health puts about 90 % of premium volume under the VVG. This is why the demo uses a fictional private-law policy and treats ATSV file rules as a reference, not a binding rule.
- FMH and SAMW: [Legal guide 7.6, certificates and reports to employers and daily-allowance insurers (PDF)](https://leitfaden.fmh.ch/rechtlicher-leitfaden/7-berufsgeheimnis-datenschutz/76-aerztliche-zeugnisse-berich.pdf?c=75332). Lists what an incapacity certificate contains, that certificates are normally limited to about one month, and that diagnoses aren't given to employers.
- Swissnoso: [Handbook on self-evaluation of structural minimum requirements for healthcare-associated infections (2026, PDF)](https://swissnoso.ch/files/swissnoso/Dokumente/5_Forschung_und_Entwicklung/10._Mindestanforderungen/260929_Swiss-MR-tool_handbook_DE_fin_clean.pdf). Expects each hospital to define which guidelines are valid, to give staff easy access to current ones, and to state author, department, publication date, and validity date on each. Covers infection prevention only, not directives in general.
- Swiss Federal Office of Public Health: [Quality contracts in health insurance](https://www.bag.admin.ch/de/krankenversicherung-qualitaetsvertraege). KVG Art. 58a requires binding quality measures. It doesn't prescribe how SOPs are versioned.
- Fedlex: [DSG, Federal Act on Data Protection (SR 235.1)](https://www.fedlex.admin.ch/eli/cc/2022/491/de). Art. 5 lit. c treats health data as sensitive, Art. 7 requires data protection by design and default, and Art. 22 requires an impact assessment for large-scale processing of sensitive data. Read in the version of 7 July 2025.
- Federal Data Protection and Information Commissioner: [AI and data protection](https://www.edoeb.admin.ch/en/ai-and-data-protection). Covers transparency and the right to have certain automated individual decisions reviewed by a person.

### Challenge and evidence

- npj Digital Medicine: [Clinical safety and hallucination rates of LLMs for medical text summarisation (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12075489/). An international study of notes generated from consultation transcripts found a 1.47 % hallucination rate and a 3.45 % omission rate. That's why every summary statement links to its source document. Not measured on long files or on Swiss insurer documents.
- npj Digital Medicine: [Retrieval-augmented LLMs for evidence-based neurology (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11880332/). International. Retrieval improved accuracy, but document-based retrieval still produced fabricated sources in 14 % of GPT-4o answers, and errors included outdated guidelines and incomplete retrieval. That's why the agent checks versions, answers only from approved documents, and refuses otherwise. Older models, and neurology guidelines rather than hospital directives.
- Liu et al., TACL 2023: [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172). Models use information at the start or end of a long input better than in the middle. That's why the demo retrieves passages instead of giving a model a whole 100-page file. Tested on 2023 models, so newer long-context models may do better.
- Microsoft Learn: [Data, privacy, and security for Microsoft 365 Copilot](https://learn.microsoft.com/copilot/plan/microsoft-365-copilot-privacy). Shows the existing-product baseline: Copilot only surfaces organisational data a user has at least view permission for. Its security guidance also notes that overshared content affects results.
- AWS: [What is Amazon Q Business?](https://docs.aws.amazon.com/amazonq/latest/qbusiness-ug/what-is.html). Describes permissions-aware answers with citations from enterprise data. AWS says it no longer accepts new customers and points to Amazon Quick.

## Critique

- **The case file timeline is the strong part**, if the citations hold. Every entry must link to the highlighted source page, and contradictions must cite both sources. A synthetic file is cleaner than a real one, so a good result on it proves little about real scans. Treat the demo as showing the pattern, not the accuracy.
- **Generic enterprise "chat with your documents" products already exist.** Microsoft 365 Copilot and Amazon Q Business answer from company documents with citations and respect user permissions, and Azure offers the same building blocks. Chat itself is no differentiator, and a second workshop asking for it doesn't prove the need. The Swiss-specific angle is narrower and must be argued, not assumed:
  - Four working languages in one setting: German, French, Italian, and English, with documents and questions mixed.
  - Insurer files shaped by Swiss rules: chronological order, a file index and page numbering for social-insurance files, so the structure is a ready target for deep links.
  - Need-to-know rules: protection against unauthorised access (ATSV Art. 8a), limits on what a medical examiner passes on (KVG Art. 57), and the data protection act. Permission handling matters more here than in a typical company.
  - A document-control culture with version, approval, and validity metadata (as in the Swissnoso handbook), so "current, replaced, or conflicting" can come from metadata instead of the model's guess.
  - Referral to a named document owner instead of a guess, which fits the rule that AI is decision support.
  These are design choices that a generic product could be configured to match. They are not a technology advantage. Lead the demo with versions, conflicts, permissions, and site handling, not with the chat.
- **A citation is not proof.** A link can point to a page that doesn't support the sentence, and studies show fabricated or faulty citations. The quote check in the processing steps and the reviewer's look at the highlighted source are the safeguards. A "not found" answer is also not proof of absence: a poorly scanned page may be missed.
- **Access control is only as good as its permission data.** The demo uses a fixed setting for two users. In a real hospital or insurer, permissions are often broad or unclear, and an agent on top of them exposes that. Overshared content is a known problem for existing products as well.
- **The law doesn't apply evenly.** The ATSG and ATSV file rules cover social insurance, but most daily sickness allowance is private-law (VVG). Don't present the file rules as binding for every insurer file.
- **Evidence for the need is thin on the hospital side.** The search effort and the "well over a thousand directives" figure are workshop example values. The two workshops raised the idea independently, which supports investigating it, nothing more.
- **Overlap.** The case file timeline overlaps with the evidence assembly in UC-001 and the insurer extraction in UC-007. Reuse components and avoid showing the same capability three times.
- **Hallucinations and omissions remain.** Published studies show that AI summaries still contain them. Keep the rule that the agent makes no statement without a source, and enforce it with a check instead of a prompt.
- **A real deployment needs more than the demo shows.** It needs a data-protection impact assessment for large-scale processing of health data and a decision on where the data is processed, which the demo doesn't address.

## Open questions

- Which insurer branches come first: daily sickness allowance under the VVG, under the KVG, accident insurance (UVG), or supplementary insurance? The file rules and the people who may see the data differ.
- How long are real files, how many are scanned versus digital, and does a file index exist in practice? The workshop figures (100 to 300 pages, more than one hour) are example values.
- Do insurers also want questions answered from internal handbooks and processing rules, beyond the policy terms (AVB)? The workshop PDF doesn't name them.
- Do case managers and medical examiners see different parts of a file, and where do real permissions come from?
- For the hospital: which document types, how reliable are the status, validity, and site fields in real document-control systems, and what do real conflicts look like?
- What may the agent say about a document the user can't read: nothing, or only the responsible office? The demo assumes only the responsible office, from a separate list.
- Do hospitals want summaries of long patient records as well? The workshop idea names policies only.
- In which languages do real documents come, and should quoted passages be translated for the reader?
- Does the audit trail need to be shown in the demo, and how long would a real one be kept?
