# UC-003: Outpatient invoice and tariff check

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 6/10. The outpatient tariff changed on 1 January 2026 and returned invoices cost both sides effort, but most checks are fixed rules that insurers and software vendors already run, so the AI adds less here than in other use cases.

## At a glance

When a Swiss hospital outpatient clinic or doctor's practice treats a patient, it sends an electronic invoice (an XML file) to the patient's health insurer. The invoice lists every billed service as a line with a tariff code, a quantity and a price. Since 1 January 2026 two tariffs apply, TARDOC for single services and ambulatory flat rates for whole treatments, and their rules sit in a German text column of an Excel catalog: how often a code may be billed per visit, which codes may not be combined, and that a flat rate and single services must not be mixed in one treatment. If an invoice breaks a rule, the insurer returns it, and the hospital's billing specialist has to find the cause from a message code, while the insurer's invoice examiner handles every invoice that fails the automatic checks, which costs both sides time. The demo applies a small, fixed set of these rules to synthetic invoices and uses AI only to explain each finding in four languages and to draft a correction request, and a person decides every correction and every payment.

| | |
| --- | --- |
| **Input** | A synthetic outpatient invoice as an XML file in the Forum Datenaustausch format (generalInvoiceRequest 5.0) with 1 to 4 service lines, plus a catalog extract with the official rule text for the billed codes. In the hospital view, a short synthetic treatment note. |
| **AI step** | Fixed code first validates the invoice and applies nine rules. The AI then explains each finding in the selected language, cites the rule source and the invoice line, and suggests a fix taken from the rule text. In the hospital view it also compares the billed quantities with the treatment note. In the insurer view it drafts a correction request. |
| **Output** | Hospital: a findings list per invoice line with explanation and suggested fix. Insurer: the same findings as an intake result, plus a draft message to the hospital. |
| **Person decides** | The hospital billing specialist decides every correction. The insurer's invoice examiner reviews and sends the draft message. The insurer decides on payment. The AI never decides to pay or reject, never changes or sends an invoice, and never chooses a tariff or a tariff code. |
| **What we build** | A demo with five synthetic invoices (cases A to E) and nine fixed rules (R1 to R9): in the hospital view, findings per invoice line with an AI explanation and suggested fix that the billing specialist accepts, rejects or sends to the physician, and in the insurer view of Case C, the same findings as an intake result plus a draft correction request, in German, French, Italian or English. |

### Auf einen Blick (Deutsch)

Wenn eine ambulante Klinik eines Schweizer Spitals oder eine Arztpraxis eine Patientin oder einen Patienten behandelt, sendet sie dem Krankenversicherer eine elektronische Rechnung als XML-Datei, in der jede verrechnete Leistung als Zeile mit Tarifcode, Menge und Preis steht. Seit dem 1. Januar 2026 gelten zwei Tarife, TARDOC für Einzelleistungen und ambulante Pauschalen für ganze Behandlungen, und ihre Regeln stehen in einer deutschsprachigen Textspalte eines Excel-Katalogs: wie oft ein Code pro Sitzung verrechnet werden darf, welche Codes sich nicht kombinieren lassen und dass eine Pauschale und Einzelleistungen nicht in derselben Behandlung vorkommen dürfen. Verletzt eine Rechnung eine Regel, weist der Versicherer sie zurück, und die Fakturistin oder der Fakturist des Spitals muss die Ursache anhand eines Fehlercodes suchen, während die Rechnungsprüferin oder der Rechnungsprüfer des Versicherers jede Rechnung bearbeitet, die die automatischen Prüfungen nicht besteht. Die Demo wendet wenige feste Regeln auf synthetische Rechnungen an und nutzt KI nur, um jeden Hinweis in vier Sprachen zu erklären und eine Korrekturanfrage zu entwerfen. Jede Korrektur und jede Zahlung entscheidet ein Mensch.

| | |
| --- | --- |
| **Eingabe** | Eine synthetische ambulante Rechnung als XML-Datei im Format des Forum Datenaustausch (generalInvoiceRequest 5.0) mit 1 bis 4 Leistungszeilen und ein Katalogauszug mit dem offiziellen Regeltext der verrechneten Codes. In der Spitalsicht kommt eine kurze synthetische Behandlungsnotiz hinzu. |
| **KI-Schritt** | Fester Code validiert zuerst die Rechnung und wendet neun Regeln an. Die KI erklärt danach jeden Hinweis in der gewählten Sprache, nennt die Regelquelle und die Rechnungszeile und schlägt eine Korrektur vor, die dem Regeltext entnommen ist. In der Spitalsicht vergleicht sie zusätzlich die verrechneten Mengen mit der Behandlungsnotiz. In der Versicherersicht entwirft sie eine Korrekturanfrage. |
| **Ergebnis** | Spital: eine Liste der Hinweise pro Rechnungszeile mit Erklärung und Korrekturvorschlag. Versicherer: dieselben Hinweise als Ergebnis der Eingangsprüfung sowie ein Nachrichtenentwurf an das Spital. |
| **Entscheidung durch Menschen** | Die Fakturistin oder der Fakturist des Spitals entscheidet über jede Korrektur. Die Rechnungsprüferin oder der Rechnungsprüfer des Versicherers prüft den Entwurf und versendet ihn, und der Versicherer entscheidet über die Zahlung. Die KI entscheidet nie über Zahlung oder Ablehnung, ändert oder versendet keine Rechnung und wählt weder einen Tarif noch einen Tarifcode. |
| **Was wir bauen** | Eine Demo mit fünf synthetischen Rechnungen (Fälle A bis E) und neun festen Regeln (R1 bis R9): In der Spitalsicht Hinweise pro Rechnungszeile mit KI-Erklärung und Korrekturvorschlag, die die Fakturistin oder der Fakturist annimmt, ablehnt oder an die Ärztin oder den Arzt weitergibt, in der Versicherersicht von Fall C dieselben Hinweise als Ergebnis der Eingangsprüfung samt Entwurf einer Korrekturanfrage, in Deutsch, Französisch, Italienisch oder Englisch. |

## Key terms

For hub-wide terms such as tiers garant, tiers payant, KVG and the roles of insurers and hospitals, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md). This table covers the terms this spec uses, including the German terms, abbreviations and institutions that appear in its examples, rules and sources.

