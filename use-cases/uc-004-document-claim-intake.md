# UC-004: Document and claim intake

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 7/10. Insurers receive paper and photographed receipts (volume is an assumption to validate), especially where patients pay first and claim the money back, but since 1 July 2026 providers must send invoices to the debtor in electronic form, with paper free of charge on request (KVG Art. 42 para. 3ter). The need that remains is mostly photos, scans, foreign receipts, and documents that are not invoices (assumption to validate).

## At a glance

Hospital admissions staff and insurer claims staff receive a daily mix of letters, forms, receipts, and photos. Before anyone can act on one, somebody has to recognise what it is, read the data in it, and send it to the right person or system. Staff do this by hand today: admissions staff sort bundled and rotated scans and retype referrals, and claims staff read photographed and foreign-language receipts. The demo takes a fictional mixed batch through classification, field extraction, validation against a schema and a checklist, and routing, and it hands every unclear item to a person together with the reason. People confirm every hospital record, and insurer staff decide every payment or rejection and approve every query.

| | |
| --- | --- |
| **Input** | Hospital: three inbound items, for example one 5-page fax-quality PDF that holds three documents (one page upside down), one phone photo of a handwritten registration form, and one email with a photographed handwritten note. Insurer: four claim items, for example receipt photos (one in Spanish, one in Thai) and an invoice PDF with a claim form. |
| **AI step** | Corrects page orientation, recognises the document type, splits multi-document scans, reads printed text, handwriting, and checkboxes with a confidence and a source region per field, and translates foreign receipts. Fixed rules then validate the fields against a schema and a checklist and route each item to a queue. |
| **Output** | A review screen per item with the fields beside the highlighted source region, the validation result, the queue, and the reason for it. Insurer: also the matching fictional policy rule, a proposed outcome, and a drafted query. |
| **Person decides** | Hospital admissions staff confirm every record, and clinical staff decide urgency and scheduling. Insurer claims staff decide every payment or rejection and approve every query. The AI never decides, never fills an unreadable field by guessing, and never sends anything. |
| **What we build** | A demo with seven fictional cases (hospital H1–H3, insurer I1–I4), each with a review screen that shows the fields beside the highlighted source region, the validation result, the queue, and the reason, and, for insurer items, the matching fictional policy rule, a proposed outcome, and a drafted query whose sending is only simulated. |

### Auf einen Blick (Deutsch)

Mitarbeitende der Anmeldung im Spital und der Leistungsabteilung beim Krankenversicherer erhalten täglich eine Mischung aus Briefen, Formularen, Belegen und Fotos. Bevor jemand handeln kann, muss erkannt werden, um welches Dokument es sich handelt, und die Daten müssen gelesen und an die richtige Person oder das richtige System weitergeleitet werden. Heute geschieht das von Hand: Die Anmeldung sortiert gebündelte und gedrehte Scans und tippt Zuweisungen ab, die Leistungsabteilung liest fotografierte und fremdsprachige Belege. Die Demo führt einen fiktiven gemischten Stapel durch Klassifizierung, Auslesen der Felder, Prüfung gegen ein Schema und eine Checkliste sowie Weiterleitung und übergibt jede unklare Unterlage mit der Begründung an eine Person. Menschen bestätigen jeden Datensatz im Spital, und die Mitarbeitenden des Versicherers entscheiden über jede Zahlung oder Ablehnung und geben jede Rückfrage frei.

| | |
| --- | --- |
| **Eingabe** | Spital: drei eingehende Dokumente, zum Beispiel ein fünfseitiges PDF in Faxqualität mit drei Dokumenten (eine Seite steht auf dem Kopf), ein Handyfoto eines handschriftlichen Anmeldeformulars und eine E-Mail mit dem Foto einer handschriftlichen Notiz. Versicherer: vier Rückforderungen, zum Beispiel Belegfotos (einer auf Spanisch, einer auf Thai) und eine Rechnung als PDF mit einem Formular für die Rückforderung. |
| **KI-Schritt** | Dreht Seiten richtig, erkennt den Dokumenttyp, trennt Sammelscans, liest gedruckten Text, Handschrift und Ankreuzfelder mit Konfidenz und Quellbereich pro Feld und übersetzt fremdsprachige Belege. Feste Regeln prüfen die Felder danach gegen ein Schema und eine Checkliste und leiten jede Unterlage in eine Warteschlange weiter. |
| **Ergebnis** | Eine Prüfansicht pro Unterlage mit den Feldern neben dem markierten Quellbereich, dem Prüfergebnis, der Warteschlange und der Begründung. Beim Versicherer zusätzlich die passende fiktive Versicherungsregel, ein Entscheidvorschlag und der Entwurf einer Rückfrage. |
| **Entscheidung durch Menschen** | Die Mitarbeitenden der Anmeldung bestätigen jeden Datensatz, und das klinische Personal entscheidet über Dringlichkeit und Terminvergabe. Beim Versicherer entscheiden die Mitarbeitenden der Leistungsabteilung über jede Zahlung oder Ablehnung und geben jede Rückfrage frei. Die KI entscheidet nie, füllt kein unleserliches Feld durch Raten und versendet nie etwas. |
| **Was wir bauen** | Eine Demo mit sieben fiktiven Fällen (Spital H1–H3, Versicherer I1–I4): Jede Unterlage erhält eine Prüfansicht mit den Feldern neben dem markierten Quellbereich, dem Prüfergebnis, der Warteschlange und der Begründung. Beim Versicherer kommen die passende fiktive Versicherungsregel, ein Entscheidvorschlag und der Entwurf einer Rückfrage dazu, deren Versand nur simuliert wird. |

## Key terms

This table covers the foreign-language terms, abbreviations, institutions, and laws that this spec uses, with the core terms first. For the broader glossary, including KVG, OKP, tiers garant, supplementary insurance, and the roles of hospitals and insurers, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md).

