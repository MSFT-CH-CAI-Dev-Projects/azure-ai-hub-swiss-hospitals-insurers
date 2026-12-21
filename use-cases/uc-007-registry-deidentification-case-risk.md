# UC-007: Registry extraction, de-identification, and case risk flags

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 5/10. Cancer registry reporting is a legal duty and a real hospital task, but the staff effort is not measured, and the insurer case flags are the weaker and more sensitive half.

## At a glance

Swiss hospitals must report cancer diagnoses to a cantonal cancer registry and take part in national quality registries. Staff are assumed to read the clinical reports (pathology, operation, discharge) and retype the values into registry forms, and before data goes to research, identifying details must also be removed, which is demanding. The hospital half of the demo works on fictional reports: it replaces identifiers, pre-fills a fictional registry record with a source quote for every value, and leaves gaps empty. The insurer half is separate: case managers who help people on long sick leave back to work may notice long cases late (an assumption to validate), so the demo gives them an administrative flag with the rule that triggered it. A person confirms every registry value and decides on every flag, and the demo never scores a person.

| | |
| --- | --- |
| **Input** | Hospital: two or three synthetic German clinical reports for one fictional patient (for example a pathology report with names, a social insurance number, and dates). Insurer: four synthetic medical certificates and, for one case, a follow-up report. |
| **AI step** | Hospital: finds identifiers, then extracts registry values from the de-identified text, each with a quote. Insurer: extracts incapacity percentage and period from each certificate and drafts a plain-language explanation of the fired rules. |
| **Output** | Hospital: a redaction view, a mapping table, and a pre-filled fictional registry record with open gaps. Insurer: a case timeline with a "review suggested" flag and its reasons, or "no indicator applied". |
| **Person decides** | Hospital: a tumour documentation specialist or registry data manager confirms every value and every redaction. Insurer: the case manager decides whether to act. The AI never decides that a case is reportable, never claims data is anonymous, never scores or predicts a person, and never changes a benefit. |
| **What we build** | A two-sided demo on fictional data: a hospital view with a redaction view, a mapping table and a pre-filled "Demo-Register" record with source quotes (Cases A to D), and an insurer view with a case timeline and a "review suggested" flag with the rules that fired (Cases E to G). |

### Auf einen Blick (Deutsch)

Schweizer Spitäler müssen Krebsdiagnosen dem kantonalen Krebsregister melden und beteiligen sich an nationalen Qualitätsregistern. Es wird angenommen, dass Mitarbeitende dafür die klinischen Berichte (Pathologie, Operation, Austritt) lesen und die Werte von Hand in Registerformulare übertragen. Für die Forschung müssen zudem identifizierende Angaben entfernt werden, was anspruchsvoll ist. Der Spitalteil der Demo arbeitet mit fiktiven Berichten: Er ersetzt Identifikatoren, füllt einen fiktiven Registereintrag mit einem Quellenzitat pro Wert vor und lässt Lücken leer. Der Versichererteil ist davon getrennt: Case Manager, die Menschen nach langer Krankheit bei der Rückkehr an den Arbeitsplatz unterstützen, bemerken lange Fälle womöglich spät (eine Annahme, die noch zu prüfen ist), daher erhalten sie in der Demo einen administrativen Prüfhinweis samt auslösender Regel. Eine Person bestätigt jeden Registerwert und entscheidet über jeden Prüfhinweis, und die Demo bewertet nie eine Person.

| | |
| --- | --- |
| **Eingabe** | Spital: zwei oder drei synthetische deutschsprachige Berichte zu einer fiktiven Patientin (zum Beispiel ein Pathologiebefund mit Namen, AHV-Nummer und Daten). Versicherer: vier synthetische Arbeitsunfähigkeitszeugnisse und für einen Fall ein Folgebericht. |
| **KI-Schritt** | Spital: findet Identifikatoren und extrahiert danach aus dem de-identifizierten Text Registerwerte, jeweils mit Zitat. Versicherer: liest aus jedem Zeugnis den Grad und die Dauer der Arbeitsunfähigkeit aus und formuliert eine verständliche Erklärung der ausgelösten Regeln. |
| **Ergebnis** | Spital: eine Schwärzungsansicht, eine Zuordnungstabelle und ein vorausgefüllter fiktiver Registereintrag mit offenen Lücken. Versicherer: eine Fallzeitachse mit Prüfhinweis und Begründung oder «kein Indikator angewendet». |
| **Entscheidung durch Menschen** | Spital: Eine Fachperson für Tumordokumentation oder eine Registerdatenmanagerin bestätigt jeden Wert und jede Schwärzung. Versicherer: Die Case Managerin entscheidet, ob sie handelt. Die KI entscheidet nie, ob ein Fall meldepflichtig ist, behauptet nie, Daten seien anonym, bewertet oder prognostiziert nie eine Person und ändert nie eine Leistung. |
| **Was wir bauen** | Eine zweiteilige Demo mit fiktiven Daten: eine Spitalansicht mit Schwärzungsansicht, Zuordnungstabelle und vorausgefülltem «Demo-Register»-Eintrag mit Quellenzitaten (Fälle A bis D) sowie eine Versichereransicht mit Fallzeitachse und Prüfhinweis samt ausgelösten Regeln (Fälle E bis G). |

## Key terms

For hub-wide terms such as KVG, OKP, FOPH, and the roles of hospitals and insurers, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md).