| Term | Meaning |
| --- | --- |
| TARDOC | The single-service outpatient tariff in force since 1 January 2026. Together with the ambulatory flat rates it replaces TARMED. Catalog 1.4c has 1,388 positions (own count). |
| Ambulatory flat rate (ambulante Pauschale) | A fixed price for a whole treatment of a certain type, such as a cataract operation, in force since 1 January 2026. Catalog 1.1c has 314 entries (own count). |
| TARMED | The single-service outpatient tariff that applied until 31 December 2025. |
| Tariff position (Tarifposition), tariff code | One entry of a tariff, with a code such as AA.00.0010, a name, a price in tariff points and rules. An invoice line bills one position. In the examples, AA.00 is the chapter Ärztliche allgemeine Grundleistungen (general physician basic services) and AA.10 holds the telemedicine basic services. C02.15C is a flat rate and C02.CN.0040 an LKAAT service. |
| Position names in the examples | German catalog names: Ärztliche Konsultation, erste 5 Min. (AA.00.0010) is the physician consultation, first 5 minutes. + Ärztliche Konsultation, jede weitere 1 Min. (AA.00.0020) is each further minute, billed on top of the first. Vor- und Nachbesprechung diagnostischer/therapeutischer Eingriffe mit Patienten, pro 1 Min. (AA.00.0060) is the discussion with the patient before and after a diagnostic or therapeutic procedure, per minute. |
| Rule text (German rule column of the catalog) | The catalog states each position's rules in German, for example "<= 15 Mal pro Sitzung" (at most 15 times per session), "<= 60 Mal pro 90 Tage" (at most 60 times per 90 days), "Nicht kumulierbar mit" (not cumulable with) and "Zuschlag zu" (surcharge to). The demo keeps this wording in the field `ruleTextDe`. |
| Quantity limit (Mengenbeschränkung; the catalog says Mengenlimitation) | A rule that caps how often a position may be billed, for example "at most 15 times per session" or "at most 60 times per 90 days". Limits count per session unless they name a time period. |
| Not cumulable (nicht kumulierbar, Kumulationsverbot) | Two positions that must not be billed in the same session. |
| Surcharge (Zuschlag) | A position billed only together with its main position, for example each further minute (AA.00.0020) belongs to AA.00.0010. The XML line names it with `ref_code`. |
| Session (Sitzung) | One period of work with a patient for which services are recorded. Each line carries a session number. Limits such as "at most 15 times per session" count within a session. |
| Ambulatory treatment (ambulante Behandlung) | A tariff concept. Contacts of the same patient with the same provider on the same day whose diagnoses fall in the same diagnosis group form one treatment (Anhang B, chapter 5). It is not the same as the `treatment` element of the XML file. |
| Grouping (Gruppierung), grouper | Software that decides, from the diagnosis and the recorded services, whether a treatment is billed with a flat rate or with single services, and which flat rate. A person cannot force the result (Anhang B, chapter 8). |
| LKAAT (Leistungskatalog ambulante Arzttarife) | The OAAT catalog that describes what was done. Grouping reads it. |
| Trigger position (Triggerposition) | An LKAAT service marked as type P. If a treatment contains one, it is billed with a flat rate only. |
| TMA line | A line with tariff type TMA and amount CHF 0.00 that lists an LKAAT service belonging to a flat-rate treatment, so the insurer can see what was done. |
| Tariff type (Tariftyp) | A code on each XML service line that names the tariff it belongs to. The example uses 007 for TARDOC lines. TMA marks the zero-amount lines of a flat-rate treatment. |
| Tariff point (Taxpunkt), tariff point value (Taxpunktwert) | The price in CHF is the points times the point value. The point value is agreed in separate tariff contracts (OAAT, Anhang H). The demo uses a fictional CHF 0.80. |
| Physician part (AL, ärztliche Leistung), infrastructure and staff part (IPL, Infrastruktur und/oder Personalleistung) | The two parts of a TARDOC position, each in tariff points. In the XML, the attributes ending in `_mt` carry the AL part and those ending in `_tt` the IPL part, as in the official samples. |
| Electronic invoice (XML file, generalInvoiceRequest) | The invoice a provider sends to the insurer. XML (Extensible Markup Language) is a text format with tagged elements. generalInvoiceRequest is the name of the Forum Datenaustausch message for an invoice, here in version 5.0. |
| Invoice response (Rechnungsantwort, generalInvoiceResponse) | The insurer's electronic answer to an invoice, defined by FD: accepted, pending (needs more information) or rejected, with message codes and the affected line. |
| Forum Datenaustausch (FD) | The Swiss association that maintains XML standards for electronic invoices. The current version is 5.0. |
| XML schema (XSD) | A technical file (XML Schema Definition) that defines which elements and attributes an XML invoice may contain. Checking against it is rule R1. |
| OAAT (OAAT AG, Organisation ambulante Arzttarife) | The company that maintains TARDOC, the flat rates, the catalogs and the tariff rules. It is owned by the associations of hospitals, physicians, insurers, accident insurers and the cantons. |
| Annex (Anhang A1, A2, B, C, H) | The annexes to the OAAT tariff structure contract. A1 is the flat-rate catalog, A2 the TARDOC catalog, B the Anwendungsmodalitäten (application modalities, with the definitions of session and treatment), C the Richtlinien für die ambulante Leistungserfassung (guidelines for outpatient service recording) and H the Rechnungsstellung (invoicing and data exchange). |
| General interpretation (Generelle Interpretation, GI-15, GI-17) | General rules of the TARDOC catalog. GI-15: quantity limits count per session, and limits per time unit count per provider and roll across the year end. GI-17: if a position says "per side", the treated side must be documented. |
| Catalog version, revision (Revision 2027) | The catalogs carry version numbers (TARDOC 1.4c, flat rates 1.1c, LKAAT 1.0c) and are valid for treatments in a given year. The first regular revision (TARDOC 1.5, flat rates 1.2, LKAAT 1.1) applies from 1 January 2027. OAAT also publishes technical updates between revisions, for example on 2 April 2026. |
| TarifMatcher | The OAAT software library for grouping, code mapping and tariff rule checks. Its casemaster applies the definition of an ambulatory treatment to recorded sessions, its grouper assigns the flat rate and its mapper maps LKAAT services to TARDOC and applies the rules decidable within a session. It sits in a registration-protected area. Its licence terms are unknown (assumption to validate). |
| Tiers garant, tiers payant, tiers soldant | Who owes the provider. Tiers garant: the patient pays and claims the amount back from the insurer. Tiers payant: the insurer pays the provider directly. Tiers soldant: the insurer pays a part and the rest is billed to the patient. Tiers soldant is new in the XML standard 5.0. |
| Return slip (Rückforderungsbeleg) | The document an insured person receives with the invoice under tiers garant, to claim the amount back from the insurer. |
| Billing specialist (Fakturistin, Fakturist) | Hospital staff who prepare and send invoices. The job title is an assumption to validate. |
| Invoice examiner (Rechnungsprüferin, Rechnungsprüfer) | Insurer staff who review invoices that automatic checks do not pass. The job title is an assumption to validate. |
| Medical examiner (Vertrauensarzt, Vertrauensärztin) | A physician at the insurer. A provider may give medical details only to this person (KVG Art. 42 para. 5). |
| Finding (Hinweis), demo rule (R1 to R9) | Demo term: the statement of one rule about one invoice line, with its source. R1 to R9 are the demo's own rule IDs, derived from the official documents. They are not official rule numbers. |
| ICD-10-GM, Tessiner Code | Two ways to code a diagnosis on an outpatient invoice. ICD-10-GM is the German modification of the International Classification of Diseases, 10th revision. The Tessiner Code is an older Swiss code of a capital letter and a number that is much coarser than ICD-10-GM. The OAAT neither publishes nor develops it. The demo uses ICD-10-GM only. |
| Example diagnosis codes (J06.9, H25.1, K40.90) | J06.9 is an acute infection of the upper airways, not further specified. H25.1 is a senile nuclear cataract, the lens clouding of old age. K40.90 is a one-sided or side-unspecified inguinal hernia (groin hernia) without incarceration or gangrene, not stated as a recurrence. The demo does not check codes against the ICD-10-GM edition. |
| GLN | Global Location Number, a 13-digit identifier used for providers, physicians and insurers on invoices. Each line carries the GLN of the executing physician (`provider_id`) and of the responsible physician (`responsible_id`). |
| QR-bill (QR-Rechnung) | The Swiss payment slip with a QR code, part of the invoice file. |
| Intermediary, MediData | An optional service provider between sender and insurer, named by the XML element `via`. MediData is a Swiss provider of electronic data exchange in healthcare and an example the spec could not confirm for this role. |
| KVG, KVV, Art. (Artikel), para. (Absatz) | KVG (Krankenversicherungsgesetz) is the Health Insurance Act and KVV (Krankenversicherungsverordnung) its ordinance, both published on Fedlex, the federal government's platform for federal law. "KVG Art. 42 para. 5" is Artikel 42, Absatz 5. |
| Basic insurance (obligatorische Krankenpflegeversicherung, OKP, Grundversicherung) | The compulsory health insurance every resident must have, regulated by the KVG. |
| Health insurer (Krankenversicherer, Krankenkasse) | An organisation that offers basic insurance and pays the bills. The primer describes the insurer's role. |
| Federal Council (Bundesrat), Federal Office of Public Health (Bundesamt für Gesundheit, BAG) | The Federal Council is the Swiss federal government and approves the tariff structure. The BAG is the federal health office, which publishes the press releases cited here. |
| Suva (Schweizerische Unfallversicherungsanstalt) | The Swiss national accident insurer. Its figures on invoice checks (accident insurance, not basic insurance) are the evidence cited here. |
| santésuisse, tarifsuisse | santésuisse is an association of Swiss health insurers. tarifsuisse is the tariff company of its group. Since 2025 prio.swiss is the insurers' umbrella for tariff matters. |
| FMH (Foederatio Medicorum Helveticorum) | The Swiss medical association. |
| SRF (Schweizer Radio und Fernsehen), Kassensturz, Espresso | SRF is the Swiss public broadcaster. Kassensturz and Espresso are its consumer programmes. |
| Canton (Kanton), ZH | One of the 26 Swiss states. ZH is the abbreviation of the canton of Zurich, used in the XML example. |
| Placeholder names (Muster, Beispiel), Demo Krankenkasse AG, Demo Spital Nordstadt | Muster means sample and Beispiel means example, so Anna Muster, Bruno Beispiel, Dario Demo and Elena Beispiel are invented patients. Krankenkasse is a health insurer, Spital a hospital, and AG (Aktiengesellschaft) a public limited company. |
| CHF, JSON, DE, EN | CHF (Swiss franc) is the currency. JSON (JavaScript Object Notation) is a text format for structured data, used for the catalog extract and the findings. DE and EN are the language codes for German and English on the wireframes and in the data. |