| Term | Meaning |
| --- | --- |
| Referral (Zuweisung, Überweisung) | A doctor asks a hospital to see a patient. It arrives as a letter or a form with attachments. |
| Registration form (Anmeldeformular) | A form with the patient's identity and insurance data that the hospital needs before it can book an appointment. The workshop input says some are filled in by hand. |
| Reimbursement slip, QR-code sheet (Rückforderungsbeleg, Barcodeblatt) | The copy of the invoice that the patient sends to the insurer. Since 1 January 2026 it comes with a sheet of QR codes (Quick Response codes) that carries the invoice as compressed XML, so a scanner or app can read it without text recognition. |
| Claim (Rückforderung) | An insured person's request to be reimbursed for a bill, sent to the insurer with the invoice or receipt. |
| Patient pays first (tiers garant) | The insured person pays the provider first and claims the money back from the insurer. This is the default under KVG Art. 42 para. 1. |
| Insurer pays provider (tiers payant) | The insurer and the provider agree that the insurer pays the provider directly (KVG Art. 42 para. 2). The insured person gets a copy of the invoice. |
| Debtor (Schuldner) | The party that owes the payment of an invoice: the insured person under tiers garant, the insurer under tiers payant. KVG Art. 42 para. 3ter says providers send the invoice to the debtor. |
| Electronic invoice duty (KVG Art. 42 para. 3ter) | Since 1 July 2026, providers must send invoices to the debtor in electronic form, and paper is free of charge on request. The nationwide standard is still to be agreed. |
| Supplementary insurance (Zusatzversicherung, VVG) | Voluntary insurance under private insurance law, the Versicherungsvertragsgesetz (VVG, Insurance Contract Act), with its own policy terms per insurer. Typical claims in the workshop input are fitness subscriptions, glasses, and dental bills. |
| Policy terms (Versicherungsbedingungen) | The rules of one insurance product, for example which providers count and the yearly limit. The demo uses fictional terms called "Demo Plus". |
| Query (Rückfrage) | The insurer's question to the insured person or the provider about a missing or unclear item. |
| Medical examiner (Vertrauensarzt, Vertrauensärztin) | The physician who advises the insurer. Where justified or on request, a provider gives medical details only to the medical examiner (KVG Art. 42 para. 5). |
| Basic insurance (obligatorische Krankenpflegeversicherung, OKP; Grundversicherung) | The compulsory health insurance every resident must have. The KVG is the federal law behind it. |
| Emergency treatment abroad (Notfall im Ausland, KVV Art. 36) | Basic insurance covers emergency treatment during a temporary stay abroad, up to at most double the amount that would be reimbursed in Switzerland. It is no emergency if the person travels abroad for the treatment. |
| Cost approval (Kostengutsprache) | The insurer's prior approval to pay for a service. [UC-001](uc-001-cost-approval.md) handles the request. This intake only recognises and routes it. |
| Hospital information system, KIS (Klinikinformationssystem) | The hospital's main system for patient records, appointments, and orders. The demo uses a stand-in list of confirmed records. |
| Appointment notice (Aufgebot) | The hospital's notice that gives the patient a date. The workshop input says staff can only issue it after the referral data is in the KIS. |
| Urgency (Dringlichkeit) | How soon a patient must be seen. Clinical staff decide it. The demo only reads what the referrer ticked. |
| General practitioner, GP (Hausärztin, Hausarzt; Hausarztpraxis) | The family doctor who refers patients to hospitals and specialists. Hausarztpraxis is the GP practice. |
| Insured person (versicherte Person) | The patient as a customer of the insurer. |
| Health insurer (Krankenversicherer, Krankenkasse) | Krankenversicherer is the legal term and Krankenkasse the everyday word for the same insurer. The demo's fictional insurer is "Demo Krankenkasse AG". |
| Insurance class (Versicherungsklasse) | The level of hospital stay the patient is insured for: general (allgemein), semi-private (halbprivat), or private (privat). Semi-private and private cover need supplementary insurance. The registration form asks for it. |
| Insured-person card number (Kennnummer der Versichertenkarte) | The identification number printed on the insured-person card. Providers must put it on invoices (KVV Art. 59). The demo uses fictional placeholders such as DEMO-0001. |
| AHV number (AHV-Nummer) | The 13-digit personal identifier of the Swiss old-age and survivors' insurance (Alters- und Hinterlassenenversicherung, AHV). It starts with 756, ends in a check digit, and may be used only where a legal basis exists. Providers must put it on invoices (KVV Art. 59). The demo fixtures contain none. |
| Lab report, medication plan (Laborbericht, Medikationsplan) | An external lab report is a table of values with unit and reference range. A medication plan is a list of drugs with dose and schedule. Both can come with a referral. |
| Document class | The type of a document, for example referral letter or pharmacy receipt. The class decides which schema applies. |
| Classification and splitting | Classification names the class of a page or document. Splitting cuts a file that holds several documents into separate documents by page range. |
| Schema | The demo's definition of the expected fields per class: name, type, whether required, and allowed format. |
| Confidence | A number from 0 to 1 that the extraction service reports for each field. It states how certain the model is, not how often it is right. |
| Source region (grounding) | The page and area of the image where a value was read, so a person can check it against the original. |
| Finding | The result of one schema or checklist rule for a field: ok, missing, invalid, or conflicting. |
| Queue | The work list an item is routed to, with a reason: Ready to confirm, Needs check, Incomplete, Conflict, or Manual sorting. |
| Hand-over (Übergabe) | A rule sends an item to a person's queue with a reason, instead of the system continuing alone. |
| Dossier | A German and French word for a case file. In the demo it is the group of documents that belong together: a referral for the hospital, a claim for the insurer. |
| Case ID and rule ID | H1–H3 are the hospital cases and I1–I4 the insurer cases. F-1, D-1, A-1, A-2, X-1, and L-1 are the fictional "Demo Plus" rules. H-F1 to I-F4 label the frictions of today's process. |
| Krankenversicherungsgesetz, KVG (Health Insurance Act, SR 832.10) | The federal law on health insurance. Art. 42 covers tiers garant, the invoice, medical details for the medical examiner, and the claim without a form. |
| Krankenversicherungsverordnung, KVV (Health Insurance Ordinance, SR 832.102) | The Federal Council's ordinance that implements the KVG. Art. 36 covers emergency treatment abroad, and Art. 59 lists what an invoice must contain. |
| Verordnung über die Versichertenkarte, VVK (Ordinance on the insured-person card, SR 832.105) | The ordinance on the card that insured persons get from their insurer. Art. 3 lists what the card shows, including the card number. |
| Art., para., SR (Artikel, Absatz, Systematische Rechtssammlung) | Article, paragraph, and the number in the Classified Compilation of Federal Legislation. "Para. 3ter" is a paragraph inserted after para. 3. Fedlex is the federal platform that publishes the law. |
| HIN mail (Health Info Net) | An encrypted email service for the Swiss health sector, used to send documents that fall under professional secrecy. |
| Professional secrecy (Berufsgeheimnis) | Physicians and other health professionals must not disclose secrets from their work. See the primer. |
| Sensitive personal data (besonders schützenswerte Personendaten) | A category under Swiss data protection law that includes health data. Only the data the recipient needs may be shared. |
| Federal Office of Public Health (Bundesamt für Gesundheit, BAG) | The federal office responsible for health insurance and health policy. The spec cites its pages on treatment abroad and the electronic health record. |
| Federal Data Protection and Information Commissioner (Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter, EDÖB, FDPIC) | The federal authority that supervises data protection and publishes guidance on disclosing patient data. |
| Central Compensation Office (Zentrale Ausgleichsstelle, ZAS) | The federal office that manages the AHV number. |
| Forum Datenaustausch | The industry body that maintains the XML standards for invoice exchange between providers and insurers, such as generalInvoice 5.0. |
| prio.swiss | The national umbrella association of the Swiss health insurers. |
| SWICA, CSS | Two Swiss health insurers. The spec cites SWICA's page on submitting claim receipts and CSS's conditions for invoices from abroad. |
| Syrius, Sumex | Claims software that a vendor fact sheet names: Syrius is Adcubum's core insurance system for health and accident insurers, and Sumex Suite is a workflow solution for claims documents. |
| Swiss Post Solutions, ePost | Providers of mailroom, scanning, and document input management that the spec cites as examples. |
| Kantonsspital, Privatklinik, Gesundheitszentrum (KSW, GZO) | Cantonal hospital, private clinic, and health centre. KSW is the Kantonsspital Winterthur, GZO the Gesundheitszentrum Zürcher Oberland, and Privatklinik Wyss a private psychiatric clinic. The spec cites their referral forms. |
| TARDOC, tariff position (Tarifposition) | TARDOC is the Swiss tariff structure for outpatient physician services. A tariff position is one billable item on an invoice. [UC-003](uc-003-invoice-tariff-check.md) checks them. |
| Electronic patient record (Elektronisches Patientendossier, EPD), EGDG | The EPD is today's electronic patient record. The EGDG (Bundesgesetz über das elektronische Gesundheitsdossier, federal act on the electronic health record) is the new law that is to replace it with the E-GD. The National Council (Nationalrat) passed it on 14 September 2026, and it is not yet law. |
| HL7 FHIR, FHIR bundle, CH ORF | HL7 Switzerland publishes health data standards. FHIR (Fast Healthcare Interoperability Resources) is a standard format, and a FHIR bundle is a JSON package of such data. CH ORF (Order and Referral by Form, CH for Switzerland) is an HL7 Switzerland guide for structured referrals. The demo outputs plain JSON. |
| OCR (optical character recognition) | Software that turns the image of printed text into text. |
| File formats (PDF, TIFF, JPG, PNG, HEIC, EML, MSG) | PDF is a document file, TIFF, JPG, and PNG are image files, and HEIC is the default photo format on iPhones. EML and MSG are saved email messages. |
| XML, JSON | Two text formats for structured data. The QR-code sheet carries the invoice as XML, and the demo outputs JSON. |
| ISO date, CHF, EUR | The demo writes dates as year-month-day (ISO 8601, for example 2026-12-14). CHF is the Swiss franc and EUR the euro. |
| Referral letter wording (example) | An (to), Betreff (subject), Anmeldung Medizin (medical admissions), Zuweisung zur kardiologischen Abklärung (referral for cardiology work-up), Patientin (female patient), geb. (geboren, born), Versicherung (insurance), Dringlichkeit dringend or nicht dringend (urgency urgent or not urgent), Grund (reason), Belastungsdyspnoe seit 3 Wochen, Ursache unklar (shortness of breath on exertion for 3 weeks, cause unclear), Medikation siehe Medikationsplan (Beilage) (medication see medication plan, enclosed), Beilagen (enclosures), Laborbericht (lab report), Dr. med. (Doktor der Medizin, the title of a physician), Behandlungsdatum (date of treatment). |
| Spanish receipt wording (example) | Clínica (clinic), Factura (invoice), Fecha (date), Paciente (patient), Consulta de urgencias (emergency consultation), Radiografía de tobillo (ankle X-ray), TOTAL (total), Pagado con tarjeta (paid by card). |
| Placeholder names (Muster, Beispiel, Probe, Nordstadt, AG) | Fictional names in the fixtures. Muster means sample, Beispiel example, and Probe sample or trial. Nordstadt is an invented town, Zahnarztpraxis means dental practice, and Musterweg is a sample street. AG (Aktiengesellschaft) is a limited company, as in "Demo Krankenkasse AG". |