| Term | Meaning |
| --- | --- |
| Registry (Register) | A structured collection of data on one disease or procedure, kept for statistics, quality, or research. Swiss examples: the cancer registries, and the implant register SIRIS. |
| Cancer Registration Act (Krebsregistrierungsgesetz, KRG) and Ordinance (Krebsregistrierungsverordnung, KRV) | The federal law and ordinance, in force since 2020, that oblige physicians and hospitals to report cancer cases to a registry. |
| Cantonal cancer registry (kantonales Krebsregister) | The registry that receives the reports from hospitals and physicians. It checks, codes, and stores them. There are 13, plus a Childhood Cancer Registry. |
| National agency for cancer registration (Nationale Krebsregistrierungsstelle, NKRS) | Receives the coded data from the cantonal registries, without name, address, or AHV number. It does not receive reports from hospitals. |
| Reporter (meldepflichtige Person oder Institution) | The physician, hospital, or institution that must report a cancer diagnosis. In this spec: the hospital's documentation staff on behalf of the treating physician. |
| Tumour documentation specialist, registry data manager (Fachperson für Tumordokumentation, Registerdatenmanager/in) | Hospital staff who read the reports, fill in the registry report or form, and answer registry queries. The job title and who does it differs by hospital, which is an assumption to validate. In the demo this person confirms every value and every redaction. |
| Basic data and additional data (Basis- und Zusatzdaten) | The KRV lists what is reported: tumour type and characteristics, spread, stage, prognostic factors, examination method, date the patient was informed, metastases, and initial treatment. For breast, bowel, and prostate cancer, predispositions and pre-existing or concomitant diseases are added. |
| Demo-Register | The fictional registry of the demo, shown as a form with a source quote and a review status per field (a Registereintrag, a registry record). Its fields are modelled on the data groups of KRV Art. 1 to 3. It is not an official registry specification. |
| Annual hospital list | Each year by 31 May, a hospital sends the cantonal registry the inpatients of the past year with a cancer diagnosis, so the registry can find unreported cases (KRG Art. 11, KRV Art. 11). Not part of the demo. |
| Pathology report (Pathologiebefund) | The pathologist's description of tissue removed in surgery: tumour type, size, grade, margins, lymph nodes, and lab markers. Written by a pathology institute (Institut für Pathologie). The main source for cancer registry values. |
| Tumour board report (Tumorboardbericht) | The record of a meeting of specialists that agrees the staging and treatment plan. In the demo it also holds the metastasis status and the date the patient was informed. |
| Operation report (Operationsbericht), discharge report (Austrittsbericht) | The surgeon's account of an operation, and the hospital's summary at the end of a stay. In the demo they are sources for the initial treatment and its date (operation report) and, where documented, the date the patient was informed (discharge report). |
| Breast carcinoma (Mammakarzinom), NST | Breast cancer. NST means "no special type", the common invasive form without a more specific subtype. The Case A report adds a breast-conserving operation (brusterhaltende Operation) and a sentinel lymph node biopsy. |
| Sentinel lymph node (Sentinel-Lymphknoten) | The first lymph node or nodes that drain a tumour. They are removed and checked for tumour cells. The suffix "(sn)" in "pN0(sn)" marks a node status based on them. |
| ICD-O (International Classification of Diseases for Oncology) | A code for where a tumour is (topography, for example C50.4 for the upper outer breast quadrant) and what kind it is (morphology, for example 8500/3, where /3 means malignant). That Swiss registries code with ICD-O is an assumption to validate. |
| ICD-10 (International Statistical Classification of Diseases and Related Health Problems, 10th revision) | The general diagnosis code. The KRV annex lists the reportable diagnoses by ICD-10 code. |
| TNM (pT, pN, cM) | A staging system: tumour size (T), lymph node involvement (N), distant metastasis (M). A "p" means from pathology after surgery, a "c" means from clinical examination or imaging (cT, cN, cM). In Case A: pT1c is a tumour of more than 10 up to 20 mm, pN0(sn) means no tumour cells in the sentinel nodes, and cM0 means no distant metastases. |
| Grade (Grad) | How abnormal the tumour cells look, from 1 to 3. |
| ER, PR, HER2, IHC, Ki-67 | Pathology findings in breast cancer, recorded as prognostic factors. ER and PR are the oestrogen and progesterone receptors (hormone receptors). HER2 is human epidermal growth factor receptor 2. IHC (immunohistochemistry) is the staining test behind such results, for example "IHC 1+". Ki-67 is a marker of how many cells are dividing. |
| Pathology report wording (Klinische Angaben, Diagnose, Bemerkung) | Clinical information, diagnosis, and remark (a free-text note). Other phrases in the excerpt: Tumorgrösse (tumour size), Ränder tumorfrei (margins free of tumour), oberer äusserer Quadrant links (upper outer quadrant, left), Zustand nach (status after), Chirurgie (surgery department), Fachärztin für Pathologie (specialist physician in pathology, female), Mutter von Frau Muster (mother of Ms Muster, a family-history remark in Case C). |
| Report layout labels (Patientin, Adresse, geb., Zuweiser, Eingang, Befund vom, Gez., Dr. med.) | Female patient, address, born (geboren), referring physician (the physician who sent the sample), date received, date of the findings, signed (gezeichnet), and the title of a physician (Doktor der Medizin). |
| Quality registry (ANQ, SIRIS, Swissnoso) | The ANQ (Nationaler Verein für Qualitätsentwicklung in Spitälern und Kliniken, the national association for quality development in hospitals and clinics) coordinates national quality measurements. SIRIS is the Swiss implant register (hip, knee, and since 2025 shoulder) and needs patient consent. Swissnoso runs infection surveillance, among others for postoperative wound infections on behalf of the ANQ. These are mostly structured data entry. |
| FHIR, HL7 Switzerland, CH CRL | FHIR (Fast Healthcare Interoperability Resources) is a standard for exchanging health data. HL7 Switzerland is the Swiss body that publishes national profiles of it. "CH CRL" is the short name of its implementation guide for cancer registry reports, a draft (version 0.9.0) developed with the NKRS and the FOPH. It specifies the FHIR-based exchange format for cancer reports. |
| FIGO, Breslow, Gleason | Other staging and grading scales named in the CH CRL guide: FIGO (International Federation of Gynecology and Obstetrics) for gynaecological cancers, Breslow thickness for melanoma, and the Gleason score for prostate cancer. The demo does not use them. |
| De-identification (De-Identifizierung) | The umbrella term for removing or replacing information that identifies a person. Swiss law does not use it. It speaks of anonymised and coded data. |
| Direct identifier | A value that identifies a person alone: name, address, AHV number, medical record number, phone number, email address. |
| AHV number (AHV-Nummer, Versichertennummer) | The 13-digit Swiss social insurance number, starting with 756. AHV stands for Alters- und Hinterlassenenversicherung (old-age and survivors' insurance). The number is a direct identifier and part of a cancer report. |
| Quasi-identifier | A value that is not unique alone but can identify a person in combination, for example an occupation plus a small village, or a precise date. |
| Municipal clerk (Gemeindeschreiber/in), inhabitants (Einwohner) | The Case A example of a quasi-identifier: "Gemeindeschreiberin in Bergdorf (320 Einwohner)" is a municipal clerk, a senior administrative post, in a village of 320 inhabitants. Job and village together could point to one person. |
| Pseudonymisation (Pseudonymisierung; in Swiss research law: verschlüsselt, coded) | Identifiers are replaced by codes, and a separate key can reverse it. The data is still personal data for whoever holds the key. |
| Anonymisation (Anonymisierung; anonymisiert) | The link to the person is permanently impossible, or restoring it would take disproportionate effort. Anonymised data is outside the Human Research Act. Whether it is outside the data protection act too depends on whether anyone could realistically re-identify it. |
| Placeholder, surrogate | The value that replaces an identifier in the text, for example a numbered tag such as PATIENT_1, or a realistic fake value. |
| Date shift | All dates of one patient are moved by the same random offset, so that intervals stay intact but real dates are hidden. The SPHN guidance default is up to 90 days either way. |
| Mapping table (Zuordnungstabelle) | The list that links each placeholder to its original value and stores the date offset. It is the "key" and must be kept apart from the de-identified data. |
| Hospital zone | In the demo, the part that stands for the hospital's own secured environment. Identified text and the mapping table exist only there. |
| Redaction view (Schwärzungsansicht) | The hospital screen that shows each replaced or masked passage with its type. Staff keep a passage masked, generalise it, or restore it. |
| Leak check | A demo rule that searches the de-identified text for any original value from the mapping table and for AHV-like and phone-like patterns. |
| PII (personally identifiable information), HIPAA | PII detection is the Azure AI Language feature that finds personal data in text. HIPAA is the US Health Insurance Portability and Accountability Act, the US privacy rule for which Azure's de-identification service was built. It is not Swiss law. |
| F1 score | A measure from 0 to 1 that balances finding the real identifiers against flagging wrong ones. A German study reached a macro F1 of 0.95, so some identifiers are still missed. |
| Large language model (LLM) | A model trained on large amounts of text. The spec writes "language model" for the AI step. |
| Daily sickness allowance (Krankentaggeld, KTG) | Insurance that pays part of the salary during sick leave, usually as a collective policy taken out by the employer. It is mostly private insurance under the VVG, and a small share is social insurance under the KVG. |
| Insurance Contract Act (Versicherungsvertragsgesetz, VVG) | The federal law for private insurance contracts, which also covers supplementary health insurance. |
| Health Insurance Act (Krankenversicherungsgesetz, KVG), compulsory health insurance (obligatorische Krankenpflegeversicherung, OKP) | The federal law for basic health insurance, and the compulsory insurance it governs. Both are explained in the primer. |
| Work incapacity (Arbeitsunfähigkeit) | The full or partial inability to do reasonable work in the usual job because of a health impairment (Art. 6 of the Federal Act on the General Part of Social Insurance Law, Allgemeiner Teil des Sozialversicherungsrechts, ATSG). A doctor certifies it for a period and a percentage. |
| Medical certificate (Arbeitsunfähigkeitszeugnis, Taggeldkarte) | The doctor's form with the incapacity percentage and period. A new certificate extends or changes the period. |
| Certificate field labels (Versicherte Person, Arbeitgeber, Versicherer, Krankheit, Unfall, Konsultation, Arzt) | Insured person, employer, insurer, illness, accident, consultation (visit), and doctor. The form also asks for the next consultation (Nächste Konsultation am) and whether an early detection report is recommended or done (Meldung Früherfassung IV: empfohlen, erfolgt am). These fields are assumed from one old example template. |
| Doctor's report (Arztbericht) | A free-text or form report from the doctor to the insurer on request, with diagnosis, course, and work-related assessment. What insurers request and when is an assumption to validate. |
| Case management | A voluntary support service of an insurer for people with long absence: coordinating doctors, employer, and other insurers to plan return to work. |
| Case flag, indicator (Prüfhinweis) | A demo notice that a case may merit an earlier look, built from transparent administrative rules such as "certificate extended three times in a row". It is not a score, a prediction, or a decision. |
| Case timeline (Fallzeitachse) | The insurer screen that lists a case's certificates and reports in time order, with the source of each. |
| Rules R1 and R2 | The two fictional demo rules. R1 fires when a certificate has been extended three or more times in a row. R2 fires when no follow-up medical report (Folgebericht) is on file 60 days after the incapacity started. Missing or unreadable data makes a rule "not assessable", never an indicator. |
| Disability insurance (Invalidenversicherung, IV), IV office (IV-Stelle) | The federal social insurance for people whose ability to work is lastingly impaired by health, governed by the Disability Insurance Act (Invalidenversicherungsgesetz, IVG). The IV office, a cantonal authority, receives early detection reports and assesses early intervention. |
| Early detection (Früherfassung) | The disability insurance can intervene early to prevent invalidity (IVG Art. 3a to 3c). Insurers may report a person to the IV office, after informing that person. A report is not a benefit application. |
| Suva (Schweizerische Unfallversicherungsanstalt) | A Swiss accident insurer. The spec cites its description of case management as one insurer's view. |
| Hospital (Spital), AG (Aktiengesellschaft) | Spital is the usual German word for hospital, as in "Demo Spital Nordstadt". AG means public limited company, as in the fictional "Demo Logistik AG" and "Demo Krankenkasse AG". |
| Revised Federal Act on Data Protection (revidiertes Datenschutzgesetz, nDSG, revFADP) | The Swiss data protection law. Health data is "sensitive personal data". |
| Profiling (nDSG Art. 5 lit. f) | Automated processing of personal data to evaluate personal aspects, including health. Whether rule-based flags count as profiling is a question for an insurer's data protection officer. |
| Human Research Act (Humanforschungsgesetz, HFG) and Ordinance (Humanforschungsverordnung, HFV) | The federal law and ordinance for research on human diseases and on health data. They set the rules for coded and anonymised data and for ethics committee approval. |
| Professional secrecy (Berufsgeheimnis, Art. 321 of the Swiss Criminal Code, Strafgesetzbuch, StGB) | The criminal-law duty of physicians, nurses, and their assistants not to disclose patient information. Federal and cantonal reporting duties are reserved, and research disclosure needs an approval (Art. 321bis). |
| Data protection officer (Datenschutzberater/in), ethics committee (Ethikkommission) | The data protection officer advises an organisation on privacy. The ethics committee approves research projects with people or health data. Neither is shown in the demo. |
| SPHN | The Swiss Personalized Health Network. A research infrastructure with de-identification guidance. It is not a reporting duty for hospitals. |
| Federal Office of Public Health (Bundesamt für Gesundheit, BAG; FOPH) | The federal health authority. With the NKRS it publishes the data format for cancer registry reports. |
| Federal Data Protection and Information Commissioner (Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter, EDÖB) | Supervises federal data protection rules. The spec cites its pages on research. |
| Federal Social Insurance Office (Bundesamt für Sozialversicherungen, BSV) | The federal office responsible for social insurances such as AHV and IV. The spec cites its background document on the observation of insured persons. |
| Federal Council (Bundesrat), postulate (Postulat) | The Swiss federal government. A postulate is a parliamentary request that asks it to examine a topic and report. The spec cites its report on daily sickness allowance insurance (postulate 24.3465). |
| Fedlex, legal citation (SR, Art., para., lit.) | Fedlex is the official platform for Swiss federal law. SR is the Systematische Rechtssammlung (classified compilation of federal law) number. Art. means article, para. means paragraph (Absatz), and lit. means letter (littera), so "KRV Art. 1 para. 1 lit. d" is article 1, paragraph 1, letter d. |

## Actors and data

### Actors

Hospital side, for cancer reporting and research use:

```mermaid
flowchart LR
    subgraph HOSP["Hospital"]
        PA["Pathologist"]
        PH["Treating physician"]
        DS["Documentation staff"]
    end
    PT["Patient"]
    CR["Cantonal cancer registry"]
    NK["National agency NKRS"]
    RS["Researchers"]
    PA -->|"pathology report"| PH
    PH -->|"informs, patient may object"| PT
    PH --- DS
    DS -->|"identified report within 4 weeks"| CR
    CR -->|"coded data without name, address, AHV number"| NK
    DS -.->|"de-identified data, only after approval"| RS
```

Insurer side, for daily sickness allowance:

```mermaid
flowchart LR
    IP["Insured person"]
    DR["Treating doctor"]
    ER["Employer"]
    subgraph INS["Insurer"]
        CM["Case manager"]
    end
    IV["IV office"]
    DR -->|"certificate"| IP
    IP -->|"hands in"| ER
    ER -->|"absence report and certificate"| CM
    DR -->|"reports on request"| CM
    CM -->|"contacts, coordinates"| IP
    CM -.->|"early detection report, after informing the insured person"| IV
```

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Patient | Person with a cancer diagnosis | Is informed orally and in writing about the registration and may object at any time (KRV Art. 13). | Appears only as fictional data. |
| Treating physician | Hospital | Opens the diagnosis, informs the patient, documents that the patient was informed (KRV Art. 13), and is a reporter under the KRG. Who signs off the report in practice is an assumption to validate. | Not shown. The reports carry the physician's fictional name. |
| Pathologist | Hospital institute or external laboratory | Writes the pathology report. Laboratories are among the parties that report. | Author of the synthetic report. |
| Tumour documentation staff, study nurse, registry data manager | Hospital | Read the reports, fill the registry report or form, answer registry queries, and prepare data for research. The job title and who does it differs by hospital. This is an assumption to validate. | Hospital view: reviews the redaction, confirms or corrects each value. |
| Cantonal cancer registry | Registry, cantonal | Receives identified reports, queries implausible or incomplete data (KRG Art. 9), codes the data, assigns a case number, and keeps identity data apart from the rest (KRG Art. 10). | Not shown. |
| National agency NKRS | Registry, national | Receives the coded data without name, address, and AHV number, and only month and year of birth and death (KRG Art. 12). | Not shown. |
| Quality registries (ANQ, SIRIS) | Associations and universities | Hospitals enter data on measured quality or implants, partly with patient consent. | Not shown. The fictional Demo-Register stands in. |
| Researcher | Hospital or university | May receive coded or anonymised data after the required approvals. | Not shown. The demo stops at the de-identified text. |
| Ethics committee, data protection officer | Authority, hospital | Approve research use, and advise on privacy. | Not shown. They are why the demo avoids any claim of legal compliance. |
| Insured person | Employee on sick leave | Receives medical certificates, is supported by the case manager, and must be informed before a report to the IV office. | Appears only as fictional data. |
| Treating doctor | Practice or hospital | Issues the certificates and may report on request. | Author of the synthetic certificates. |
| Employer | Company | Usually holds a collective daily allowance policy and reports absences. How certificates reach the insurer differs by insurer and policy. This is an assumption to validate. | Not shown. |
| Case manager | Insurer | Reads certificates, selects cases that need attention, contacts the insured person, doctor, and employer, and arranges measures. | Insurer view: reviews flags, decides. |
| IV office | Authority | Receives early detection reports and assesses early intervention (IVG Art. 3a to 3c). | Not shown. |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Pathology report | Free text in a PDF or the hospital system. Layout varies by institute (assumption). | Pathologist, to the treating physician and the hospital record | Tumour type, grade, size, margins, lymph nodes, receptor markers, and often a stated TNM. |
| Operation, discharge, and tumour board reports | Free text | Physicians, to the hospital record | Treatment, staging, comorbidities, and where documented the date the patient was informed (assumption). |
| Cancer report to the cantonal registry | Electronic or paper (KRV Art. 8). Either documents (for example a pathology report) with minimal identification data, or structured data in the FOPH exchange format, which is based on FHIR. | Hospital, to the cantonal registry | Name, AHV number, address, date of birth, sex, diagnostic data, and initial treatment (KRG Art. 3), plus the KRV data fields. Due within 4 weeks (KRV Art. 6). |
| Annual hospital list | Data delivery | Hospital, to the cantonal registry, by 31 May | All inpatients of the past year with a cancer diagnosis, with name, address, AHV number, and ICD diagnoses, so the registry can detect unreported cases (KRG Art. 11, KRV Art. 11). Not part of the demo. |
| Registry record | Registry database | Cantonal registry, to the NKRS without identity data | Coded values and a case number. The NKRS gets the AHV number only through a pseudonymisation service (KRG Art. 12). |
| Quality registry entry | Web form or structured upload | Hospital, to ANQ or SIRIS | Mostly structured values entered by staff. Often a patient consent is required (SIRIS). Free text matters less here (assumption). |
| De-identified report and mapping table | Text, and a table of placeholders | Created by the demo, stays in the hospital zone | The report with identifiers replaced, and the key to reverse it. |
| Demo-Register record | JSON, shown as a form | Created by the demo | Fictional registry fields modelled on the KRV data, each with a source quote and a review status. |
| Medical certificate | PDF, scan, or paper. The form fields are assumed from one 2012 example template: insured person, accident or illness, employer, incapacity percentage with from and to dates, consultation dates, and a recommended early detection report. | Doctor, to the insured person, employer, and insurer | Percentage and period of incapacity. Insurers use their own forms (assumption to validate). |
| Doctor's report (Arztbericht) | Free text or form | Doctor, to the insurer, on request | Diagnosis, course, and work-related assessment. What insurers request and when is an assumption to validate. |
| Case file | Records in the insurer's claims system | Insurer, internal | Certificates, reports, notes, and contacts, in time order. UC-008 treats long case files. |
| Early detection report | Written form, a certificate may be attached | Insurer or other party, to the IV office | The report of a person at risk of long incapacity. The reporter must inform the insured person in advance (IVG Art. 3b para. 3). Not part of the demo. |
| Case flag record | JSON | Created by the demo | Extracted facts, the fired rules, source quotes, the review status, and no score. |

Hospital objects of the demo:

```mermaid
erDiagram
    PATIENT ||--o{ REPORT : "has"
    REPORT ||--o| DEIDENTIFIED_REPORT : "becomes"
    DEIDENTIFIED_REPORT ||--|{ MAPPING_ENTRY : "is reversible through"
    DEIDENTIFIED_REPORT ||--o{ REGISTRY_FIELD : "is source of"
    REGISTRY_RECORD ||--|{ REGISTRY_FIELD : "contains"
    REGISTRY_FIELD ||--o| CONFIRMATION : "ends in"
```

Insurer objects of the demo:

```mermaid
erDiagram
    CASE ||--|{ CERTIFICATE : "has"
    CASE ||--o{ FOLLOW_UP_REPORT : "may have"
    CERTIFICATE ||--o{ EXTRACTED_VALUE : "is source of"
    RULE ||--o{ INDICATOR : "produces"
    EXTRACTED_VALUE ||--o{ INDICATOR : "supports"
    CASE ||--o| FLAG : "may get"
    FLAG ||--|{ INDICATOR : "lists"
    FLAG ||--o| REVIEW : "ends in"
```

`DEIDENTIFIED_REPORT`, `MAPPING_ENTRY`, `REGISTRY_FIELD`, `EXTRACTED_VALUE`, `INDICATOR`, `FLAG`, and `REVIEW` exist only in the demo. A registry field is a value with its source quote and a status: found, not found, conflict, or confirmed. An indicator is the result of one configured rule on extracted values.

## Workflow and value

### Hospital

- **Audience and setting:** Tumour documentation staff, study nurses, and registry data managers in a hospital that diagnoses or treats cancer, takes part in quality registries, or prepares data for research. The work starts after the clinical reports exist, usually after discharge.
- **Current workflow and problem:** Source-backed: a legal duty to report cancer to the cantonal registry within four weeks, with documents or structured data accepted, and registry queries on implausible or incomplete data (KRG, KRV, NKRS). Hospitals also send an annual list of inpatients with a cancer diagnosis. Assumption to validate: staff read free-text reports and retype the values, the time per case is unknown, and removing identifiers for research is mostly manual. A correct de-identification is demanding even for experts. The SPHN guidance says that swapping names for codes is not enough and that each project needs a re-identification risk assessment.
- **Expected benefit:** Pre-fill registry values with a source quote for every value, show gaps instead of guesses, and show what de-identification does and what it leaves open. Success would be fewer values staff must find by hand and fewer open queries, measured with real users. No time, cost, or accuracy gain is claimed.

### Insurer

- **Audience and setting:** Case managers at an insurer that pays daily sickness allowance or accident insurance benefits, where early support for return to work matters. In 2024, about 96% of the daily allowance premium volume was private insurance under the VVG and about 4% social insurance under the KVG (Federal Council report 2026).
- **Current workflow and problem:** Source-backed: Suva describes case management as a voluntary, individual service for severe cases that starts early, and states that the chance of returning to work is halved after six months of incapacity. That is Suva's own statement, not independent evidence. Assumption to validate: case managers read each new certificate and keep the extension history by hand, and long cases are sometimes noticed late. The workshop source claims the latter without data.
- **Expected benefit:** When a new certificate arrives, the case manager sees the extracted facts and which administrative indicators apply, each with a source, and can decide earlier whether to make contact. We would judge a flag by whether the case manager finds it useful and can explain it. No outcome improvement is claimed, because a 2022 review found no conclusive evidence on which return-to-work interventions work best.

## Process flow

### Today, without AI

Hospital, for a cancer report and for research use:

```mermaid
sequenceDiagram
    participant PA as Pathologist
    participant PH as Treating physician
    participant PT as Patient
    participant DS as Documentation staff
    participant CR as Cantonal cancer registry
    participant NK as NKRS
    PA->>PH: 1 Writes the pathology report
    PH->>PT: 2 Informs orally about the registration and the right to object
    PH->>DS: 3 Reports are in the hospital record
    DS->>DS: 4 Reads the reports and types values into a form or system
    Note over DS: Friction F1 and F2
    DS->>CR: 5 Sends the identified report within 4 weeks
    CR-->>DS: 6 Queries implausible or incomplete data
    Note over DS,CR: Friction F3
    CR->>CR: 7 Codes the data and assigns a case number
    CR->>NK: 8 Forwards the data without name, address, and AHV number
    opt Research use
        DS->>DS: 9 Removes identifiers by hand
        Note over DS: Friction F4
    end
```

1. The pathologist examines the removed tissue and writes the pathology report.
2. The physician who opens the diagnosis informs the patient orally about the report to the registry and the right to object, hands over the written patient information, and documents that this happened (KRV Art. 13).
3. The reports (pathology, operation, discharge, and possibly a tumour board report) are filed in the hospital record.
4. Documentation staff read the reports and enter the values into a registry form or system. Alternatively they attach the documents to the report, because the registry accepts documents.
5. The hospital sends the report with identification data to the cantonal registry within four weeks. It is electronic or on paper, and encrypted when electronic.
6. The registry queries implausible or incomplete data (KRG Art. 9). Staff look up the answer and reply.
7. The registry codes the data, assigns a case number, and keeps identity data apart from the rest (KRG Art. 10).
8. The registry forwards the coded data to the national agency without name, address, and AHV number (KRG Art. 12). The agency never receives reports from hospitals.
9. If the data is wanted for research, identifiers are removed, usually by hand (assumption), and use needs the approvals under the Human Research Act (HFG).

**Friction points.** Each one is source-backed or marked as an assumption.

- **F1, reading free text.** Reports are unstructured, and the registry accepts them as documents. That staff retype values is an assumption to validate. Layouts differ by institute, also an assumption.
- **F2, effort per case.** Not measured anywhere in the sources. Assumption to validate with documentation staff.
- **F3, registry queries.** The law provides for queries on implausible or incomplete data. How often they happen and how long they take is an assumption to validate.
- **F4, de-identification for research.** Source-backed that it is demanding: the SPHN guidance requires a case-by-case risk assessment, and the Human Research Act requires that the method and the remaining risk are documented. That staff do it by hand is an assumption.

Insurer, for a daily allowance case:

```mermaid
sequenceDiagram
    participant DR as Treating doctor
    participant IP as Insured person
    participant ER as Employer
    participant CM as Case manager
    participant IV as IV office
    DR->>IP: 1 Issues a certificate with incapacity percentage and period
    IP->>ER: 2 Hands in the certificate
    ER->>CM: 3 Reports the absence and sends the certificate
    CM->>CM: 4 Reads the certificate and records the period
    Note over CM: Friction F5
    DR->>CM: 5 New certificates extend the period
    CM->>CM: 6 Decides which long cases need attention
    Note over CM: Friction F6
    CM->>IP: 7 Contacts the person and coordinates doctor and employer
    opt After informing the insured person
        CM->>IV: 8 Sends an early detection report
    end
```

1. The doctor certifies the work incapacity with a percentage and a period. Partial incapacity and extensions are common.
2. The insured person hands the certificate to the employer. Whether certificates go to the insurer through the employer or directly differs by insurer and policy. This is an assumption to validate.
3. The employer reports the absence to the insurer under the collective policy and the certificate reaches the case manager.
4. The case manager reads the certificate and records the period and percentage in the case system.
5. Further certificates extend the incapacity. A report from the doctor may be requested. When and how often is an assumption to validate.
6. The case manager decides which long cases deserve attention. How this selection works today is an assumption to validate.
7. The case manager contacts the insured person and coordinates the doctor, employer, and other insurers. The Suva service description matches this, and the participation is voluntary.
8. The case manager may report the person to the IV office for early detection, after informing the person (IVG Art. 3b para. 3).

- **F5, reading and recording certificates.** Certificates differ in layout, and are often scans. That this is manual is an assumption to validate.
- **F6, noticing long cases.** The workshop source says complex cases are noticed late. Suva says that early support matters. Neither shows how often it happens at the insurers in the demo's audience. Assumption to validate.
- **F7, how flags are perceived.** Insurer monitoring of people on sick leave is politically sensitive in Switzerland. After the European Court of Human Rights found in 2016 that accident insurers lacked a legal basis for covert observation, Parliament passed a law in 2018 that voters confirmed. Observation is a different thing from a flag on certificate data, but the audience may link them. Source-backed context, not about flags.

### With the demo

The demo changes the reading and recording steps only. Reporting to a real registry, research export, and contact with the insured person stay outside the demo.

Hospital view:

```mermaid
flowchart TB
    H1["1 Staff open a synthetic report in the hospital zone - Person"]
    H2["2 Find identifiers and indirect clues - AI"]
    H3["3 Replace by placeholders, shift dates, write the mapping - Rule"]
    H4["4 Staff check the redaction view - Person"]
    H5["5 Leak check on the de-identified text - Rule"]
    H6["6 Extract values with source quotes - AI"]
    H7["7 Look up codes, restore true dates, check required fields - Rule"]
    H8["8 Data manager confirms, corrects, or clears each value - Person"]
    H9["9 Record ready for the fictional registry - Person, outside the demo"]
    H1 --> H2 --> H3 --> H4 --> H5 --> H6 --> H7 --> H8 --> H9
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class H2,H6 ai
    class H3,H5,H7 rule
    class H1,H4,H8,H9 person
```

Insurer view:

```mermaid
flowchart TB
    I1["1 A synthetic certificate arrives in the case file - Rule"]
    I2["2 Extract percentage, period, and dates with source quotes - AI"]
    I3["3 Count extensions and check the follow-up report interval - Rule"]
    I4["4 List fired indicators, or no indicator applied, or not assessable - Rule"]
    I5["5 Explain the indicators in plain language - AI"]
    I6["6 Case manager reviews, dismisses, or acts - Person"]
    I7["7 Contact, measures, IV early detection report - Person, outside the demo"]
    I1 --> I2 --> I3 --> I4 --> I5 --> I6 --> I7
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class I2,I5 ai
    class I1,I3,I4 rule
    class I6,I7 person
```

Blue steps are AI, grey steps are fixed rules, green steps are people.

Two design choices need to be said plainly. First, a real report to the cantonal registry is identified by law (KRG Art. 3: name, AHV number, address, date of birth), and the registry separates identity data internally. De-identification is therefore **not** a step of the legal cancer report. The demo de-identifies before the AI extracts because it keeps names and numbers away from the model, and because the same step is the basis for research use. It is a design choice for data minimisation, not a legal requirement. Second, the date shift protects against re-identification but a registry needs the true dates, so a rule reverses the shift with the stored offset inside the hospital zone. The identity part of a real report would come from the patient master record by a rule, never through the AI.

## Inputs, processing, and outputs

### Input

**Hospital.** Per case, two or three synthetic text or PDF reports for one fictional patient, about one page each, in German. At least one case is also provided in French, and one page of Case D is a scan so that text extraction is needed. Real reports arrive in the hospital's language, which in Switzerland can be German, French, or Italian. Italian fixtures are an assumption to validate. The demo's UI and AI explanations follow the selected language, while the reports keep their own language.

Excerpt of the Case A pathology report (fictional, structured like a real report, not copied from one):

```text
Demo Spital Nordstadt, Institut für Pathologie
Pathologiebefund P-2026-04711
Patientin:   Anna Muster, geb. 12.04.1961, AHV 756.0000.0000.00 (invalid placeholder)
Adresse:     Beispielweg 12, 8000 Beispielstadt
Zuweiser:    Dr. med. Beat Beispiel, Chirurgie
Eingang:     02.11.2026        Befund vom: 06.11.2026

Klinische Angaben: Mammakarzinom links, Zustand nach brusterhaltender
Operation und Sentinel-Lymphknoten-Biopsie.
Diagnose:    Invasives Mammakarzinom vom Typ NST (no special type), Grad 2,
             oberer äusserer Quadrant links. Tumorgrösse 14 mm.
             Sentinel-Lymphknoten: 0 von 2 mit Tumorzellen. Ränder tumorfrei.
             ER positiv (90 %), PR positiv (60 %), HER2 negativ (IHC 1+),
             Ki-67 15 %. pT1c pN0(sn).
Bemerkung:   Die Patientin ist Gemeindeschreiberin in Bergdorf (320 Einwohner).
Gez. Dr. med. Clara Beispiel, Fachärztin für Pathologie
```

In English: a breast carcinoma of 14 mm, grade 2, no tumour cells in the two sentinel lymph nodes, hormone receptors positive, HER2 negative, staged pT1c pN0(sn). The remark names the patient's job and a very small village. The AHV number is fictional and uses an obviously artificial digit sequence.

The tumour board report of Case A (not shown in full) states that the staging found no distant metastases (cM0), that the operation took place on 02.11.2026, that the patient was informed about the diagnosis and the registration on 09.11.2026, a pre-existing hypertension, and a mother with breast cancer.

**Insurer.** Per case, one to four synthetic certificates (PDF, one page each, one scan-like), in German. Illustrative excerpt of the fourth certificate in Case E, as text (fields assumed from an example template, not a real form):

```text
Arbeitsunfähigkeitszeugnis (fiktiv, vereinfacht)
Versicherte Person:    Marco Beispiel, geb. 03.02.1984
Arbeitgeber:           Demo Logistik AG        Versicherer: Demo Krankenkasse AG
Krankheit [x]          Unfall [ ]
Arbeitsunfähigkeit:    100 %  vom 21.09.2026 bis 25.10.2026
Konsultation vom:      21.09.2026     Nächste Konsultation am: 23.10.2026
Meldung Früherfassung IV:  empfohlen [ ]   erfolgt am: ________
Arzt:                  Dr. med. Eva Beispiel, Demo Praxis Nordstadt
```

### Processing

**Hospital.**

1. **Person:** Staff pick a synthetic case in the hospital zone. The demo stores each report as text with line numbers and a case ID.
2. **AI:** A model finds direct identifiers (names, AHV number, address, report number, institution, dates) and candidate quasi-identifiers (an occupation combined with a small place) in the selected report language.
3. **Rule:** Each found value is replaced by a typed placeholder, and the same value always gets the same placeholder. All dates are shifted by one offset for the case (−37 days in the demo, the SPHN guidance default is a random value up to 90 days). The mapping table is written to a separate store. Suspected quasi-identifiers are masked by default.
4. **Person:** Staff review the redaction view. For each masked passage they keep it masked, generalise it (for example "municipal employee"), or restore it if it is not identifying. Decisions are logged.
5. **Rule:** The leak check searches the de-identified text for every original value in the mapping table and for AHV-like and phone-like patterns. A hit blocks the case until a person resolves it. The check catches exact and pattern matches only, not paraphrases.
6. **AI:** From the de-identified text, a model fills the fields of the fictional Demo-Register, each with a quote and a line. If the text doesn't state a value, the field is `null` with the reason "not found". The model may not infer a value from other values (for example cM from pN).
7. **Rule:** A configured lookup table maps the stated topography and morphology to ICD-O codes. A consistency rule checks the stated pT against the stated tumour size (14 mm falls into pT1c, more than 10 up to 20 mm). The shifted dates are converted back with the stored offset. Required fields that are still empty are marked.
8. **Person:** The registry data manager confirms, corrects, or clears each value, and decides on each conflict. Only confirmed values count as part of the record. The decisions are logged.

Where a person checks: the redaction view (step 4), the leak check hits (step 5), every registry value (step 8), and every conflict (step 8). The identity block of a report comes from the patient master record by a rule and never passes through the AI.

**Insurer.**

1. **Rule:** A certificate is added to the case file of a synthetic case.
2. **AI:** A model reads the certificate (text or scan) and extracts incapacity percentage, period start and end, consultation dates, and the early detection field, each with a quote and a page. If a value cannot be read, it says so.
3. **Rule:** Configured rules run on the extracted values. R1 counts consecutive extension certificates, where an extension starts the day after the previous period ends. It fires at three or more. R2 checks whether a follow-up medical report is on file within a configured number of days (60 in the demo) after the incapacity started. The rule values are fictional and configurable. Whether insurers use such rules is an assumption to validate.
4. **Rule:** A value that is missing or unreadable makes the rule "not assessable". It never counts as an indicator. The result is one of three states: review suggested (at least one rule fired), no indicator applied, or not assessable.
5. **AI:** A model writes a short explanation in the selected language, using only the rule results and the quotes. It may not add medical or behavioural judgements.
6. **Person:** The case manager reviews the flag and its sources, then dismisses it or notes a follow-up. A flag stays open until a person closes it.

Where a person checks: every flag (step 6). The demo has no step that contacts the insured person or changes anything in a benefit.

Candidate Azure building blocks, to confirm against current Microsoft Learn documentation before implementation:

- **Azure AI Language, PII detection, text.** Supports German, French, Italian, and English, offers a health-oriented filter, and has a category for the Swiss social security number. Availability in Switzerland North and the recall on German clinical text are to confirm. Its documentation advises human review for redaction.
- **Azure Health Data Services de-identification service.** Can tag, redact, or replace with consistent surrogates. As read on Microsoft Learn in December 2026, it was built for US HIPAA rules, supported English as generally available, German and French only in preview, and no Italian, and was offered in only a few regions, not Switzerland North. Treat it as a comparison, not as the plan, until a recheck.
- **A language model in Microsoft Foundry with structured output**, for extraction and the insurer explanation. Model and region availability to confirm.
- **Azure AI Document Intelligence**, for the scan-like pages. To confirm.
- **Azure Blob Storage and a separate protected store for the mapping table**, accessed with managed identity, no keys. To confirm.

**The demo configuration.** The registry schema, the code lookup table, the placeholder types, the date offset, and the rules R1 and R2 are configuration files, not code. They are derived for the demo. The schema is modelled on the data groups of KRV Art. 1 to 3 and is not an official registry specification.

| Demo-Register field | Modelled on | Source in the demo | Rule check |
| --- | --- | --- | --- |
| Topography (ICD-O) | Type and characteristics of the tumour | Pathology report | Lookup of the stated site. |
| Morphology (ICD-O) | Type and characteristics of the tumour | Pathology report | Lookup of the stated tumour type. |
| Grade | Prognostic factors | Pathology report | Value 1 to 3. |
| Tumour size, pT, pN | Tumour spread, stage | Pathology report | The stated pT matches the stated size range. |
| ER, PR, HER2, Ki-67 | Prognostic factors | Pathology report | None. |
| cM | Metastases | Tumour board report | None. Stays empty if the text is silent. |
| Date of diagnosis | Diagnosis data | Pathology report | The shift is reversed. |
| Date patient informed | KRV Art. 1 para. 1 lit. d | Tumour board report or discharge report | The shift is reversed. |
| Initial treatment and date | Initial treatment | Tumour board report or operation report | The shift is reversed. |
| Predispositions, pre-existing diseases | Additional data for breast cancer (KRV Art. 3) | Tumour board report | None. |

### Output

**Hospital view.** The redaction view, the mapping table, and the pre-filled record with a status per field. An illustrative wireframe:

```text
+------------------------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI output needs review by staff | EN v            |
+------------------------------------------------------------------------------------+
| Case A: Demo Spital Nordstadt. Hospital zone: the mapping is visible only here.    |
+------------------------------------+-----------------------------------------------+
| De-identified report               | Demo-Register record (fictional)              |
| <PATIENT_1>, born 06.03.1961       | [ok] Topography   C50.4              [p.1]    |
| AHV <AHV_1>, <ADDRESS_1>           | [ok] Morphology   8500/3             [p.1]    |
| Referred by <PHYSICIAN_1>          | [ok] pT, pN       pT1c pN0(sn)       [p.1]    |
| [masked] occupation, village       | [ok] cM           cM0                [board]  |
| [Keep] [Generalise] [Restore]      | [ ]  Predisposition: not found, empty         |
| Dates shifted by -37 days          | [Confirm] [Correct] [Clear]                   |
+------------------------------------+-----------------------------------------------+
| Mapping (hospital only): 9 entries, offset -37 days      [ ] I checked all fields  |
+------------------------------------------------------------------------------------+
```

The de-identified Case A pathology report reads as follows. The mapping table below it stays in the hospital zone.

```text
<ORG_1>, Institut für Pathologie
Pathologiebefund <ID_1>
Patientin:   <PATIENT_1>, geb. 06.03.1961, AHV <AHV_1>
Adresse:     <ADDRESS_1>
Zuweiser:    <PHYSICIAN_1>, Chirurgie
Eingang:     26.09.2026        Befund vom: 30.09.2026
...
Bemerkung:   Die Patientin ist <ROLE_PLACE_1>.
Gez. <PHYSICIAN_2>, Fachärztin für Pathologie
```

| Placeholder | Original (fictional) | Type | Handling |
| --- | --- | --- | --- |
| PATIENT_1 | Anna Muster | Direct identifier, name | Replaced. |
| AHV_1 | 756.0000.0000.00 (invalid placeholder) | Direct identifier, AHV number | Replaced. |
| ADDRESS_1 | Beispielweg 12, 8000 Beispielstadt | Direct identifier, address | Replaced. |
| ID_1 | P-2026-04711 | Direct identifier, report number | Replaced. |
| PHYSICIAN_1, PHYSICIAN_2 | Dr. med. Beat Beispiel, Dr. med. Clara Beispiel | Names of third parties | Replaced. |
| ORG_1 | Demo Spital Nordstadt | Institution | Replaced. |
| ROLE_PLACE_1 | Gemeindeschreiberin in Bergdorf (320 Einwohner) | Quasi-identifier, occupation plus small place | Masked by default, staff decide. |
| All dates | 12.04.1961, 02.11.2026, 06.11.2026, and others | Quasi-identifier | One offset of −37 days for the case. |

**Structured result.** Each registry field has this shape, which the frontend renders. Shown is an abbreviated Case A record. The quotes come from the de-identified text, so the dates in them are shifted.

```json
{
  "caseId": "DEMO-REG-0001",
  "registry": "Demo-Register (fictional)",
  "dateOffsetDays": -37,
  "fields": [
    {
      "field": "morphology",
      "value": "Invasive carcinoma, no special type",
      "code": "8500/3",
      "codeSource": "lookup table",
      "status": "found",
      "evidence": [
        { "document": "pathology_report.txt", "line": 10,
          "quote": "Invasives Mammakarzinom vom Typ NST (no special type), Grad 2" }
      ]
    },
    {
      "field": "date_patient_informed",
      "value": "2026-11-09",
      "deidentifiedValue": "2026-10-03",
      "status": "found",
      "evidence": [
        { "document": "tumour_board_report.txt", "line": 6,
          "quote": "am 03.10.2026 über Diagnose und Krebsregistrierung informiert" }
      ]
    },
    {
      "field": "distant_metastasis_cM",
      "value": null,
      "status": "not_found",
      "reason": "The available text does not state the metastasis status.",
      "evidence": []
    }
  ],
  "reviewState": "open"
}
```

**Insurer view.** The case timeline, the flag with its reasons, and the review actions. An illustrative wireframe for Case E:

```text
+------------------------------------------------------------------------------------+
| INSURER VIEW | Synthetic data | AI output needs review by the case manager | EN v  |
+------------------------------------------------------------------------------------+
| Case E: DEMO-KTG-0007, daily sickness allowance. Reviewer: case manager.           |
+------------------------------------------------------------------------------------+
| FLAG: review suggested (administrative, not a score, no effect on benefits)        |
+------------------------------------------------------------------------------------+
| Indicators that fired (configured for the demo)                                    |
| [!] R1 Certificate extended 3 times in a row      observed: 3                      |
| [!] R2 No follow-up report within 60 days         observed: none on file           |
+------------------------------------------------------------------------------------+
| Certificates (extracted, with source)                                              |
| 2026-06-15 to 2026-07-12  100 %   [cert_1.pdf p.1]                                 |
| 2026-07-13 to 2026-08-16  100 %   [cert_2.pdf p.1]                                 |
| 2026-08-17 to 2026-09-20  100 %   [cert_3.pdf p.1]                                 |
| 2026-09-21 to 2026-10-25  100 %   [cert_4.pdf p.1]                                 |
+------------------------------------------------------------------------------------+
| Not assessed: prognosis, return to work, benefits, coverage                        |
| [Dismiss flag] [Mark as reviewed] Notes: ____________________                      |
+------------------------------------------------------------------------------------+
```

**Structured result.** The flag record for Case E, abbreviated:

```json
{
  "caseId": "DEMO-KTG-0007",
  "asOf": "2026-10-26",
  "flag": "review_suggested",
  "score": null,
  "effectOnBenefitsOrCoverage": "none",
  "indicators": [
    {
      "rule": "R1_consecutive_extensions",
      "configured": ">= 3",
      "observed": 3,
      "fired": true,
      "evidence": [
        { "document": "cert_2.pdf", "page": 1, "quote": "100 % vom 13.07.2026 bis 16.08.2026" },
        { "document": "cert_3.pdf", "page": 1, "quote": "100 % vom 17.08.2026 bis 20.09.2026" },
        { "document": "cert_4.pdf", "page": 1, "quote": "100 % vom 21.09.2026 bis 25.10.2026" }
      ]
    },
    {
      "rule": "R2_no_follow_up_report",
      "configured": "60 days after the start of the incapacity",
      "observed": "no report on file, certificates cover 133 days",
      "fired": true,
      "evidence": []
    }
  ],
  "reviewState": "open"
}
```

## Worked example

**Case A, complete path (hospital).** Staff open the synthetic pathology and tumour board reports for "Anna Muster". The AI finds the name, AHV number, address, report number, two physician names, the institution, and the dates. The rule replaces them and shifts all dates by −37 days. It also masks "Gemeindeschreiberin in Bergdorf (320 Einwohner)", because an occupation plus a village of 320 inhabitants could identify a person. Staff see this in the redaction view and keep the passage masked. The leak check finds no original value. The AI fills the registry fields with quotes. The rule maps the site and tumour type to C50.4 and 8500/3, confirms that 14 mm fits pT1c, and restores the true dates. The data manager confirms every value. The demo stops there. A real report would add the identity block from the patient master record and go to the cantonal registry.

**Case B, missing fields (hospital).** Only the pathology report is available, with no tumour board report. The AI fills what the report states. The metastasis status (cM), the date the patient was informed, the initial treatment, and the predispositions stay empty and are marked "not found". The pathology report states pN0, which might tempt a guess of cM0. The AI does not infer it. The data manager sees four open items and knows which document to look for.

**Case C, leak and conflict (hospital).** The family history in the pathology report says "Mutter von Frau Muster". The AI replaced the full name elsewhere but missed this bare surname. The leak check finds "Muster" in the de-identified text, blocks the case, and shows the line. The staff member masks it. In addition, the pathology report says grade 2 but the tumour board report says grade 3. The AI does not choose. It shows both quotes, and the data manager decides which value is right, according to the registry rules. The decision and the person who made it are logged. The case shows that the AI misses things and that the checks and the person are part of the design.

**Case D, nothing to report (hospital).** The staff member picks a discharge report for a fractured hip, and one page is a scan of an unrelated form. De-identification runs and extraction finds no cancer diagnosis, no TNM, and no tumour content. The AI says so, and every field stays empty with the reason "not found in this document". It does not decide whether a case is reportable, because that is a medical and legal decision for the physician and the registry rules.

**Case E, flagged (insurer).** "Marco Beispiel" has had four consecutive certificates at 100 % since 15 June 2026. The AI extracts each period with its quote. Rule R1 counts three extensions in a row. Rule R2 finds no follow-up report on file, 133 days after the start. The case shows "review suggested" with both reasons and the source quotes. The case manager reads them and, in the demo, notes "call the insured person". The demo does not say that the case is serious, that the person will not return to work, or that anything about benefits changes.

**Case F, no indicator (insurer).** A case has two certificates, 100 % then 50 %, and a follow-up report dated 30 September 2026 is on file. One extension is below the threshold, and a report is on file. The screen shows "no indicator applied" and adds that this doesn't mean that no attention is needed.

**Case G, not assessable (insurer).** The latest certificate is a scan where the end date is smudged. The AI extracts the start date but reports that the end date is not readable. Rule R1 cannot count and shows "not assessable: period end not readable". No flag is raised, because missing data never counts as an indicator. The case manager reads the scan and enters the date.

## Demo scope

- **Scenario:** Use fully fictional patients and insured persons. Do not model a real registry, a real insurer rule set, or real health data.
  1. Choose a language and the Hospital perspective. Open Case A. Show the original report, the redaction view, the mapping table, the masked quasi-identifier and the staff decision, and then the pre-filled record with quotes. The data manager confirms the values.
  2. Open Case B. Show the four empty fields marked "not found", and that the AI did not guess cM.
  3. Open Case C. Show the leak check blocking the case, and the conflict between grade 2 and grade 3 with both quotes.
  4. Open Case D. Show that the AI reports "nothing found" and invents no content.
  5. Switch to the Insurer perspective and open Case E. Show the certificates, the two fired indicators with their sources, the statement that the flag has no score and no effect on benefits, and the case manager's decision.
  6. Open Case F, then Case G. Show "no indicator applied", then "not assessable" with the hand-over to the case manager.
  7. Switch the language and show that the AI output follows it.
- **AI contribution:** Hospital: find identifiers and indirect clues in synthetic reports, extract registry values with a quote and a line, and say "not found" when a value is absent. Insurer: extract incapacity percentage and period from certificates with a quote, and explain the fired rules in plain language. The AI must not guess missing values or derive one value from another, decide that a case is reportable, assign a final code without the lookup table, declare any text anonymised or legally compliant, submit anything to a registry, score or rank a person, predict return to work or duration, judge a person's health or motives, or recommend a change to a benefit, coverage, or premium.
- **Human oversight and limitations:**
  - Hospital: a tumour documentation specialist or registry data manager confirms every value and every redaction before a record counts as complete. The treating physician remains responsible for the medical content, as the KRG places the duty on reporting physicians and institutions. In practice who does what is an assumption to validate. The demo never submits to a real registry.
  - Insurer: the case manager decides whether and how to act. A flag only prioritises review. It never changes benefits, coverage, or premiums, and it is not used for underwriting. Indicators do not establish deterioration, prognosis, or a delayed return to work. Whether the flags count as profiling under the nDSG is for the insurer's data protection officer to decide.
  - Each perspective uses its own synthetic documents. The demo does not transmit data between the hospital and the insurer.
  - The demo does not show a statistical probability, such as the chance of a case lasting more than a set number of days. The workshop source proposed a machine-learning score. The demo deliberately has none, because no validated model or real outcome data stands behind it.
  - De-identification in the demo works on synthetic data only. It shows the steps (find, replace, map, check, review) and is not evidence that the method meets legal requirements for real data. Synthetic reports cannot show how many identifiers a method misses in real, messy text.
  - The registry schema and the rules are fictional simplifications. They are not an official registry specification or an insurer's rule set.
  - Out of scope: real registry submission, the annual hospital list, research data export and ethics approvals, quality registry forms, integration with hospital or claims systems, contact with insured persons, and early detection reports to the IV office.
- **Demo acceptance criteria:**
  - With the synthetic Cases A to D, all synthetic direct identifiers are replaced. The redaction view shows where each redaction happened and its type. The mapping table is shown only in the hospital zone, and the extraction step receives only the de-identified text.
  - The leak check blocks Case C until the leftover surname is resolved by a person.
  - Each pre-filled registry value links to its source quote and line. A value not found stays empty and is marked, never guessed. In Case B, cM stays empty.
  - The restored dates of Case A equal the dates in the original fixture. A conflict (Case C) shows both quotes, and the person's choice is logged. Case D reports that nothing was found.
  - With Cases E to G, each flag lists the rules that fired, the configured and observed values, and the source quotes. No score or probability is shown. Case F shows "no indicator applied". Case G shows "not assessable" and no flag.
  - The case manager or data manager must confirm before a value counts as final or a flag is closed.
  - Switching perspectives keeps the selected language and changes the content, the data, and the reviewer role.
  - Every demo screen identifies the active perspective, shows that the data is synthetic, and marks AI-generated content as requiring review by the named role.
  - AI output follows the selected language (German, French, Italian, or English).

## Synthetic data to prepare

Fixtures go in `data/synthetic/uc-007/`. All names, numbers, places, and employers are fictional, must be recognisable as such, and must not contain real data. A pathologist or a tumour documentation specialist should review the clinical content of the fixtures before the demo is shown to experts.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: complete path (hospital) | The normal path from identifiers to a confirmed record. | A pathology report and a tumour board report for "Anna Muster" with all registry fields stated, plus the quasi-identifier remark. |
| B: missing fields (hospital) | The AI leaves gaps empty. | Only the pathology report. No statement about cM, the date informed, the initial treatment, or predispositions. |
| C: leak and conflict (hospital) | Shows the leak check and a conflict. | A bare surname in the family history, and grade 2 against grade 3 between two reports. |
| D: nothing to report (hospital) | The AI finds nothing and does not decide. | A discharge report for a fractured hip and a scan of an unrelated page. |
| E: flagged (insurer) | Two fired rules with sources. | Four consecutive 100 % certificates from 15 June to 25 October 2026 and no follow-up report. |
| F: no indicator (insurer) | An unflagged case. | Two certificates (100 %, then 50 %) and a follow-up report dated 30 September 2026. |
| G: not assessable (insurer) | Missing data never counts. | A scan with an unreadable end date. |
| Shared | Configuration and tests. | The registry schema, the ICD-O lookup table, the placeholder types, the rule configuration (R1, R2, thresholds), the expected outputs per case for automated tests, and a French variant of Case A. |

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 7 (PDF section 5)
- Workshop source: [KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/KI-Anwendungsfaelle-Gesundheitswesen-Public.pdf). It lists SPHN as a reporting duty, which it is not, and proposes a machine-learning score for insurers, which this demo doesn't use.

### Process and rules

- Fedlex: [Cancer Registration Act, KRG (SR 818.33)](https://www.fedlex.admin.ch/eli/cc/2018/289/de). The duty to report, the identification data in a report (Art. 3), the registry's coding and separation of identity data (Art. 10), and the forwarding to the NKRS without identity data (Art. 12).
- Fedlex: [Cancer Registration Ordinance, KRV (SR 818.331)](https://www.fedlex.admin.ch/eli/cc/2018/290/de). The reportable data (Art. 1 to 3), the four-week deadline (Art. 6), the electronic or paper form (Art. 8), the annual hospital list by 31 May (Art. 11), and the patient information (Art. 13). Version of 15 October 2025, the latest consolidation I could check.
- Federal Office of Public Health: [Data format for cancer registry reports](https://www.bag.admin.ch/de/datenformat-krebsregistermeldung). The FHIR-based exchange format with a document variant and a structured variant.
- HL7 Switzerland: [CH CRL implementation guide](https://fhir.ch/ig/ch-crl/index.html). The FHIR profiles for cancer registry data (cT, cN, cM, Breslow, Gleason, FIGO, and others). It is a draft (version 0.9.0, 2022), so don't present it as final.
- National Agency for Cancer Registration (NKRS): [Obligation to report and reporting process](https://www.nkrs.ch/en/information-for-reporting-agencies/obligation-to-report-and-reporting-process). Physicians, hospitals and laboratories must report specified cancers to the cantonal registry within four weeks. Reports may be documents or structured data.
- National Agency for Cancer Registration (NKRS): [Home page](https://www.nkrs.ch/en). The cantonal registries and the Childhood Cancer Registry.
- ANQ: [Acute somatic care measures](https://www.anq.ch/de/fachbereiche/akutsomatik/), [Implant register SIRIS](https://www.anq.ch/de/fachbereiche/akutsomatik/messinformation-akutsomatik/implantatregister-siris-huefte-knie-schulter/), and [Postoperative wound infections](https://www.anq.ch/de/fachbereiche/akutsomatik/messinformation-akutsomatik/postoperative-wundinfektionen/). The national quality measurements, the SIRIS implant register with patient consent, and the Swissnoso infection surveillance. These are mostly structured data entry.
- Fedlex: [Human Research Act, HFG (SR 810.30)](https://www.fedlex.admin.ch/eli/cc/2013/617/de). Anonymised data is outside the act (Art. 2), the definitions of coded and anonymised data (Art. 3), and the re-use of health data for research (Art. 33 and 34).
- Fedlex: [Human Research Ordinance, HFV (SR 810.301)](https://www.fedlex.admin.ch/eli/cc/2013/642/de). Anonymisation (Art. 25) means that the link to the person is impossible or needs disproportionate effort, and the method and remaining risk must be documented. Encryption (Art. 26) means that a separately kept key is needed. Decryption is allowed only in defined cases (Art. 27). Version in force since 1 November 2024.
- Fedlex: [Federal Act on Data Protection, nDSG (SR 235.1)](https://www.fedlex.admin.ch/eli/cc/2022/491/de). Health data is sensitive (Art. 5), the definition of profiling (Art. 5 lit. f), processors (Art. 9), and the data protection impact assessment (Art. 22). Version of 7 July 2025.
- Fedlex: [Swiss Criminal Code, StGB (SR 311.0), Art. 321 and 321bis](https://www.fedlex.admin.ch/eli/cc/54/757_781_799/de). Professional secrecy of physicians and their assistants, the reservation for federal reporting duties, and the research exception.
- Federal Data Protection and Information Commissioner: [Human research](https://www.edoeb.admin.ch/en/human-research). The Human Research Act distinguishes identifiable, coded and anonymised health data.
- Federal Data Protection and Information Commissioner: [Research and data protection](https://www.edoeb.admin.ch/en/research-and-data-protection). Anonymisation requires re-identification to be impossible or disproportionately difficult, and progress may make data identifiable later. This page covers research unrelated to health and federal bodies, and is cited only for these definitions.
- Swiss Personalized Health Network: [Data de-identification guidance v2.0 (2025, PDF)](https://sphn.ch/wp-content/uploads/2025/02/Data-de-identification-guidance-v2.0_20250214.pdf). Direct and quasi-identifiers, pseudonymisation with a mapping table kept by the data provider, placeholders in reports, and a consistent date shift per patient. It is guidance for research, not law.
- Suva: [Case management](https://www.suva.ch/de-ch/unfall/leistungen-der-suva/wiedereingliederung-berufliche-reintegration/unterstuetzung-der-suva). What a case manager does at an accident insurer. It is one insurer's description.
- Federal Council and FOPH: [Report on daily sickness allowance insurance (postulate 24.3465, 2026, PDF)](https://www.bag.admin.ch/dam/de/sd-web/o28MVudm68Ve/Bericht%20des%20Bundesrates%20in%20Erf%C3%BCllung%20des%20Postulates%2024.3465.pdf). The split between private (VVG) and social (KVG) daily allowance insurance, and policy durations. It discusses case management as an option and doesn't prescribe flags.
- Fedlex: [Disability Insurance Act, IVG (SR 831.20), Art. 3a to 3c](https://www.fedlex.admin.ch/eli/cc/1959/827_857_845/de). Early detection, who may report, and the duty to inform the insured person first. Checked against the Fedlex consolidation dated 1 January 2027.
- Fedlex: [Federal Act on the General Part of Social Insurance Law, ATSG (SR 830.1), Art. 6](https://www.fedlex.admin.ch/eli/cc/2002/510_510_510/de). The legal definition of work incapacity.
- AHV/IV Information Centre: [Disability insurance, general information](https://www.ahv-iv.ch/de/Sozialversicherungen/Invalidenversicherung-IV/Allgemeines). Daily sickness-benefit insurers may report a case to disability insurance for early detection after informing the insured person, and this isn't a benefit application.
- Medforms: [Example daily allowance card, Arbeitsunfähigkeitszeugnis (PDF, 2012)](https://www.medforms.ch/formTemplates/medforms.40.50.10.5040_de.pdf). One old example template. It shows typical certificate fields. The publisher's role, its current use, and what insurers use today are not verified, so treat the fields as an assumption.
- Federal Social Insurance Office: [The observation articles in detail (background document, 2018, PDF)](https://www.newsd.admin.ch/newsd/message/attachments/54213.pdf). The 2016 European Court of Human Rights ruling and the 2018 law on observation of insured persons. Context for why insurer monitoring is sensitive. It is about covert observation, not about case flags.

### Challenge and evidence

- Applied Clinical Informatics: [A transformer-based pipeline for German clinical document de-identification (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11710903/). A German hospital study reached a macro F1 of 0.95. That is good but not perfect, so a method will miss some identifiers. Not evidence of Swiss legal compliance.
- Systematic Reviews: [Work-related interventions for return to work in people on sick leave (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9446672/). International review that found no conclusive evidence on which intervention works best. That is why the demo flags cases for review and makes no prognosis.
- npj Digital Medicine: [ChatGPT for extracting pathology report data in cancer (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11063058/). A general language model reached 89 % accuracy on lung cancer pathology reports and higher on osteosarcoma, against expert-curated data. Errors came from missing specialist terms and from misreading TNM rules. US data, English reports, an older model, so it says little about Swiss German reports.
- JCO Clinical Cancer Informatics: [Language models to classify reportable tumours at a cancer registry (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11593994/). Fine-tuned models at a Canadian registry classified pathology reports as reportable or not. It is classification, not full extraction, and not Swiss.
- Microsoft Learn: [Azure Health Data Services de-identification service overview](https://learn.microsoft.com/azure/healthcare-apis/deidentification/overview), [transparency note](https://learn.microsoft.com/azure/healthcare-apis/deidentification/transparency-note), [supported languages](https://learn.microsoft.com/azure/healthcare-apis/deidentification/languages-supported), and [regional availability](https://learn.microsoft.com/azure/healthcare-apis/services-features-regional-availability). The service is built for US HIPAA rules, does not guarantee compliance, and needs a human in the loop. Language and region support are narrow, as read in December 2026.
- Microsoft Learn: [Azure AI Language PII language support](https://learn.microsoft.com/azure/ai-services/language-service/personally-identifiable-information/language-support), [entity categories](https://learn.microsoft.com/azure/ai-services/language-service/personally-identifiable-information/concepts/entity-categories), [transparency note](https://learn.microsoft.com/azure/foundry/responsible-ai/language-service/transparency-note-personally-identifiable-information), and [regional support](https://learn.microsoft.com/azure/ai-services/language-service/concepts/regional-support). German, French, Italian, and English are listed, the transparency note asks for human review of redaction, and the pages don't show the recall on Swiss clinical text.

## Critique

- This use case joins two unrelated ideas that share only "extract with a source". Consider splitting it into registry extraction and de-identification for hospitals (about 7/10) and case flags for insurers (about 4/10). The insurer half also overlaps with UC-008 (cited case-file timeline for the same case managers), and the extraction on scans overlaps with UC-004 (document and claim intake). Check both before building, because the flag rules could become a small layer on top of the UC-008 timeline.
- A registry expert will notice if the demo suggests that hospitals de-identify before reporting cancer. By law the report to the cantonal registry is identified, and the registry separates identity data. State clearly that de-identification matters for research use, for data minimisation, and for the registries' own internal separation, not for the report.
- Hospitals already use tumour documentation software, and registries have their own tools. The ANQ and SIRIS data is mostly structured entry, so free-text extraction adds most value for cancer pathology and discharge text. Don't claim novelty, and show the source quote, the gaps, and the confirmation step.
- Coding and staging are where experts will check. The LLM studies above show that TNM rules are a typical failure point. The demo takes the stated pT and pN values and checks them against the stated size, but doesn't derive stages. The fixtures need review by a pathologist or tumour documentation specialist.
- Synthetic data cannot show real de-identification recall. Real clinical text holds identifiers in odd forms, and a published German pipeline still reaches only 0.95 F1. Never call the output anonymised. The leak check is a small safety net for exact matches. Pseudonymised data stays personal data for the hospital that keeps the key, and sending it to a cloud model still raises processor and professional secrecy questions (nDSG Art. 9, StGB Art. 321). Hospital lawyers will ask these first.
- The workshop plan assumed the Azure de-identification service in Switzerland North. As read on Microsoft Learn, it is built for US HIPAA rules, has no Italian, has German only in preview, and is not offered in Switzerland North. Azure AI Language PII covers the four languages, but its region availability and its recall on clinical text are open. Recheck before choosing a design.
- The insurer flags can sound like surveillance. Swiss debates about insurer observation make the audience sensitive, and nDSG profiling rules probably apply to evaluating health-related aspects of a person. Keep the wording neutral ("review suggested", never "risk"), keep the rules visible, and keep any score out. The workshop's chronification score (for example "84 %") is deliberately not shown. Suva's "chance halves after six months" is Suva's claim, and a 2022 review found no conclusive evidence on which return-to-work interventions work. Don't suggest that an early flag improves outcomes.
- Daily sickness allowance is mostly private insurance (VVG) in Switzerland, so the insurer's rules, forms, and data protection differ from the compulsory insurance world of the other use cases. The two rules in the demo are illustrative and come from this spec, not from insurers. Case managers will say which signals they really use.
- The cancer exchange format is partly a draft. The CH CRL implementation guide is version 0.9.0, so keep the Demo-Register fictional and don't claim that the output fits the official format.

## Open questions

- Which registries do the audience's hospitals report to, who prepares the reports, and with which software? Is the audience more interested in cancer reporting or in research de-identification?
- Which report types hold the registry values, and are pathology reports already synoptic or structured? Who validates the fixtures' coding (ICD-O, TNM)?
- How do hospitals de-identify for research today, with which tools and approvals, and who signs off? Would a legal team accept identified text in a cloud model, or is de-identification before extraction a precondition?
- Which Azure services and models can be used in Switzerland North for this, and does the de-identification service become available for German and Italian there?
- Insurer: which certificate forms and fields do insurers receive, how do they reach the case manager, and which signals do case managers use today to pick cases? Would they accept flags, and under which wording?
- Insurer: does the insurer's data protection officer consider rule-based flags to be profiling, and who may see them?
- Should the use case be split, and if so, should the insurer half move into UC-008?