## Actors and data

### Actors

```mermaid
flowchart LR
    P["Patient"]
    D["Treating physician"]
    B["Billing specialist"]
    X["Intermediary, optional"]
    I["Insurer intake"]
    E["Invoice examiner"]
    M["Medical examiner"]
    O["OAAT: tariff catalogs and rules"]
    F["Forum Datenaustausch: XML standard"]
    D -->|"records services and diagnosis"| B
    B -->|"XML invoice"| X
    X -->|"forwards"| I
    B -->|"invoice or invoice copy"| P
    I -->|"unclear cases"| E
    E -->|"medical questions"| M
    I -->|"invoice response"| B
    O -.->|"publishes catalogs"| B
    O -.->|"publishes catalogs"| I
    F -.->|"defines the format"| B
    F -.->|"defines the format"| I
```

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Patient | Insured person | Receives treatment. Under tiers payant gets a copy of the invoice. Under tiers garant gets the invoice and the return slip, pays, and claims the amount back from the insurer. | Appears only as fictional data. |
| Treating physician | Hospital | Records the services and the diagnosis, and is responsible for the documentation (OAAT, Anhang C). Answers questions from billing. | Hospital view: named as the person billing asks when documentation is unclear. Not shown as a user. |
| Billing specialist | Hospital | Builds, checks and sends the invoice, and handles the insurer's response. How the work is split between staff and billing software is an assumption to validate. | Hospital view: reads the findings and accepts or rejects each fix. |
| Intermediary | Service provider | Optional hop between sender and insurer. The XML format has a `via` element for it. Naming a specific provider is not confirmed. | Not shown. |
| Insurer intake | Insurer | Receives the XML, runs automatic checks and answers with accepted, pending or rejected. Suva, the Swiss national accident insurer, reports that 75% of its invoices are processed automatically. | Insurer view: its checks are shown as the rule findings. |
| Invoice examiner | Insurer | Reviews the invoices that do not pass automatically and contacts the hospital. The role is an assumption to validate. | Insurer view: reads findings, edits and sends the draft message. |
| Medical examiner | Insurer (medical service) | Receives medical details the provider discloses only to this person, and answers medical questions on an invoice. | Not shown. |
| Insurer payment | Insurer | Pays the provider under tiers payant, or reimburses the patient under tiers garant. | Not shown. |
| OAAT | Tariff organisation | Publishes the tariff catalogs, the rules, the invoicing annex and the TarifMatcher. | Not shown. Its published catalogs are the source of the demo rules. |
| Forum Datenaustausch | Association | Publishes the XML standard for invoices and responses. | Not shown. Its schema is rule R1. |
| Federal Council, Federal Office of Public Health (BAG) | Authorities | Approve the tariff structure and its adjustments. | Not shown. |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Electronic invoice | XML, FD standard 5.0 (generalInvoiceRequest) | Billing specialist, to the insurer (optionally via an intermediary) | Sender and receiver, tiers type, provider, insurer, patient, law (KVG), one `treatment` with date range, canton, reason and diagnosis, and the service lines. Each line has a record ID, date, tariff type, code, session, quantity, points per part with factor and amount, and the GLN of the executing and the responsible physician. A QR-bill is part of the file. |
| Invoice copy or return slip | PDF or paper | Provider, to the patient | The patient's view of the invoice. Not modelled in the demo. |
| Invoice response | XML, FD standard 5.0 (generalInvoiceResponse) | Insurer, to the billing specialist | Accepted, pending or rejected. Pending and rejected carry an explanation text and error elements with a message code, text, the wrong value, the valid value and the line's record ID. |
| Tariff catalogs | Excel files by OAAT | OAAT, to everyone | TARDOC catalog 1.4c (positions, AL and IPL points, rule text in German), flat-rate catalog 1.1c, LKAAT 1.0c. Valid for treatments in 2026. |
| Treatment note | Free text | Treating physician, inside the hospital | Demo only, hospital view. It describes the visit, for example its duration. It is medical information and never reaches the insurer's invoice examiner in the demo. |
| Finding | JSON | Demo only | The result of one rule on one line, with source, explanation, suggested fix and review state. |

```mermaid
erDiagram
    INVOICE ||--|| TREATMENT : "has one"
    TREATMENT ||--o{ DIAGNOSIS : "states"
    INVOICE ||--|{ SERVICE_LINE : "lists"
    SERVICE_LINE }o--|| CATALOG_ENTRY : "refers to by code"
    CATALOG_ENTRY ||--o{ RULE : "carries"
    INVOICE ||--o{ RESPONSE : "is answered by"
    RESPONSE ||--o{ MESSAGE : "contains"
    MESSAGE }o--o| SERVICE_LINE : "points to by record_id"
    RULE ||--o{ FINDING : "produces"
    SERVICE_LINE ||--o{ FINDING : "is subject of"
```

`FINDING` exists only in the demo. `RULE` is the demo's structured version of the rule text in the catalog. An invoice has exactly one `treatment` element, which holds the date range, the reason and the diagnosis. The tariff term "ambulatory treatment" (see Key terms) is a different thing.

## Workflow and value

### Hospital