## Actors and data

### Actors

```mermaid
flowchart LR
    G["Referring GP practice"]
    P["Patient or insured person"]
    PR["Provider: pharmacy, dentist, studio, foreign hospital"]
    A["Hospital admissions office"]
    K["Hospital information system"]
    C["Clinical staff"]
    M["Mailroom or scanning service"]
    S["Insurer claims staff"]
    D["Insurer medical service"]
    G -->|"referral, lab, medication plan"| A
    P -->|"registration form"| A
    A --> K
    A -->|"referral for triage"| C
    PR -->|"invoice or receipt"| P
    P -->|"photo, upload, post"| M
    M --> S
    S -->|"medical reports"| D
    S -->|"query, decision"| P
```

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Referring GP practice | GP practice | Writes the referral letter, adds lab results and the medication plan, and sends them by fax, post, email, or HIN mail, or fills the hospital's referral form. | Not shown. It appears only as the sender of fictional documents. |
| Patient | Insured person | Gives registration data, sometimes on a handwritten form. Who fills in the form (patient or practice) is an assumption to validate. | Appears only as fictional data. |
| Admissions or referral office staff | Hospital | Receive and sort referrals, type the data into the KIS, chase missing items, and issue the appointment notice. Job titles and team structure differ per hospital (assumption to validate). | Hospital view: the reviewer who confirms every record. |
| Clinical staff | Hospital | A physician or triage nurse decides the urgency and which service or appointment fits. | Not shown. The decision stays outside the demo. |
| Hospital information system | Hospital IT | Holds the confirmed record. | A stand-in list of confirmed records. |
| Insured person | Customer of the insurer | Pays the provider first, photographs or scans the bill, and sends it through the insurer's app or portal, or by post. | Appears only as fictional data. |
| Provider | Pharmacy, glasses shop, fitness studio, dentist, or hospital, in Switzerland or abroad | Issues the invoice or receipt. | Not shown. |
| Mailroom or scanning service | Insurer or an outsourced vendor | Opens the post, sorts, scans, and may classify. A vendor fact sheet shows that such services exist. Whether a given insurer outsources them is an assumption to validate. | Not shown. Its output, the files, is the demo's input. |
| Claims staff | Insurer | Read the documents, check completeness against the policy terms, send queries, and decide on payment or rejection. | Insurer view: the reviewer. |
| Medical service | Insurer | Receives medical reports. Routing medical reports there, instead of to general claims staff, is an assumption to validate. | Not shown. |
| Claims system | Insurer IT | Holds the claims. The vendor fact sheet names Syrius and Sumex as examples. | A stand-in list of confirmed claims. |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Referral letter or form | Letter, fax, fillable PDF, scan, or email text | GP practice to hospital | Patient identity, insurance data, reason for referral, diagnosis, urgency, current state, medication, requested service, and referring physician. The demo's field list is derived from clinic referral forms and is not an official standard. |
| External lab report | PDF or paper | Laboratory or GP to hospital | A table of analytes with value, unit, and reference range, plus the date. The typical layout is an assumption to validate. |
| Medication plan (Medikationsplan) | Paper or PDF | GP or patient to hospital | A list of drugs with dose and schedule. |
| Registration form | Paper form filled in by hand, as a scan or phone photo | Patient or practice to hospital | Name, birth date, address, insurer, insurance class, card number, and signature. Derived for the demo from one clinic's referral form. |
| Email | .eml or .msg file, HIN mail | Practice to hospital | A short text plus attachments such as photos of notes. |
| Confirmed hospital record | JSON in the demo | Demo to the KIS stand-in | The confirmed fields with the reviewer and the time. A real project would map it to the KIS interface, for example through FHIR (assumption to validate). |
| Reimbursement slip with QR-code sheet | Paper or PDF, since 1 January 2026 | Provider to patient, patient to insurer | Invoice details with provider and patient identification, the services with tariff positions, and up to 12 QR codes that carry the invoice as compressed XML. A rule can decode it without AI. |
| Invoice without QR sheet, receipt | Paper, PDF, phone photo, or thermal-paper receipt | Provider to patient, patient to insurer | Provider, date, items, amounts, and currency. Typical supplementary-insurance receipts come from pharmacies, glasses shops, fitness studios, and dentists. |
| Foreign receipt or invoice | Photo or PDF in another language and currency | Foreign provider to patient, patient to insurer | The same content in another language. One insurer, CSS, asks for invoices in English, German, French, or Italian with itemised services, and the name and insured number on the invoice. A payment confirmation alone is not enough. |
| Claim form | Insurer-specific form, as PDF or in the app | Insured person to insurer | Name, policy, claimed service, service dates, and which attachments are included. KVG Art. 42 para. 6 says a basic-insurance claim needs no form, so the claim form is an assumption for supplementary insurance, to validate. |
| Medical report, certificate, cost-approval request | PDF or paper | Provider to insurer | Medical content. Cost-approval requests are the subject of [UC-001](uc-001-cost-approval.md). The demo only classifies and routes them. |
| Query | Letter, email, or app message | Insurer to insured person | Which item is missing or differs, and what to send. |

```mermaid
erDiagram
    INBOX_ITEM ||--|{ PAGE : "consists of"
    DOCUMENT_CLASS ||--o{ DOCUMENT : "types"
    DOCUMENT ||--|{ PAGE : "spans"
    DOCUMENT ||--o{ FIELD : "yields"
    DOSSIER ||--|{ DOCUMENT : "groups"
    DOCUMENT_CLASS ||--|{ FIELD_RULE : "defines"
    FIELD_RULE ||--o{ FINDING : "produces"
    FIELD ||--o{ FINDING : "is checked by"
    DOCUMENT ||--o| REVIEW_ITEM : "is routed as"
    REVIEW_ITEM }o--|| QUEUE : "waits in"
```

An inbox item is one uploaded file, such as a PDF scan or a photo. After splitting, one inbox item can hold several documents. A dossier is a referral for the hospital and a claim for the insurer. `DOCUMENT`, `FIELD`, `FINDING`, and `REVIEW_ITEM` exist only in the demo. A field is a value with its confidence and source region. A finding is the result of one schema or checklist rule: ok, missing, invalid, or conflicting.

## Workflow and value

### Hospital