- **Audience and setting:** Billing specialists of a hospital's outpatient clinics, who turn the recorded services of each treatment into an electronic invoice and send it, usually from the billing module of the hospital information system (assumption to validate). The check runs on the invoice draft just before it is sent. Treating physicians answer questions about what was done.
- **Current workflow and problem:** The billing software builds the invoice from what physicians record. Since 1 January 2026 the tariff has new positions, the flat rates, and new required invoice fields (OAAT, Anhang H). The rules sit in a German text column of an Excel catalog. In catalog 1.4c about 900 of 1,388 positions have a quantity limit per session and about 970 carry a "not cumulable" rule (own count of the published file, not an official statistic). If the insurer returns an invoice, the billing specialist must find the cause from a message code and text, correct the invoice and send it again. Returns are common enough to matter: Suva returned 10.4% of the invoices it checked in 2025 (accident insurance, mostly before TARDOC, and mostly for reasons that are not tariff rules). How often TARDOC invoices are returned and why is not known from the sources used here. Validate it with billing teams.
- **Expected benefit:** Find rule violations before the invoice leaves the hospital, and explain each one in the user's language with the rule text and a suggested fix, so the billing specialist doesn't have to open the catalog. We would tell by letting billing specialists work through the synthetic cases and asking whether they understood cause and fix without the catalog. The demo makes no claim about fewer returns or time saved.

### Insurer

- **Audience and setting:** Invoice examiners in the insurer's benefits department, who handle the outpatient invoices that automatic intake checks don't pass. Whether this is one team or several differs per insurer (assumption to validate).
- **Current workflow and problem:** Intake validates the XML, applies automatic checks and answers with accepted, pending or rejected. Pending and rejected answers carry message codes, a text and the affected line (FD response format). Suva processes 75% of its invoices automatically, so people see the rest. That an examiner must interpret a code and explain it to the hospital, in the hospital's language, is an assumption to validate. For a flat rate an objection always applies to the whole flat rate (OAAT, Anhang H), so one doubtful line holds up payment of the whole amount.
- **Expected benefit:** Show the examiner the same findings in plain language with the rule source, and a draft correction request to review. The demo doesn't claim fewer examiner hours or fewer returns.

## Process flow

### Today, without AI

```mermaid
sequenceDiagram
    participant D as Treating physician
    participant B as Billing specialist
    participant X as Intermediary, optional
    participant I as Insurer intake
    participant E as Invoice examiner
    participant P as Patient
    D->>B: 1 Records services, quantities and diagnosis
    B->>B: 2 Builds the XML invoice with the billing software
    Note over B: Friction F1, F2 and F7
    B->>X: 3 Sends the invoice
    X->>I: 3 Forwards it
    B-->>P: 4 Sends a copy (tiers payant) or the invoice (tiers garant)
    I->>I: 5 Runs the automatic checks
    Note over I: Friction F3
    alt Passes
        I-->>B: 6 Response accepted
    else Problem or doubt
        I->>E: 6 Hands the invoice to an examiner
        E-->>B: 7 Response pending or rejected, with codes and text
        Note over B,E: Friction F4 and F5
        B->>B: 8 Finds the cause and corrects
        Note over B: Friction F6
        B->>I: 9 Sends the corrected invoice
    end
    I-->>B: 10 Payment follows, tiers payant: insurer pays the provider
```

1. The treating physician records the services, their quantities and the diagnosis in the hospital information system.
2. The billing software, with the billing specialist, builds the XML invoice from these records, using the tariff catalog version valid for the treatment date.
3. The invoice is sent to the insurer, directly or through an intermediary.
4. Under tiers payant the provider gives the patient a copy of the invoice unprompted (KVG Art. 42 para. 3). Under tiers garant the patient receives the invoice and the return slip, pays, and claims the amount back.
5. The insurer's intake validates the file and runs automatic checks.
6. If the checks pass, the invoice is accepted. If not, or in doubt, the invoice goes to an examiner (assumption).
7. The insurer answers pending or rejected, with message codes and text. For medical questions it may ask for more information (KVG Art. 42 para. 4), which the provider can give to the medical examiner only (para. 5).
8. The billing specialist finds the cause and corrects the invoice.
9. The corrected invoice is sent again.
10. The undisputed part is normally paid within 30 days. An objection must be justified and interrupts the deadline for the disputed part (OAAT, Anhang H).

**Friction points.** Each one is either backed by a source or marked as an assumption.

- **F1, new tariff and new invoice fields since 1 January 2026.** Source-backed: press releases of the Federal Office of Public Health (BAG) and OAAT Anhang H. santésuisse's annual report says preparation happened under time pressure, and SRF reports errors in the new system.
- **F2, rules are in a German text column of an Excel catalog.** The catalog is source-backed. That reading it costs real effort is an assumption to validate.
- **F3, the insurer's answer is a code and a short text.** The response format is source-backed. Whether staff understand it without help is an assumption to validate.
- **F4, a return costs both sides a round trip.** Suva returned 297,000 of 2.9 million checked invoices (10.4%) in 2025. Source-backed, but it covers accident insurance, mostly before TARDOC, and the reasons named are duplicates, wrongly billed or non-insured services, closed cases and services not rendered.
- **F5, a flat-rate objection applies to the whole flat rate.** Source-backed (Anhang H). So a doubt about one line delays the whole amount.
- **F6, limits over a period need billing history.** Source-backed: the TARDOC general interpretation GI-15 says limits per time unit count per provider and roll across the year end. One invoice cannot show them.
- **F7, versions drift.** Source-backed: OAAT published a technical update on 2 April 2026 and a first regular revision that applies from 1 January 2027.

### With the demo

The demo changes steps 5 to 8 only. Everything else stays outside the demo.

```mermaid
flowchart TB
    subgraph HOSP["Hospital view"]
        H1["1 Open a synthetic invoice draft - Person"]
        H2["2 Validate against the XML schema - Rule"]
        H3["3 Check lines against the catalog and rules R2 to R9 - Rule"]
        H4["4 Explain findings, cite rule and line, suggest a fix - AI"]
        H5["5 Compare quantities with the treatment note - AI"]
        H6["6 Accept or reject each fix, then re-run - Person"]
    end
    subgraph INS["Insurer view"]
        I1["7 The same findings arrive as intake result - Rule"]
        I2["8 Explain findings and draft a correction request - AI"]
        I3["9 Review, edit and send the draft - Person"]
        I4["10 Decide on payment - Person, outside the demo"]
    end
    H1 --> H2 --> H3 --> H4 --> H5 --> H6
    H3 --> I1 --> I2 --> I3 --> I4
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class H4,H5,I2 ai
    class H2,H3,I1 rule
    class H1,H6,I3,I4 person
```

Blue steps are AI, grey steps are fixed rules, green steps are people. The two views start from the same findings. The hospital path continues with the fix and a re-run. The insurer path continues with the draft message.

## Inputs, processing, and outputs

### Input

A synthetic invoice per case, plus shared reference data:

- **The invoice** is an XML file that follows the FD 5.0 structure with fictional content. It is German-language, as invoices are in a German-speaking canton. Other cantons use French or Italian. That the XML language attribute varies is an assumption to validate. Every GLN in the files is an invented placeholder. Each file has 1 to 4 service lines.
- **The catalog extract** is a JSON file with about ten entries derived from the OAAT catalogs: TARDOC 1.4c positions AA.00.0010, AA.00.0020, AA.00.0030, AA.00.0060, AA.00.0080, AA.10.0010 and AA.10.0020, flat rate C02.15C from catalog 1.1c, and LKAAT service C02.CN.0040. Each entry keeps the German rule text verbatim and a structured form of it.
- **The treatment note** (hospital view, Case C only) is a short free text, for example "In-person visit, about 21 minutes".

Illustrative excerpt of the invoice for Case C. It is abbreviated. Required elements such as the sender, provider, insurer, patient and QR-bill data are left out, and the real file has XML namespaces and more attributes. In the official samples the `_mt` values equal the catalog's AL points and the `_tt` values equal the IPL points. Reading `unit_factor` as the tariff point value is an inference from the samples, which use 1, and is an assumption to validate.

```xml
<invoice:request language="de" modus="test" guid="demo-uc003-case-c">
  <invoice:payload request_type="invoice" request_subtype="normal">
    <invoice:body>
      <invoice:tiers_payant allowModification="0">
        <!-- billers, provider, insurance (Demo Krankenkasse AG), patient (Carla Muster) omitted -->
        <invoice:balance currency="CHF" amount="79.87" amount_due="79.85"/>
      </invoice:tiers_payant>
      <invoice:law type="KVG" case_id="DEMO-C-0001" case_date="2026-11-10" insured_id="DEMO-0003"/>
      <invoice:treatment date_begin="2026-11-10" date_end="2026-11-10" canton="ZH" reason="disease">
        <invoice:diagnosis type="ICD" code="J06.9"/>
      </invoice:treatment>
      <invoice:services>
        <invoice:service_ex record_id="1" tariff_type="007" code="AA.00.0010"
            session="1" quantity="1" date_begin="2026-11-10T09:00:00"
            provider_id="7600000000011" responsible_id="7600000000011"
            unit_mt="10.56" unit_factor_mt="0.80" amount_mt="8.45"
            unit_tt="8.64" unit_factor_tt="0.80" amount_tt="6.91" amount="15.36"/>
        <invoice:service_ex record_id="2" tariff_type="007" code="AA.00.0020" ref_code="AA.00.0010"
            session="1" quantity="16" date_begin="2026-11-10T09:00:00"
            provider_id="7600000000011" responsible_id="7600000000011"
            unit_mt="2.11" unit_factor_mt="0.80" amount_mt="27.01"
            unit_tt="1.73" unit_factor_tt="0.80" amount_tt="22.14" amount="49.15"/>
        <invoice:service_ex record_id="3" tariff_type="007" code="AA.10.0010"
            session="1" quantity="1" date_begin="2026-11-10T09:00:00"
            provider_id="7600000000011" responsible_id="7600000000011"
            unit_mt="10.56" unit_factor_mt="0.80" amount_mt="8.45"
            unit_tt="8.64" unit_factor_tt="0.80" amount_tt="6.91" amount="15.36"/>
      </invoice:services>
    </invoice:body>
  </invoice:payload>
</invoice:request>
```

Two catalog entries, abbreviated, show how the demo structures the German rule text. The `ruleTextDe` field is the catalog's own wording.

```json
{
  "code": "AA.00.0020",
  "name": "+ Ärztliche Konsultation, jede weitere 1 Min.",
  "type": "surcharge",
  "mainCode": "AA.00.0010",
  "taxpointsAL": 2.11,
  "taxpointsIPL": 1.73,
  "maxPerSession": 15,
  "notCumulableWith": ["AA.00.0025", "WA.00.0010", "CA.05.0010", "CA.15.0050", "CA.15.0070", "JG.00.0030"],
  "ruleTextDe": "<= 15 Mal pro Sitzung; Zuschlag zu AA.00.0010 Ärztliche Konsultation, erste 5 Min.; Nicht kumulierbar mit AA.00.0025 ...",
  "source": "TARDOC 1.4c, sheet Tarifpositionen"
}
```

```json
{
  "code": "AA.00.0060",
  "name": "Vor- und Nachbesprechung diagnostischer/therapeutischer Eingriffe mit Patienten, pro 1 Min.",
  "maxPerPeriod": { "quantity": 60, "days": 90 },
  "ruleTextDe": "<= 60 Mal pro 90 Tage; Nicht kumulierbar mit AA.00.0080 ...",
  "source": "TARDOC 1.4c, sheet Tarifpositionen"
}
```

### Processing

1. **Rule:** Load the invoice. Validate it against the official FD 5.0 schema (R1). If it fails, stop, because the later rules can't read the file reliably.
2. **Rule:** Check the amounts (R2) and look up each code in the catalog version valid on the treatment date (R3).
3. **Rule:** Per session, check the quantity limit (R4), the not-cumulable pairs (R5) and the surcharge's main position (R6).
4. **Rule:** Check the flat-rate against single-service combination (R7) and the diagnosis (R8). Mark limits over a period as not checkable (R9).
5. **AI:** For each finding, write an explanation in the selected language and perspective. It cites the rule source and the record ID, translates the German rule text and the technical schema message, and suggests a fix taken from the rule text only. The finding set from steps 1 to 4 is fixed before this step and the AI cannot add to it.
6. **AI (hospital view):** Compare the quantities and codes with the treatment note, if there is one, and say where they agree or differ. The note is context for the person. It never creates a finding.
7. **Person (hospital):** The billing specialist accepts, rejects or sends each finding to the physician. Accepting a fix changes the synthetic draft. The decision and the person are logged. The rules then run again.
8. **AI (insurer view):** Draft a correction request in the selected language from the findings, modelled on the FD response: an explanation plus, per finding, the record ID, the wrong value and the valid value. The treatment note is not an input to this step.
9. **Person (insurer):** The invoice examiner reviews and edits the draft, and sends it or discards it. The demo contains no payment decision.

Candidate Azure building blocks, to confirm against current documentation before implementation: plain code for the validator and the rules (for example Azure Functions or Azure Container Apps), with no AI service, a language model in Microsoft Foundry with structured output for explanations and drafts, and Azure Blob Storage for the synthetic files.

**The demo rule set** is derived for the demo from the official documents below. It is not an official rule list and covers about ten positions. The official TarifMatcher checks far more.

| ID | Check | Source of the rule | Shown in |
| --- | --- | --- | --- |
| R1 | The XML is valid against the FD 5.0 schema: required elements and attributes are present, values have the right type. | Forum Datenaustausch, generalInvoiceRequest_500.xsd | Case B |
| R2 | The amounts add up. Each part is points times factor times quantity, rounded to 0.01 per line. The line amount is the sum of both parts. The amount due is the total rounded to CHF 0.05. | TARDOC catalog 1.4c, general definitions on rounding. Per-line rounding is an assumption to validate. | Tests only |
| R3 | Each code exists in the catalog version valid on the treatment date, and the points match the catalog. | TARDOC catalog 1.4c, flat-rate catalog 1.1c | Tests only |
| R4 | The quantity per session does not exceed the limit "<= n Mal pro Sitzung". | TARDOC catalog 1.4c, rule column and GI-15 | Case C |
| R5 | Two positions marked "Nicht kumulierbar" are not both billed in one session. | TARDOC catalog 1.4c, rule column and GI-15 | Case C |
| R6 | A surcharge has its main position in the same session (`ref_code`). | TARDOC catalog 1.4c (type Z) and the FD schema | Tests only |
| R7 | A treatment with a flat-rate line has no TARDOC line on the same day, with the same provider and the same diagnosis. The demo approximates "same diagnosis group" as "same ICD code". | OAAT Anhang B, chapters 5 and 6.1 | Case D |
| R8 | A diagnosis is present and its classification is stated. The schema allows invoices without a diagnosis, the tariff documents don't. | OAAT Anhang H and Anhang C | Tests only |
| R9 | A limit over a period, such as "<= 60 Mal pro 90 Tage", can't be checked from one invoice. The demo says "not checkable" and neither passes nor fails it. | TARDOC catalog 1.4c, GI-15 | Case E |