- **Audience and setting:** Admissions or referral office staff in a hospital who process incoming referrals before a patient can get an appointment.
- **Current workflow and problem:** Hospitals publish referral forms that referring doctors send as a fillable PDF by email, or print and send by fax or post (for example [KSW](https://www.ksw.ch/zuweisung/ueberweisung/anmeldeformulare/) and [GZO](https://www.gzo.ch/zuweisung/zuweisungsformulare)), and one clinic offers reports by HIN-encrypted email. The workshop input says secretariats retype referral letters, external lab sheets, previous findings, medication plans, and handwritten registration forms into the KIS before an appointment can be made. Volume, effort, who does it, how much arrives as a multi-document scan or by hand, and how often information is missing are assumptions to validate with hospital users.
- **Expected benefit:** A draft record per document, with each field beside its source region and missing or unreadable items flagged with a reason. Staff check and correct instead of retyping. The demo shows this workflow. It doesn't claim measured time savings.

### Insurer

- **Audience and setting:** Claims staff at a health insurer who handle the bills and receipts that insured persons submit themselves, mostly in tiers garant and for supplementary insurance.
- **Current workflow and problem:** Insured persons can photograph an invoice in the insurer's app or portal, or post it ([SWICA](https://www.swica.ch/en/private/services/aendern/rueckforderung)). Since 1 January 2026 the reimbursement slip carries a sheet of QR codes that a scanner or app can read, which replaces the earlier optical reading of the invoice form ([Forum Datenaustausch](https://www.forum-datenaustausch.ch/download_file/force/98830170-9225-457c-9c22-f20c52d3ed2e/517)). A vendor fact sheet describes the insurers' input as hybrid and fragmented, with manual sorting, scanning, and reading across several teams ([Swiss Post Solutions, 2022, vendor marketing](https://cms.spsglobal.com/sites/default/files/2022-12/FS_health%20insurance%20service_DE_130120.pdf)). The workshop input says photographed receipts from pharmacies, glasses shops, fitness studios, dentists, and foreign hospitals don't arrive as clean XML, and that a missing attachment or service dates that differ between invoice and claim form lead to a query and a delay. Volume, effort, the share of photographed claims, and the share that needs a query are assumptions to validate with insurer users.
- **Expected benefit:** Structured data from photos and scans, flags for missing attachments and mismatches between documents, a rule match against the policy terms, and a proposal or a drafted query that staff confirm or change. The demo claims no measured cost saving.

## Process flow

### Today, without AI

Hospital:

```mermaid
sequenceDiagram
    participant G as Referring GP practice
    participant A as Admissions office
    participant K as Hospital information system
    participant C as Clinical staff
    participant P as Patient
    G->>A: 1 Sends referral, lab sheet, medication plan by fax, post, email or HIN mail
    A->>A: 2 Sorts the pile, identifies each document, spots missing items
    Note over A: Friction H-F1, H-F3, H-F4
    A->>K: 3 Retypes patient, insurance and referral data
    Note over A,K: Friction H-F2
    opt Item missing or unreadable
        A-->>G: 4 Phones or writes to ask for the item
        Note over A,G: Friction H-F5
    end
    A->>C: 5 Passes the referral on for triage
    C->>A: 6 Decides urgency and the service to book
    A->>P: 7 Sends the appointment notice
```

1. The referring practice sends a referral letter, often with an external lab report, previous findings, and a medication plan. It uses the hospital's form or its own letter, by fax, post, email, or HIN mail.
2. Admissions staff sort the incoming pile and work out which page belongs to which document and which patient.
   - **Friction H-F1, many channels and formats.** Fillable PDF, fax, post, email, and HIN mail are all in use. Source-backed by the hospital pages linked above.
   - **Friction H-F3, bundled and rotated pages.** One fax or scan can hold several documents, and pages can be upside down. That this is frequent is an assumption to validate. That rotation and poor quality are a recognised scan problem is source-backed by the ClinOCR-Bench preprint.
   - **Friction H-F4, handwriting.** Registration forms can be filled in by hand. The workshop input names it. How often is an assumption to validate.
3. Staff type the patient, insurance, and referral data into the KIS.
   - **Friction H-F2, retyping.** The workshop input says this happens before an appointment can be made. The time it takes is an assumption to validate.
4. If something is missing or unreadable, staff contact the practice. **Friction H-F5, missing items are found late.** Assumption to validate.
5. Staff pass the referral to clinical staff for triage.
6. Clinical staff decide the urgency and which service or appointment fits.
7. Staff send the appointment notice.

Insurer:

```mermaid
sequenceDiagram
    participant V as Provider
    participant I as Insured person
    participant M as Mailroom or app inbox
    participant S as Claims staff
    participant Y as Claims system
    participant D as Medical service
    V->>I: 1 Issues invoice or receipt, the person pays first
    I->>M: 2 Photographs and uploads it in the app or portal, or posts it
    Note over I,M: Friction I-F1
    M->>M: 3 Opens, sorts, scans, identifies the document type
    M->>S: 4 Hands over scans and images
    S->>Y: 5 Reads each document and types the data in
    Note over S,Y: Friction I-F2, I-F3
    S->>S: 6 Checks completeness, consistency and policy terms
    opt Item missing or different
        S-->>I: 7 Sends a query
        Note over S,I: Friction I-F4
    end
    S->>D: 8 Passes medical reports on
    S->>I: 9 Decides payment or rejection and informs
```

1. The provider issues an invoice or receipt. Under tiers garant the insured person pays first.
2. The insured person photographs it in the insurer's app or portal, or sends it by post.
   - **Friction I-F1, photos and paper still arrive.** Source-backed: SWICA offers the app, portal, and post routes, and the vendor fact sheet lists letter, fax, email, app, and web portal as input channels. The QR-code sheet makes the structured invoice readable without AI, which narrows where AI helps (Forum Datenaustausch, SWICA).
3. The mailroom, or a vendor, opens, sorts, scans, and identifies the document type.
4. The scans and images go to claims staff.
5. Claims staff read each document and enter the data into the claims system.
   - **Friction I-F2, reading and typing receipts.** The workshop input names it, and the vendor fact sheet describes manual reading and transfer. The effort is an assumption to validate.
   - **Friction I-F3, foreign-language receipts.** Source-backed for one insurer: [CSS](https://www.css.ch/de/privatkunden/schnell-erledigt/selber-erledigen/melden/behandlung-ausland.html) asks for invoices in English, German, French, or Italian with itemised services. How other insurers handle other languages is an assumption to validate.
6. Staff check that the claim is complete, that the documents agree, and that the policy terms apply.
7. If something is missing or different, staff send a query. **Friction I-F4, queries and delay.** The workshop input names a missing attachment and differing service dates. How often it happens is an assumption to validate.
8. Medical reports go to the medical service. This routing is an assumption to validate.
9. Claims staff decide on payment or rejection and inform the insured person.

### With the demo

The demo replaces the sorting, reading, typing, and first checking. Everything after the person's decision stays outside the demo.

Hospital view:

```mermaid
flowchart TB
    H1["1 Upload the batch: scans, photos, email - Person"]
    H2["2 Store files, split PDFs into pages - Rule"]
    H3["3 Fix orientation, classify pages, split multi-document scans - AI"]
    H4["4 Extract fields with confidence and source region - AI"]
    H5["5 Group by patient, validate against the schema - Rule"]
    H6["6 Route by confidence and rules, with a reason - Rule"]
    H7["7 Staff check, correct, and confirm each record - Person"]
    H8["8 Confirmed record in the KIS stand-in - Rule"]
    H9["9 Clinical staff decide urgency and appointment - Person, outside the demo"]
    H1 --> H2 --> H3 --> H4 --> H5 --> H6 --> H7 --> H8 --> H9
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class H3,H4 ai
    class H2,H5,H6,H8 rule
    class H1,H7,H9 person
```

Insurer view:

```mermaid
flowchart TB
    I1["1 Upload receipts, invoices, forms: photos and PDFs - Person"]
    I2["2 Store files, split pages, decode QR codes - Rule"]
    I3["3 Classify, split, and group into claims - AI"]
    I4["4 Extract fields, translate foreign receipts - AI"]
    I5["5 Validate against the schema and the claim checklist - Rule"]
    I6["6 Compare documents, evaluate fictional policy rules - Rule"]
    I7["7 Route by confidence and rules, with a reason - Rule"]
    I8["8 Explain the rule match, draft the query - AI"]
    I9["9 Staff confirm, change, or reject the proposal, approve the query - Person"]
    I10["10 Payment or rejection - Person, outside the demo"]
    I1 --> I2 --> I3 --> I4 --> I5 --> I6 --> I7 --> I8 --> I9 --> I10
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class I3,I4,I8 ai
    class I2,I5,I6,I7 rule
    class I1,I9,I10 person
```

Blue steps are AI, grey steps are fixed rules, and green steps are people. Rule evaluation is deterministic on purpose, so the audience can see why an item went where it did. The AI reads, translates, explains, and drafts. It doesn't judge.

## Inputs, processing, and outputs

### Input

A synthetic batch per perspective. Each batch contains files, not clean data.

- **Hospital batch, 3 inbound items.** `scan_0412.pdf` is a 5-page fax-quality scan from a fictional practice that holds a referral letter (pages 1 and 2, page 2 upside down), a lab report (page 3), and a medication plan (pages 4 and 5). `anmeldung_foto.jpg` is a phone photo of a handwritten registration form, taken at an angle with a shadow. `mail_0413.eml` is an email with a photographed handwritten note.
- **Insurer batch, 4 claim items.** A fitness subscription receipt (photo), a Spanish receipt from a stay abroad (photo), a dental invoice PDF with a claim form, and a receipt in Thai (photo of faded thermal paper).
- **Formats.** The workshop input names PDF, multipage TIFF, JPG, PNG, HEIC, EML, and MSG. The demo uses PDF, JPG, PNG, and EML. The others need checking against the service limits of the chosen Azure service.
- **Scan problems the fixtures must contain.** Rotation by 180 degrees, skew, fax noise, low contrast, perspective and shadow from a phone, faded thermal print, handwriting, and several documents in one file.
- **Languages.** Hospital documents are in German. Insurer documents are in German, Spanish, and Thai. The demo's output language is the selected one.

Illustrative excerpt of the referral letter in `scan_0412.pdf`, shown as text (fictional):

```text
[fax header]  2026-12-14 08:12   Hausarztpraxis Beispiel   p. 1/5
An:        Demo Spital Nordstadt, Anmeldung Medizin
Betreff:   Zuweisung zur kardiologischen Abklärung
Patientin: Anna Muster, geb. 12.04.1961
Versicherung: Demo Krankenkasse AG / DEMO-0001
Dringlichkeit:  [ ] dringend   [ ] nicht dringend
Grund:     Belastungsdyspnoe seit 3 Wochen, Ursache unklar
Medikation: siehe Medikationsplan (Beilage)
Beilagen:  Laborbericht, Medikationsplan
Dr. med. Beat Beispiel, Hausarztpraxis Beispiel
```

Illustrative excerpt of the Spanish receipt (fictional):

```text
CLÍNICA DEMO COSTA                Factura 2026-0457
Fecha: 05/08/2026                 Paciente: Marco Beispiel
Consulta de urgencias ............ EUR 120,00
Radiografía de tobillo ........... EUR  92,40
TOTAL ............................ EUR 212,40
Pagado con tarjeta
```

### Processing

1. **Rule:** Each file is stored under a batch ID. PDFs are split into pages. Any QR code or barcode is decoded. In an optional case, a QR sheet that decodes to structured invoice data skips AI extraction, which shows where AI isn't needed (see Open questions).
2. **AI:** Each page's orientation is corrected. Each page is classified into a document class, and files that hold several documents are split into documents by page range. A page whose class confidence is below the configured value stays unclassified.
3. **AI:** The fields of the class's schema are extracted from printed text, handwriting, checkboxes, and tables. Each field gets a value, a confidence, and a source region. A field that can't be read gets no value.
4. **AI (insurer):** The language of a foreign receipt is detected and the receipt is translated into the selected language. The original text stays visible. If the language is outside the demo's configured list (German, French, Italian, English, Spanish) or detection is uncertain, the translation is marked unavailable.
5. **Rule:** Documents of one inbox item are grouped into a dossier when name and date of birth agree. The fields are normalised (dates to ISO format, amounts to decimals with a currency code) and validated against the schema: required fields present, types valid, formats valid. If an AHV number is present, a rule checks the 756 prefix, 13 digits, and the check digit.
6. **Rule (insurer):** Fields are compared across the documents of one claim, and the claim checklist and the fictional policy rules (below) are evaluated on the extracted values.
7. **Rule:** Each item is routed to a queue by the configured thresholds and the findings (below). Every route carries a reason code. Clear items are sorted to the top, and they still wait for a person.
8. **AI (insurer):** The AI writes a short explanation of the rule match in the selected language and drafts a query for missing or conflicting items.
9. **Person:** Staff check each item against its source region, correct or confirm it, and in the insurer view confirm, change, or reject the proposed outcome and approve or edit the query. All decisions are logged with the reviewer's role.

**Schema.** Derived for the demo from published clinic referral forms, such as that of the [Privatklinik Wyss](https://www.privatklinik-wyss.ch/media/4035/download/Station%C3%A4r_Zuweisung_1.5_20261118.pdf?v=16), and from the workshop input. It is a configuration file, not an official definition. The demo mirrors the structure of real documents and copies none.

| Class | Required fields | Other fields | Rule checks |
| --- | --- | --- | --- |
| Referral letter | Patient name, date of birth, insurer, referring practice, reason for referral, urgency as ticked by the referrer | Diagnosis, medication, requested service, date | Date of birth is a valid date. Exactly one urgency box is ticked. |
| Registration form | Name, date of birth, address, insurer, card number, signature present | Insurance class | Card number matches the placeholder pattern DEMO-nnnn. |
| Lab report, medication plan | Patient name, date of birth, at least one result row or one drug with dose | Report date, schedule | Name and date of birth agree with the other documents in the dossier. |
| Receipt or invoice | Provider, date, total amount, currency | Line items, language | Date is valid. Amount is a decimal. Currency is a known code. |
| Claim form | Name, policy, service date, attachments ticked | Claimed service | The service date equals the date on the invoice. |

**Routing.** The thresholds are demo configuration, to be tuned on the fixtures. They aren't a verified benchmark, and a confidence is not an accuracy. The illustrative values are: a field is `ok` at 0.85 or higher, `needs check` from 0.50 up to below 0.85, and `unreadable` below 0.50. A class confidence below 0.70 counts as unclassified.

| Queue | Rule that sends an item here | Who works it |
| --- | --- | --- |
| Ready to confirm | Class known, all required fields valid and `ok`, no conflict. | Admissions staff, claims staff |
| Needs check | At least one required field is `needs check`. The value is shown with its confidence. | Admissions staff, claims staff |
| Incomplete | A required field is missing or `unreadable`, or a required attachment is missing. No value is offered for an unreadable field. | Admissions staff, claims staff |
| Conflict | Values differ between documents, or a policy rule needs a judgement. | Claims staff |
| Manual sorting | Class unknown or below the class threshold, or language outside the configured list. No fields and no proposal are produced. | Admissions staff, claims staff |

**Fictional policy rules ("Demo Plus").** A configuration file, evaluated by rule code on the extracted values. They don't represent any real insurer's product, except that A-2 is the demo's version of the published conditions of one insurer ([CSS](https://www.css.ch/de/privatkunden/schnell-erledigt/selber-erledigen/melden/behandlung-ausland.html)).

| ID | Rule | Checked by rule | Left to staff |
| --- | --- | --- | --- |
| F-1 | Fitness: up to CHF 200 per calendar year, only at providers on the "Demo-Fit" list. | Provider on the list, date in the year, amount within the remaining limit. | Whether to reimburse. |
| D-1 | Dental: invoices above CHF 500 need a treatment plan. | Total above 500 and no treatment plan in the claim. | Whether the claim is covered. |
| A-1 | Treatment abroad: staff review emergency status and amount. | A foreign provider and currency. | Whether it was an emergency, and the amount. Under KVV Art. 36 para. 2 and 4 the cap is at most double the Swiss amount. |
| A-2 | A foreign invoice lists the services and shows the insured person's name and insured number. | Each of the three is present. | Whether to accept or to query. |
| X-1 | The service date on the invoice equals the date on the claim form. | The two normalised dates are equal. | Which date is right. |
| L-1 | A receipt's language is in the translation list, with enough confidence. | The detected language and its confidence. | Everything else, by manual review. |

Candidate Azure building blocks, to confirm against current documentation before implementation:

- **Azure Content Understanding in Foundry Tools**, a document analyzer. Its classifier supports `contentCategories` and `enableSegment` to classify pages and to split a file with several documents into page ranges. Field extraction with `estimateFieldSourceAndConfidence` returns a confidence and a source (page and position) per field. It reads handwriting in German, French, Italian, and Spanish and detects barcodes. Pages that mix two document types need the in-page segmentation, which is preview in the `2026-06-01-preview` API. The demo should stay on the generally available API where it can.
- **Azure Document Intelligence**, as an alternative for highly structured forms. The Learn guide suggests a Content Understanding custom analyzer for unstructured documents such as referral letters, and a Document Intelligence custom model for highly structured claim forms. Choose after testing both on the fixtures.
- **A language model in Microsoft Foundry** with structured output for the translation, the rule explanation, and the query draft.
- **Azure Blob Storage** for the synthetic files.
- **Region.** Take the location from parameters, never hard-code it. The Content Understanding region page lists no Swiss region at the time of writing. That doesn't affect synthetic data, but it matters for any real project (see Critique).

### Output

Each item has a review screen. The hospital view shows the fields beside the highlighted source region. An illustrative wireframe for Case H2:

```text
+----------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI needs review | Language: DE      |
+----------------------------------------------------------------------+
| Batch H-2026-12-14 | 3 files, 5 docs | Reviewer: admissions staff    |
+-----------------------------+----------------------------------------+
| Queue                       | Registration form (photo), page 1      |
| [ok]    H1 Referral letter  | +------------------------------------+ |
| [ok]    H1 Lab report       | | Name:     [Anna Muster]            | |
| [ok]    H1 Medication plan  | | Street:   [Musterweg 17?]          | |
| [check] H2 Registration  <  | | Card no.: [~~~~~~~~~~]             | |
| [sort]  H3 Unknown note     | +------------------------------------+ |
+-----------------------------+----------------------------------------+
| Field        Value           Conf.  State                            |
| Name         Anna Muster     0.96   ok                               |
| Street       Musterweg 17    0.72   needs check, see highlighted box |
| Card number  (not readable)  0.41   unreadable, type it from photo   |
| [Confirm record]   [Change class]   [Back to manual sorting]         |
+----------------------------------------------------------------------+
```

**Structured result.** Each document has this shape, which the frontend renders. The source is a page plus a polygon in relative page coordinates. The exact format depends on the chosen service.

```json
{
  "batchId": "H-2026-12-14",
  "file": "scan_0412.pdf",
  "documentId": "H1-doc1",
  "pages": [1, 2],
  "orientationCorrected": [{ "page": 2, "degrees": 180 }],
  "class": "referral_letter",
  "classConfidence": 0.97,
  "fields": [
    { "name": "patient_name", "value": "Anna Muster", "confidence": 0.96, "state": "ok",
      "source": { "page": 1, "polygon": [0.12, 0.31, 0.48, 0.31, 0.48, 0.34, 0.12, 0.34] } },
    { "name": "date_of_birth", "value": "1961-04-12", "confidence": 0.93, "state": "ok",
      "source": { "page": 1, "polygon": [0.50, 0.31, 0.72, 0.31, 0.72, 0.34, 0.50, 0.34] } },
    { "name": "urgency", "value": null, "confidence": null, "state": "missing",
      "reason": "Neither urgency box is ticked" }
  ],
  "findings": [
    { "rule": "exactly_one_urgency_box", "result": "missing", "field": "urgency" }
  ],
  "route": { "queue": "incomplete", "reason": "Required field urgency is missing" },
  "reviewState": "open"
}
```

**Insurer view.** A claim sheet with the two source regions side by side, the checklist result, the rule, the proposal, and the draft. It looks like this for Case I3:

```text
+----------------------------------------------------------------------+
| INSURER VIEW | Synthetic data | AI needs review | Language: EN       |
+----------------------------------------------------------------------+
| Claim I3 | Lena Probe | Demo Plus | Queue: Conflict | Role: claims   |
+-----------------------------+----------------------------------------+
| Invoice, page 1             | Claim form, page 1                     |
| +-------------------------+ | +------------------------------------+ |
| | Behandlungsdatum:       | | | Date of treatment:                 | |
| | [09.10.2026]            | | | [19.10.2026]                       | |
| +-------------------------+ | +------------------------------------+ |
| 2026-10-09   conf. 0.95     | 2026-10-19   conf. 0.91                |
+-----------------------------+----------------------------------------+
| [!] X-1  Dates differ: 2026-10-09 versus 2026-10-19                  |
| [!] D-1  Total CHF 640.00 is above CHF 500, treatment plan missing   |
| Proposed outcome: none. A query is proposed.                         |
+----------------------------------------------------------------------+
| Draft query (EN), editable, not sent                                 |
| "Dear Lena Probe, your invoice and your claim form show different    |
|  treatment dates, and we need the treatment plan ..."                |
| [Edit]   [Approve query, sending is simulated]                       |
+----------------------------------------------------------------------+
```

## Worked example

### Hospital

**Case H1, mixed referral scan.** The admissions office of the fictional Demo Spital Nordstadt uploads `scan_0412.pdf` for the patient Anna Muster. The AI turns page 2 by 180 degrees and splits the file into three documents.

| Pages | Class | Class confidence | Note |
| --- | --- | --- | --- |
| 1 and 2 | Referral letter | 0.97 | Page 2 was upside down. |
| 3 | Lab report | 0.94 | Name and date of birth agree with the letter. |
| 4 and 5 | Medication plan | 0.91 | One drug, "Examplol 25 mg" (fictional), once in the morning. |

From the referral letter the AI extracts the patient, birth date 1961-04-12, insurer Demo Krankenkasse AG / DEMO-0001, and the reason "Belastungsdyspnoe seit 3 Wochen". Both urgency boxes are empty. The rule marks the required field `urgency` as missing, and the letter goes to the Incomplete queue with that reason. The AI doesn't infer an urgency from the clinical text. The staff member sees the highlighted urgency line on page 1, confirms the other fields, and records that the urgency is missing. The staff member can ask the practice (outside the demo), and clinical staff decide the urgency and the appointment.

**Case H2, handwriting.** On the photo of the registration form, the name is read with confidence 0.96 and the street as "Musterweg 17" with 0.72, which is `needs check`. The card number is smudged and gets 0.41. The demo offers no value for it, flags it as `unreadable`, and highlights the region. The staff member compares the street with the photo, types the card number from the photo, and confirms the record. If the staff member can't read it either, the record stays in Incomplete.

**Case H3, the AI finds nothing.** The email `mail_0413.eml` has a photographed handwritten note. The AI reads part of the handwriting but can't assign a class (confidence 0.38 against a 0.70 threshold). It produces no fields and sends the item to Manual sorting with the reason "class unknown". A staff member reads the note and assigns a class or sets the item aside. The AI doesn't guess.

### Insurer

**Case I1, normal path.** Marco Beispiel uploads a photo of a fitness subscription receipt: Demo Fitness Nordstadt AG, annual subscription 2026, 2026-01-05, CHF 180.00. All fields have confidence 0.90 or higher. The provider is on the fictional "Demo-Fit" list. Rule F-1 allows up to CHF 200 per calendar year, and none is used so far. The proposal is "reimburse CHF 180.00 under rule F-1", and the item is in Ready to confirm. The claims staff member checks the receipt and confirms it. Without that confirmation, nothing counts as decided.

**Case I2, Spanish receipt.** Marco Beispiel also uploads the photo of the Spanish receipt (excerpt above). The AI detects Spanish and translates it into the selected language: emergency consultation EUR 120.00, ankle X-ray EUR 92.40, total EUR 212.40, paid by card. The original stays visible. The date "05/08/2026" is read as day first (Spanish locale) and normalised to 2026-08-05. Rule A-1 routes the claim to Conflict, because a foreign provider needs a judgement. Rule A-2 finds the services and the name, but no insured number, so that is listed as an open point. The proposal reads "forward for review as treatment abroad, amount and emergency status for staff". The staff member decides whether it was an emergency, sets the amount within the double-amount cap of KVV Art. 36, or queries the insured person. The AI makes none of these decisions.

**Case I3, conflicting dates and a missing attachment.** Lena Probe sends a dental invoice from the fictional Demo Zahnarztpraxis Beispiel (treatment date 09.10.2026, total CHF 640.00) and a claim form that says 19.10.2026. Only the invoice is ticked as an attachment. Rule X-1 finds the dates differ, and rule D-1 finds that the treatment plan required above CHF 500 is missing. The claim goes to Conflict with no proposed outcome. The demo shows both source regions side by side and drafts a query that asks which date is correct and asks for the treatment plan. The staff member edits and approves the query. Sending is simulated.

**Case I4, unsupported language.** A photo of a faded thermal receipt in Thai arrives. The language is outside the demo's configured list. The AI keeps the original, marks the translation as unavailable, and offers no proposed outcome. The item goes to Manual sorting with the reason "language not supported". A staff member handles it outside the demo, for example by asking the insured person for an invoice in a supported language, as some insurers do.

## Demo scope

- **Scenario:** Use fully fictional documents.
  1. Choose a language and the Hospital perspective. Upload the hospital batch and show the queue sorted by confidence, with one reason per item.
  2. Open Case H1. Show the turned page, the split into three documents with their classes, the fields beside their source regions, and the missing urgency. Confirm the record.
  3. Open Case H2. Show the handwriting fields with their confidence, the unreadable card number with no value offered, and the correction by the staff member.
  4. Open Case H3. Show that the AI reports "class unknown" and doesn't invent content.
  5. Switch to the Insurer perspective and upload the insurer batch. Open Case I1 and confirm the proposal. Open Case I2 and show the translation next to the original, the matching rule, and the proposal that staff confirm, change, or reject.
  6. Open Case I3. Show both source regions side by side, the missing attachment, and the draft query. Edit and approve it, and show that sending is simulated.
  7. Open Case I4 and show the hand-over to manual review.
  8. Switch back to the Hospital perspective and show the same open record. Switch the language and show that AI output follows it.
- **AI contribution:**
  - Correct orientation, classify, split multi-document scans, and extract printed text, handwriting, checkboxes, and tables, with a confidence and a source region per field.
  - Translate foreign-language receipts into the selected language. If the language is unsupported or detection is uncertain, keep the original, mark the translation as unavailable, and route the receipt to manual review without a proposed outcome.
  - Insurer: explain the matching fictional policy rule, propose an outcome from the rule result, flag mismatches and missing attachments against the checklist, and draft a query. A flag is neither a coverage commitment nor a rejection.
  - Route each item to a queue with a reason, for example low confidence, a missing field, an unknown class, or a rule that needs judgement.
  - The AI must not decide a payment, a rejection, or coverage. It must not judge whether treatment abroad was an emergency, set or change an urgency or an appointment, fill an unreadable or missing field by guessing, present a machine translation as official, or send anything.
- **Human oversight and limitations:**
  - Hospital admissions staff confirm every extracted record before it counts as entered. Clinical staff, not the demo, decide urgency and scheduling.
  - Insurer claims staff decide every payment or rejection and approve every query. The demo never pays or rejects automatically, even for high-confidence items. It may sort items by confidence so that staff can work through clear cases quickly. The workshop input's idea of letting items above a high confidence run through without a person is not part of this demo.
  - Each perspective uses its own synthetic documents. The demo doesn't transmit documents between the hospital and the insurer.
  - Coverage rules are fictional and don't represent any real insurer's products. Confidence thresholds are configuration, and a confidence isn't an accuracy.
  - What synthetic data can't show: how well the services read real fax noise, real handwriting, and the variety of real forms. The distorted fixtures prove that the workflow works. They say nothing about real accuracy or about how many items a real inbox would hand over.
  - Out of scope: writing to a real hospital information or claims system, sending letters to patients or insured persons, processing real email, tariff and price checks (see [UC-003](uc-003-invoice-tariff-check.md)), and extracting the cost-approval form itself (see UC-001).
- **Demo acceptance criteria:**
  - Each extracted field shows its value, confidence, and highlighted source region. Unreadable or missing fields are flagged and left empty rather than guessed.
  - In `scan_0412.pdf`, the upside-down page is corrected and the file is split into three documents with page ranges and classes. Staff can change a class.
  - Every failed schema or checklist rule is listed by name with the field it concerns.
  - Each item appears in a queue with a visible reason. Items with an unknown class or an unsupported language land in Manual sorting and carry no extracted fields or proposal.
  - The Spanish receipt is translated, and the original text stays visible. A receipt in an unsupported language goes to manual review with the reason shown and no proposed outcome.
  - In the insurer view, each proposed outcome names the fictional policy rule it is based on, and staff must confirm it before it counts. No item reaches a final state without a person's action.
  - For the claim with conflicting service dates, both values appear with their highlighted source regions, the missing attachment is named, and a draft query is offered. Nothing is sent until staff approve it, and sending is simulated.
  - Switching perspectives keeps the language and changes the content and the reviewer role together. Each perspective's open dossier, selected document, and unsaved review progress are restored when the presenter switches back. No document or extracted data from the other perspective appears.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - AI output follows the selected language (German, French, Italian, or English). The source documents stay in their original language.

## Synthetic data to prepare

Fixtures go in `data/synthetic/uc-004/`. All names, numbers, and organisations are fictional and recognisable as such. The documents mirror the structure of real documents and copy none. The fixtures contain no AHV numbers, because a number with a valid check digit could belong to a real person. They use placeholders such as DEMO-0001 for insurer and card numbers.

| Case | Purpose | Key content |
| --- | --- | --- |
| H1: mixed referral scan | Classification, splitting, rotation, a missing required field. | A 5-page fax-style PDF: referral letter (page 2 upside down, no urgency ticked), lab report, medication plan. |
| H2: handwritten form | Handwriting, `needs check`, `unreadable`. | A phone photo with perspective and shadow, a clear name, a doubtful street, a smudged card number. |
| H3: unclassifiable note | The AI finds nothing and hands over. | An email with a photographed handwritten note that fits no class. |
| I1: fitness receipt | The normal path with a rule match. | A clean receipt photo, provider on the "Demo-Fit" list, CHF 180.00. |
| I2: Spanish receipt | Translation, locale dates, a judgement left to staff. | A Spanish clinic receipt in EUR with a day-first date and no insured number. |
| I3: conflicting dates | Cross-document mismatch, missing attachment, drafted query. | A dental invoice (09.10.2026, CHF 640.00) and a claim form (19.10.2026) without a treatment plan. |
| I4: unsupported language | Hand-over for language. | A faded thermal receipt photo in Thai. |
| Shared | Configuration and tests. | The schema, the thresholds, the "Demo Plus" rule file, the expected result per case for automated tests, and the scripts that distort clean pages (rotation, skew, noise, shadow, fade). |

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 4 (PDF section 2)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 3 (document and benefit check)
- Related use cases: [UC-001](uc-001-cost-approval.md) (the cost-approval form that this intake only routes), [UC-003](uc-003-invoice-tariff-check.md) (structured outpatient invoices and tariff checks), [UC-007](uc-007-registry-deidentification-case-risk.md) (registry extraction and de-identification), and [UC-008](uc-008-case-file-policy-agent.md) (long case files).
- Azure design, to confirm before implementation:
  - Microsoft Learn: [Content Understanding document solutions](https://learn.microsoft.com/azure/ai-services/content-understanding/document/overview). Field extraction with confidence and grounding, handwriting, barcodes, and selection marks.
  - Microsoft Learn: [Content Understanding classification and segmentation](https://learn.microsoft.com/azure/ai-services/content-understanding/concepts/classifier). Classifying and splitting files that hold several documents, including the preview in-page segmentation.
  - Microsoft Learn: [Confidence, grounding, and labeled samples](https://learn.microsoft.com/azure/ai-services/content-understanding/document/analyzer-improvement). How confidence and source references are returned and used to route items to a person.
  - Microsoft Learn: [Language and region support](https://learn.microsoft.com/azure/ai-services/content-understanding/language-region-support). Languages for text and handwriting, and the region list.
  - Microsoft Learn: [Choose the right Foundry tool for document processing](https://learn.microsoft.com/azure/ai-services/content-understanding/choosing-right-ai-tool). When to use Content Understanding and when Document Intelligence.

### Process and rules

- Fedlex: [Health Insurance Act, KVG (SR 832.10)](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de). Read in the version of 1 July 2026. Art. 42 covers tiers garant, the detailed invoice, para. 3ter on electronic invoices (in force since 1 July 2026, with the nationwide standard still to be agreed), medical details only for the medical examiner, and no form for a claim.
- Fedlex: [Health Insurance Ordinance, KVV (SR 832.102)](https://www.fedlex.admin.ch/eli/cc/1995/3867_3867_3867/de). Read in the version of 1 August 2026. Art. 59 lists what an invoice must contain, including the card number and the AHV number. Art. 36 covers emergency treatment abroad.
- Fedlex: [Ordinance on the insured-person card, VVK (SR 832.105)](https://www.fedlex.admin.ch/eli/cc/2007/101/de). Art. 3 lists what the card shows, including the card identification number.
- Central Compensation Office (ZAS): [AHV number](https://www.zas.admin.ch/de/ahv-nummer-identifikator). The number has 13 digits, starts with 756, ends in a check digit, and is an administrative identifier for use only with a legal basis.
- Forum Datenaustausch: [Press release of 17 September 2025](https://www.forum-datenaustausch.ch/download_file/force/98830170-9225-457c-9c22-f20c52d3ed2e/517). The new billing standards and the reimbursement slip with a QR-code sheet from 1 January 2026, which replaces optical recognition of the invoice form.
- Forum Datenaustausch: [Changes to the forms, XML standard generalInvoice 5.0 (PDF, December 2024)](https://www.forum-datenaustausch.ch/application/files/3817/6414/3804/D_Anpassungen_Formulare_generalInvoice_5.0_20241209.pdf). The tiers garant forms, the barcode sheet with up to 12 QR codes, and the patient identification on the slip. It dates from 2024, so check it against the final standard.
- SWICA: [Claim receipts and TARDOC](https://www.swica.ch/en/private/services/change/claims/tardoc). The additional QR-code sheet since 1 January 2026, which the insured person scans with the insurer's app.
- CSS: [Report treatment abroad](https://www.css.ch/de/privatkunden/schnell-erledigt/selber-erledigen/melden/behandlung-ausland.html). One insurer's conditions for foreign invoices: language, itemised services, name and insured number, and no acceptance of a payment confirmation alone. It is one insurer, not a rule for all.
- Swiss Federal Office of Public Health: [Benefits abroad for insured persons resident in Switzerland](https://www.bag.admin.ch/de/leistungen-im-ausland-fuer-versicherte-mit-wohnsitz-in-der-schweiz). Coverage of treatment abroad depends on the country and the treatment, which is one reason why insurer staff decide every payment.
- Federal Data Protection and Information Commissioner: [Disclosure of patient data](https://www.edoeb.admin.ch/de/bekanntgabe-von-patientendaten). Health data are sensitive personal data, and only the data the recipient needs may be shared.
- Kantonsspital Winterthur: [Referral forms](https://www.ksw.ch/zuweisung/ueberweisung/anmeldeformulare/). Fillable PDF by email, or printed and sent by fax or post. One hospital, which shows the channels, not their share.
- Gesundheitszentrum Zürcher Oberland (GZO): [Referral forms](https://www.gzo.ch/zuweisung/zuweisungsformulare). Fillable form by email, or handwritten and faxed. Same limit.
- Privatklinik Wyss: [Inpatient referral form (PDF)](https://www.privatklinik-wyss.ch/media/4035/download/Station%C3%A4r_Zuweisung_1.5_20261118.pdf?v=16). The fields of one private psychiatric clinic's form, used only to derive the demo's field list.
- Health Info Net: [HIN mail](https://www.hin.ch/de/services/hin-mail/hin-mail.cfm). Encrypted email for the health sector, used to protect professional secrecy.
- HL7 Switzerland: [CH ORF, Order and Referral by Form (FHIR implementation guide, version 3.0.3)](https://fhir.ch/ig/ch-orf/3.0.3/en/index.html). The structured alternative to scanned referrals. It is a standard for trial use, and its adoption in hospitals is not verified.
- Swiss Federal Office of Public Health: [Electronic health record, milestones and news](https://www.bag.admin.ch/de/e-gd-meilensteine-und-aktuelles). The current patient record (EPD) stays in force. The new law (EGDG) passed the National Council on 14 September 2026, and the Council of States' committee began its deliberation on 21 October 2026. It is not yet law.

### Challenge and evidence

- SWICA: [Submitting invoices and claim receipts](https://www.swica.ch/en/private/services/aendern/rueckforderung). An example of a Swiss insurer accepting photographed invoices through its app, portal, or post.
- prio.swiss: [Invoice control: four billion francs saved for the insured (2026)](https://prio.swiss/fr/controle-des-factures-quatre-milliards-de-francs-deconomies-au-benefice-des-assures/). Swiss insurers check about 150 million medical invoices a year with automated checks and human review. The figure covers all invoices, not only photographed receipts, and it is reported by the industry.
- Swiss Post Solutions: [Health Insurance Services fact sheet (2022, PDF)](https://cms.spsglobal.com/sites/default/files/2022-12/FS_health%20insurance%20service_DE_130120.pdf). A vendor describes the mailroom and document input management it offers to Swiss health insurers, and names the channels and the core systems. It is marketing from 2022. It shows that the service is offered, not how many insurers use it.
- ePost: [Input management service](https://www.epost.ch/en/business-customers/input-management). A Swiss mail service that scans, extracts, and classifies incoming business mail. It is not health specific. It shows that plain scanning and classification are sold as a commodity.
- arXiv: [ClinOCR-Bench, a clinical scanned-document OCR benchmark (2026)](https://arxiv.org/abs/2607.03650). International preprint, not peer reviewed, with realistic-looking images that are free of patient data. It groups 384 scans into normal, handwriting, poor quality, rotation, tables, and mixed artefacts, and says that common scan artefacts undermine OCR performance. That is why the demo shows confidence and asks a person to check unclear fields. It isn't a measure of any Swiss document type.

## Critique

- Plain text extraction is a commodity. Vendors sell mailroom scanning and document classification, and the fact sheet and the ePost page above show it, but they don't show how many insurers outsource it (assumption to validate). A claims or IT expert will ask how this differs from the scanning vendor. Position the demo as the step behind the scanner: per-field confidence, validation, routing, and hand-over, not "OCR".
- The QR-code sheet and the electronic-invoice duty (KVG Art. 42 para. 3ter, in force since 1 July 2026) shrink the part of the insurer's inbox where AI is needed. Paper stays available on request and patients still photograph what they hold, so photos and scans won't disappear. What remains is photos, scans, handwriting, foreign receipts, and documents that aren't invoices. If the audience says most of its inbox is structured, the insurer demo loses relevance. Ask for the share early (see Open questions).
- The value is after extraction: confidence per field, translation, rule checks, mismatches between documents, and a queue with reasons. The mismatch check and the drafted query came from a second workshop. Show them, and don't stop at the extracted text.
- A confidence is not an accuracy. The workshop input's idea of straight-through processing above a high confidence conflicts with the rule that a person decides every payment. The Microsoft documentation itself promotes automation above a threshold. Keep the demo's thresholds as configuration, sort by confidence, and never skip the person. On synthetic data, confidence values say nothing about real accuracy.
- The hospital perspective is weaker than the insurer's. The referral field list is derived from clinic forms, real letters are free text, and hospitals may already receive referrals through forms or portals (assumption to validate). Make the hospital task real: splitting a fax bundle, matching documents to a patient, and finding the missing item, not only reading text. Structured alternatives such as CH ORF and the electronic patient record may reduce paper over time, but their use for referrals is not verified.
- The synthetic scans are distorted clean pages. Real fax noise, doctors' handwriting, and the variety of forms are harder. Use realistic handwriting and poor photos, because clean scans make the demo look trivial, and say plainly that the result isn't an accuracy claim.
- Machine translation helps staff read a foreign receipt, but it isn't a certified translation, and medical terms can be mistranslated. One insurer requires invoices in English, German, French, or Italian anyway, so the translation may not change what that insurer accepts.
- A real deployment would send health data to a cloud service. Professional secrecy (see the primer) and data protection rules apply, and the Content Understanding region page lists no Swiss region at the time of writing. Hospital IT experts will raise this at once, so have an answer on data location, even though the demo uses synthetic data only.
- Overlaps. UC-001 handles the cost-approval request, and this intake only recognises and routes it. UC-003 checks structured outpatient invoices and tariffs, and this demo stops at reading and routing, so it must not drift into tariff checks. UC-007 and UC-008 also read documents, with different goals (de-identification, long case files).

## Open questions

- Which share of an insurer's inbox is photographs and paper, and which share arrives as QR-code sheet or XML? What do hospitals receive by fax, post, email, HIN mail, and portal?
- Who does intake in a hospital (admissions, clinic secretariats), and is retyping into the KIS really the main cost, or is it matching to a patient and chasing missing items?
- Which fields does a hospital need before it can book an appointment? The demo's field list is derived from clinic forms, not official.
- Would insurers put this step between their scanning vendor and the claims system? Which claims systems and interfaces matter?
- How do insurers treat foreign receipts in other languages? Do they translate, ask for a translation, or reject?
- Where should medical reports and cost-approval requests go in an insurer's inbox, and who may open them?
- Is the electronic patient record or CH ORF used for referrals in the target hospitals?
- Should one case show the decoding of a QR-code sheet by rule, to show where AI isn't needed? It needs a synthetic QR sheet, because the real XML standard isn't modelled.
- Should one case validate an AHV number, with a deliberately invalid fixture number, to show the check-digit rule?
- Which confidence thresholds would staff trust, and should the demo let the audience move them?