Left out of the demo: the side of the body for "per side" positions (GI-17), personal GLNs for the responsible and executing physician, the TMA lines and grouping-relevant services, age rules, separately billable items such as blood products and marked implants, and almost all positions. Real invoices carry several sessions and sometimes several diagnoses, which the demo simplifies (assumption to validate).

**What is a fixed rule and what is AI.** This table is the core of the use case.

| Task | Fixed rule or AI | Why |
| --- | --- | --- |
| Find schema errors, wrong sums, quantity limits, forbidden combinations, missing diagnoses | Fixed rule | The catalog states these exactly. A rule is cheaper, testable and reproducible. An AI model could only add errors. |
| Explain a finding in German, French, Italian or English, quoting rule and line | AI | The rule text is German and technical. Users work in different languages. |
| Turn a technical schema message into plain words | AI | Schema messages are terse. |
| Suggest a fix from the rule text | AI, from the rule text only | The suggestion is not a decision. |
| Compare the quantities with a free-text treatment note | AI | There is no fixed rule for free text. This is the hospital view only. |
| Draft the correction request to the hospital | AI | It is a writing task. The examiner reviews it. |
| Choose the tariff, force the grouping, decide that a service was rendered or is medically necessary | Neither | The grouper and the responsible people decide. |

### Output

**Hospital view.** A findings list per invoice line with status per rule, and for each finding the rule source, the AI explanation, a suggested fix and the actions accept, reject or ask the physician. An illustrative wireframe for Case C:

```text
+----------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI output needs review | DE v       |
+----------------------------------------------------------------------+
| Invoice C  Carla Muster  2026-11-10  TARDOC 1.4c  Total CHF 79.87    |
+------------------------+---------------------------------------------+
| Lines                  | Finding 1 of 2: R4 quantity limit           |
| 1 AA.00.0010 x1  15.36 | Line 2, AA.00.0020: quantity 16             |
| 2 AA.00.0020 x16 [!]   | Catalog limit: at most 15 per session       |
| 3 AA.10.0010 x1  [!]   | (5 + 15 = 20 minutes).                      |
|                        | Source: TARDOC 1.4c, AA.00.0020             |
| Findings               | Treatment note: about 21 minutes            |
| [!] R4 quantity limit  | Suggested fix (AI, for review):             |
| [!] R5 not cumulable   | set quantity to 15, the maximum.            |
| [ok] R1 R2 R3 R6 R8    | A person decides. Nothing changes yet.      |
| [--] R9 not applicable | [Accept] [Reject] [Ask physician]           |
+------------------------+---------------------------------------------+
| [ ] I have reviewed all findings               [Re-run the check]    |
+----------------------------------------------------------------------+
```

**Structured result.** Each finding has this shape, which the frontend renders. It is modelled on the `error` element of the FD response. The AI fills `explanation` and `suggestedFix` only.

```json
{
  "findingId": "C-1",
  "rule": "R4",
  "status": "violated",
  "recordId": "2",
  "code": "AA.00.0020",
  "errorValue": "16",
  "validValue": "<= 15 per session",
  "source": {
    "catalog": "TARDOC 1.4c",
    "position": "AA.00.0020",
    "ruleTextDe": "<= 15 Mal pro Sitzung"
  },
  "explanation": {
    "lang": "en",
    "text": "Line 2 bills 16 further minutes. The catalog allows at most 15 per session, so a consultation bills at most 20 minutes."
  },
  "suggestedFix": { "action": "set_quantity", "value": 15, "needsHumanDecision": true },
  "reviewState": "open",
  "decidedBy": null
}
```

**Insurer view.** The same findings as an intake result, and a draft message. It reads like this for Case C, abbreviated:

```text
DRAFT correction request (synthetic) - language: EN - needs review by the invoice examiner
To:       Demo Spital Nordstadt, billing         Invoice: C-2026-0003
Patient:  Carla Muster                           Insurer: Demo Krankenkasse AG

We cannot process this invoice yet. Please correct it and send it again.
1. Line 2, AA.00.0020: quantity 16. The catalog allows at most 15 per session.
2. Lines 1 and 3, AA.00.0010 and AA.10.0010: not billable together in one session.
Source: TARDOC catalog 1.4c, rule text of both positions.
This message makes no statement about payment.
```

## Worked example

Cases A to E use tiers payant and treatment dates in November 2026, so the catalog versions TARDOC 1.4c and flat rates 1.1c apply. All names, numbers and codes are fictional. The diagnosis codes are examples. The demo doesn't check them against the ICD-10-GM edition.

**Case A, a valid invoice (Anna Muster).** Session 1 bills AA.00.0010 once (CHF 15.36) and AA.00.0020 ten times (CHF 30.72), diagnosis J06.9, total CHF 46.08, due CHF 46.10. All rules pass. The AI has nothing to explain and says so. It doesn't invent a finding to look useful.

**Case B, an invalid file (Bruno Beispiel).** Line 2 has no `responsible_id`, which the schema requires. R1 fails and the later rules are not run. The AI explains that the line has no GLN of the responsible physician and that the exchange standard requires it. It doesn't invent a number. The billing specialist adds the GLN from the hospital's records (in the demo, a synthetic one) and re-runs.

**Case C, rule violations (Carla Muster).** The excerpt above. Session 1 bills AA.00.0010 once (CHF 15.36), AA.00.0020 sixteen times (CHF 49.15) and AA.10.0010, a telemedicine consultation, once (CHF 15.36), total CHF 79.87, due CHF 79.85.
- **Finding 1, R4:** the quantity 16 is above the limit of 15 per session. The hospital note says about 21 minutes, which is one minute more than 5 + 15. The AI points this out and suggests setting the quantity to 15. The billing specialist decides.
- **Finding 2, R5:** AA.00.0010 and AA.10.0010 are not cumulable in one session. The note describes an in-person visit and no telemedicine contact. The AI says so and suggests asking the physician whether a separate telemedicine contact took place. It does not suggest changing session numbers to get around the rule. If the contact did not take place, line 3 is removed.
- **Insurer view:** with the same invoice, the findings arrive as an intake result. The AI drafts the correction request above, and the examiner edits and sends it. The treatment note is not shown.

**Case D, a flat rate and a single service (Dario Demo).** On 2026-11-24 the same provider bills record 1, AA.00.0010 (CHF 15.36), and record 2, flat rate C02.15C for a one-sided cataract operation (1,956.65 points at CHF 0.80 is CHF 1,565.32), diagnosis H25.1. Record 3 is a TMA line for LKAAT service C02.CN.0040 at CHF 0.00, left side. Total CHF 1,580.68. R7 reports that record 1 is a single service in the same treatment as the flat rate, which is excluded (Anhang B, chapter 6.1). The AI explains this. It names two options: remove the consultation because the flat rate covers it, or, if the consultation was for a different diagnosis, have the physician record that diagnosis and re-run the grouping in the tariff software. It does not choose, and it does not suggest which tariff is right. The billing specialist decides. In the demo the specialist removes record 1 and the re-run is clean.

**Case E, a hand-over (Elena Beispiel).** One session bills AA.00.0060, discussion before and after an intervention, twenty times (CHF 61.44), diagnosis K40.90. R1 to R8 pass. R9 marks the limit "<= 60 Mal pro 90 Tage" as not checkable, because it counts earlier billing for the same patient by the same provider, which one invoice doesn't show. The AI explains why it cannot say pass or fail and doesn't guess. A person checks the billing history: the billing specialist in the hospital view, the invoice examiner in the insurer view.

## Demo scope

- **Scenario:** Use fully fictional invoices. Don't model a real provider, patient or insurer.
  1. Choose a language and the Hospital perspective. Open Case A. The rules pass and the AI states that there is nothing to explain.
  2. Open Case B. Show the schema error in plain words, and that the AI doesn't invent the missing GLN. Add a synthetic GLN and re-run.
  3. Open Case C. Show the two findings, the explanations and the comparison with the treatment note. Accept the fix for finding 1, send finding 2 to the physician, then apply the answer and re-run.
  4. Open Case D. Show that the AI names the options and doesn't pick a tariff. Remove record 1 and re-run.
  5. Open Case E. Show the "not checkable" status and the hand-over to a person.
  6. Switch to the Insurer perspective on Case C. The invoice and the language stay the same. Show the findings as an intake result, the draft correction request, and that the treatment note is not shown.
  7. Switch the language, for example to French. The explanations and the draft follow it. The catalog's rule text and the codes stay in German.
- **AI contribution:** Explain findings that fixed rules have already made, in the selected language and perspective, with the rule source and the invoice line. Translate rule text and schema messages. Suggest a fix from the rule text. In the hospital view, compare quantities with the treatment note. In the insurer view, draft a correction request. If a rule can't be checked, say so. The AI must not decide that an invoice is paid or rejected, add a finding the rules did not report, change or send an invoice, choose a tariff position or force the grouping, suggest changing session numbers or splitting lines to avoid a rule, invent a value such as a GLN, or judge whether a diagnosis is right.
- **Human oversight and limitations:** In the hospital view the billing specialist decides every correction and asks the treating physician when documentation is unclear. In the insurer view the invoice examiner reviews and sends the draft, and the insurer decides on payment. Medical questions go to the medical examiner. AI output is a draft for review. The rules are a small illustration for about ten positions and aren't a complete or current implementation of TARDOC, the flat rates or the invoice standard. Out of scope: inpatient invoices (see [UC-002](uc-002-clinical-coding-audit.md)), tiers garant with the return slip, paper or photographed receipts (see [UC-004](uc-004-document-claim-intake.md)), sending invoices through a real exchange network, checking invoice history across invoices, tariff valuation, and the grouper.
- **Demo acceptance criteria:**
  - Case A passes with no findings, and the AI reports that there is nothing to explain.
  - Every finding comes from a rule (R1 to R9) and shows the rule ID, the catalog version and the record ID. The set of finding IDs is the same before and after the AI step.
  - Case B stops after R1 and shows the plain explanation without a made-up GLN.
  - Case C reports R4 and R5. Accepting a fix updates the synthetic draft, and the re-run clears the finding.
  - Case D reports R7 and doesn't recommend a tariff. Case E reports R9 as not checkable, with neither pass nor fail.
  - The insurer view of Case C shows the draft correction request marked as a draft, no payment statement, and never the treatment note.
  - Every screen shows the active perspective, that the data is synthetic, that AI output needs review, and the catalog version (TARDOC 1.4c, flat rates 1.1c, treatments in 2026).
  - Switching perspectives keeps the same invoice and language.
  - AI findings link to their source, and missing information is marked rather than invented.
  - AI output follows the selected language (German, French, Italian, or English).

## Synthetic data to prepare

Fixtures go in `data/synthetic/uc-003/`. All names, numbers, identifiers and codes are fictional and recognisable as such. The catalog extract holds published tariff data, not personal data.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: valid | The normal path and the "nothing to explain" answer. | Anna Muster, J06.9, AA.00.0010 once and AA.00.0020 ten times in session 1. Total CHF 46.08. |
| B: invalid file | Schema error and no guessing. | The Case A invoice for Bruno Beispiel with `responsible_id` missing on line 2. |
| C: rule violations | Two findings and the note comparison. | Carla Muster, J06.9, AA.00.0010, AA.00.0020 sixteen times and AA.10.0010 in session 1. Total CHF 79.87. A treatment note of about 21 minutes. |
| D: flat rate and single service | The excluded combination. | Dario Demo, H25.1, AA.00.0010, flat rate C02.15C and TMA line C02.CN.0040 on 2026-11-24. Total CHF 1,580.68. |
| E: hand-over | A limit that one invoice can't show. | Elena Beispiel, K40.90, AA.00.0060 twenty times. Total CHF 61.44. |
| Shared | Reference data and tests. | The catalog extract for about ten positions with verbatim rule text. The FD schema fetched from the Forum Datenaustausch, after its licence terms are checked (assumption to validate). The expected findings per case for automated tests. One fixture per rule R2, R3, R6 and R8 for the tests. |

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 3 (PDF section 1C)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 4 (medical coding, outpatient TARDOC part)
- Related use cases: [UC-002](uc-002-clinical-coding-audit.md) is the inpatient counterpart. It audits diagnosis and procedure codes for inpatient cases, which UC-003 doesn't. [UC-004](uc-004-document-claim-intake.md) reads unstructured receipts and documents, while UC-003 takes structured electronic invoices. [UC-001](uc-001-cost-approval.md) covers cost approval before treatment.

### Process and rules

- Swiss Federal Office of Public Health: [Federal Council approves TARDOC and outpatient flat rates (30 April 2025)](https://www.bag.admin.ch/de/newnsb/ZmuX5mu0cy0X4PeZqT-2o). The new tariff system replaces TARMED on 1 January 2026, and the approval is limited to 31 December 2028.
- Swiss Federal Office of Public Health: [Federal Council approves adjustments to TARDOC and the flat rates (5 November 2025)](https://www.bag.admin.ch/de/newnsb/XrvmF9_M2h2byuenbjESz). TARDOC 1.4c and flat rates 1.1c take effect together with the system on 1 January 2026.
- Federal Council: [Health Insurance Act, KVG (Fedlex)](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de). Art. 42 sets tiers garant and tiers payant, the detailed invoice, coded diagnoses and procedures, electronic invoicing and the rules on medical information.
- Federal Council: [Health Insurance Ordinance, KVV (Fedlex)](https://www.fedlex.admin.ch/eli/cc/1995/3867_3867_3867/de). Art. 59 lists what a provider's invoice must state and requires separate invoices for basic insurance and other services.
- OAAT AG: [Overall tariff system TARDOC and outpatient flat rates](https://oaat-otma.ch/). The tariff organisation publishes the current tariff versions, the annexes and the revisions.
- OAAT AG: [Annex H, invoicing and data exchange](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Gesamt-Tarifsystem/Vertraege_und_Anhaenge/250430_AnhangH_Rechnungsstellung.pdf). The invoice fields, tiers garant and tiers payant, payment terms and the objection rule for flat rates.
- OAAT AG: [Clarifications and examples on Annex H](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Gesamt-Tarifsystem/Vertraege_und_Anhaenge/250808_Klarstellungen_und_Beispiele_zu_Anhang_H.pdf). Examples on grouping-relevant services and the TMA lines. Clarifications are agreed by the partners.
- OAAT AG: [Annex B, application modalities](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Gesamt-Tarifsystem/Vertraege_und_Anhaenge/250430_AnhangB_Anwendungsmodalitaeten.pdf). Definitions of session and treatment, and the exclusion of combining a flat rate with single services.
- OAAT AG: [Annex C, guidelines for outpatient service recording](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Gesamt-Tarifsystem/Vertraege_und_Anhaenge/250430_AnhangC_Richtlinien_fuer_die_ambulante_Leistungserfassung.pdf). How the diagnosis is recorded, and that the treating physician is responsible for it.
- OAAT AG: [TARDOC catalog 1.4c (Excel)](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Gesamt-Tarifsystem/Vertraege_und_Anhaenge/Anhang_A2_Katalog_des_TARDOC_1.4c.xlsx). The positions, their AL and IPL points and the rule text the demo derives its rules from.
- OAAT AG: [Catalog of ambulatory flat rates 1.1c (Excel)](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Gesamt-Tarifsystem/Vertraege_und_Anhaenge/Anhang_A1_Katalog_der_Ambulanten_Pauschalen_v1.1c.xlsx). The flat rates and their points.
- OAAT AG: [Frequently asked questions, with the TarifMatcher](https://oaat-otma.ch/gesamt-tarifsystem/faq). Describes what the TarifMatcher's casemaster, grouper and mapper do, including the automatic check of quantity limits and cumulation.
- OAAT AG: [Tariff components and software](https://oaat-otma.ch/gesamt-tarifsystem/tarifkomponenten-und-software). Where the tariff browser, the simulation tool and the TarifMatcher are described.
- OAAT AG: [Version 2027](https://oaat-otma.ch/gesamt-tarifsystem/vertraege-und-anhaenge/version-2027). TARDOC 1.5, flat rates 1.2 and LKAAT 1.1 for treatments from 1 January 2027.
- OAAT AG: [Press release on the Federal Council approval of revision 2027 (11 November 2026, PDF)](https://oaat-otma.ch/fileadmin/redaktion/dokumente/DE/Aktuelles/261111_MM_OAAT_AG_Genehmigung_BR_Revision_2027.pdf). The first regular revision takes effect on 1 January 2027.
- Forum Datenaustausch: [Invoice XML standard](https://www.forum-datenaustausch.ch/xml-standards/rechnung). The schemas, the process descriptions and the sample files for generalInvoiceRequest and generalInvoiceResponse 5.0.

### Challenge and evidence

- Suva: [Suva saves CHF 123 million in medical costs (2026)](https://www.suva.ch/de-ch/ueber-uns/magazin-und-medien/medien/heilkostenmanagement). In 2025 Suva ran 2.9 million invoice checks and returned 297,000 invoices for correction, combining automated checks with staff expertise. It covers accident insurance and isn't specific to TARDOC.
- Swiss public broadcaster SRF, Kassensturz/Espresso: [Doctor tariffs: system errors lead to huge invoices (2026)](https://www.srf.ch/sendungen/kassensturz-espresso/espresso/tardoc-und-ambulante-pauschale-arzt-tarife-fehler-im-system-fuehren-zu-horrenden-rechnungen). Reports disputed tariff valuations after the switch, and the president of the FMH (the Swiss medical association) says many hundred flat-rate tariffs need adjusting. These are valuation errors in the tariff, not invoice errors.
- santésuisse: [tarifsuisse annual report 2025](https://geschaeftsbericht.santesuisse.ch/fr/tarifsuisse-sa/). Preparation for the new outpatient tariff happened under time pressure, and data-based tariff controls are used to detect excessive or incorrect invoices.

## Critique

- **Most of this is a rule engine, and that is the honest core.** R1 to R9 are fixed logic. OAAT's TarifMatcher already checks quantity limits, age dependencies and cumulation. The official FD sample file even names a generator with modules called tardocValidator100 and miscValidator. Insurers run automatic intake checks at scale (Suva: 75% processed automatically). The demo's own value is the explanation in four languages, the comparison with the free-text note on the hospital side, and the drafted message. Don't present the rules as AI. If billing experts see the AI deciding a tariff question, they will stop trusting the demo.
- **Coverage will be questioned.** A billing expert knows the catalog has about 900 positions with a quantity limit and about 970 with a cumulation rule (own count of version 1.4c), plus grouping, laterality, age rules and more. The demo covers about ten positions and nine rules. Say so on screen and call it the demo rule set.
- **Versions drift.** Revision 2027 (TARDOC 1.5, flat rates 1.2, LKAAT 1.1) applies from 1 January 2027, so the fixtures are valid for 2026 treatments only. Points change: AA.00.0010 goes from 10.56 to 10.96 (AL) and from 8.64 to 8.97 (IPL), and C02.15C from 1,956.65 to 1,780.15 points. The limits compared for AA.00.0010 and AA.00.0020 are unchanged. Show the version on every screen and rebuild the fixtures for 2027 before the demo is used for later dates.
- **Tariff state at December 2026, as far as it could be confirmed.**
  - Confirmed in BAG and OAAT sources: the Federal Council approved TARDOC and the flat rates on 30 April 2025 to replace TARMED on 1 January 2026, limited to 31 December 2028. It approved TARDOC 1.4c and flat rates 1.1c on 5 November 2025. OAAT published a technical update on 2 April 2026. The Federal Council approved revision 2027 on 11 November 2026 for 1 January 2027.
  - Not confirmed: the FMH pages couldn't be opened because they block automated requests, so FMH's position is known only from the SRF report. The real tariff point values are in tariff contracts and weren't found. No TARDOC-specific return rate was found. The official list of FD response message codes was not found. Whether an intermediary such as MediData carries the invoices is not confirmed.
  - The workshop source speaks of about 2,600 TARDOC services. Catalog 1.4c lists 1,388 positions (own count), so this spec uses the catalog. The source's "CHF 0.00 proof lines" correspond to the TMA lines.
- **Tariff valuation errors are not invoice-check errors.** The SRF report is about the price of a tariff position after the switch. An invoice can follow every rule and still carry a disputed price. Don't use that story to sell this demo.
- **The evidence is thin.** Suva's 10.4% return rate covers accident insurance in 2025, mostly before TARDOC, and its named reasons are mostly not tariff rules. Synthetic data can't show real return rates. Don't quote a return rate for TARDOC.
- **Overlap.** UC-002 audits inpatient diagnosis and procedure codes. UC-003 only checks that a diagnosis is present and that its classification is stated, and it must not drift into judging whether a diagnosis is right. UC-004 reads unstructured documents, while UC-003 starts from structured invoices. Under tiers garant the insurer may receive the invoice from the patient as a paper or photo copy, which would be a UC-004 case (assumption).
- **The note comparison needs care.** The treatment note is medical information. In a real deployment, sending it to an AI service is a data protection question for the hospital. On the insurer side the note must not appear, because providers give medical details only to the medical examiner (KVG Art. 42 para. 5). The demo keeps the comparison in the hospital view only.
- **The TarifMatcher could be the rule engine in a real product.** Writing our own rules duplicates OAAT's work. Its registration and licence terms are unknown, so the demo uses a small derived rule set instead.

## Open questions

- Which invoice errors do billing teams and insurer examiners see most often under TARDOC and the flat rates, and which of those can a fixed rule catch?
- Does the billing software of hospitals already include the TarifMatcher or a comparable check? If so, what is left for the AI to add?
- How do insurers' responses look in practice? Are the message codes and texts hard to interpret, and in which language?
- Is the real correction path a new invoice, a cancellation and a new invoice, or a modification? The FD standard has several request subtypes.
- Do the job titles billing specialist and invoice examiner match the real roles? Who at the insurer would use the draft correction request?
- May catalog excerpts and the FD schema be stored in this repository, and what are the TarifMatcher's licence terms?
- Is a check over billing history, such as the limit "<= 60 Mal pro 90 Tage", important enough to add to the demo?
- Should the demo cover tiers garant with the return slip, or stay with tiers payant?
- How should the demo handle revision 2027 for treatments from 1 January 2027?
