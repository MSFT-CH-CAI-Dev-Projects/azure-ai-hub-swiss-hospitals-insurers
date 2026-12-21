# Swiss healthcare primer for engineers

This primer is for software engineers who have not worked in healthcare. It explains who the actors are, how invoices, money and data move, and what the main Swiss terms mean, so you can read the specs in [`use-cases/`](../use-cases/README.md). It is a simplified orientation and not legal advice, and the use case specs are the source of truth for what each demo does.

German terms are in *italics* the first time they appear. Facts were checked in December 2026 against the sources listed at the end. Laws and tariffs change, so check the sources before you rely on a figure.

## The big picture

```mermaid
flowchart LR
    P["Insured person / patient"]
    L["Service provider (Leistungserbringer): physician, hospital"]
    V["Health insurer (Krankenversicherer)"]
    VA["Medical examiner (Vertrauensarzt)"]
    B["FOPH / BAG"]
    S["Swissmedic"]
    D["FDPIC / EDOEB"]
    T["Tariff bodies: OAAT AG, SwissDRG AG"]
    K["Cantons"]

    L -->|"treatment"| P
    P -->|"premiums, franchise, Selbstbehalt"| V
    L -->|"invoice with coded diagnoses and procedures"| V
    L -->|"approval request before treatment"| V
    V -->|"reimbursement"| L
    V -->|"medical questions"| VA
    K -->|"inpatient share"| L
    K -->|"premium reductions"| V
    B -->|"regulation and supervision"| V
    S -->|"medicine authorisation"| L
    D -.->|"data protection oversight"| L
    D -.->|"data protection oversight"| V
    L ---|"tariff partners"| T
    V ---|"tariff partners"| T
    T -->|"tariff structures for approval"| B
```

- **Insurance is compulsory.** Everyone who lives in Switzerland must take out basic health insurance within three months of moving in or of birth (KVG Art. 3). Insurers must accept every insured person in their area of operation. They must treat all insured persons alike and may not distinguish by health status (BAG).
- **Insurers are non-profit and federally supervised.** About 50 recognised insurers offer basic cover. The FOPH (*Bundesamt für Gesundheit*, BAG) supervises them (BAG, KVAG).
- **The provider sends an invoice.** The invoice goes either to the insurer (*tiers payant*) or to the patient, who then claims it back (*tiers garant*). The insurer checks invoices before it pays. The insurer association prio.swiss reports about 150 million invoices checked per year, of which more than 80 % are processed automatically. This figure is self-reported by the industry.
- **Prices come from tariffs.** Insurers and providers agree tariffs. Nationwide structures need Federal Council approval. Cantons approve cantonal tariffs such as the value of a tariff point.
- **Cantons share the cost of inpatient care.** The canton of residence pays at least 55 % of an inpatient stay. Cantons also grant premium reductions and make sure people are insured.
- **Medical data goes to the medical examiner first.** In justified cases, and always if the patient asks, a provider gives medical details only to the insurer's medical examiner (KVG Art. 42).
- **Other authorities have narrow roles.** Swissmedic authorises medicines. The FDPIC (*Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter*, EDÖB) supervises federal data protection rules.

## Who is who

Use case IDs refer to the [use case catalog](../use-cases/README.md). "Context" means the actor is not a user in the demo but shapes the rules the demo works with.

| Actor (EN / DE) | What they do | Where they appear |
| --- | --- | --- |
| Insured person, patient / *versicherte Person*, *Patient/in* | Takes out basic insurance and pays premiums, franchise and Selbstbehalt. Chooses among approved providers. | UC-004 (submits documents and claims), UC-006 (calls the insurer or hospital) |
| Treating physician / *behandelnde Ärztin, behandelnder Arzt* | Diagnoses and treats. Prescribes medicines. Submits the cost-approval request before an exceptional treatment starts. | UC-001, UC-009 |
| Hospital / *Spital* | Service provider that treats patients and invoices for it. All demos include the hospital perspective. | UC-001 to UC-010 |
| Coding staff | Do the coding (*Kodierung*): turn the clinical record into diagnosis and procedure codes. | UC-002 |
| Billing staff | Create invoices from the coded case and the tariff. | UC-003 |
| Ward and bed managers | Plan beds, theatres and shifts. | UC-005 |
| Health insurer / *Krankenversicherer*, *Krankenkasse* | Offers basic insurance and, separately, supplementary insurance. Checks invoices, decides on approval requests, pays benefits. | UC-001, UC-003, UC-004, UC-006, UC-007, UC-008, UC-010 |
| Insurer benefits staff | Process invoices, approval requests and claims for the insurer. | UC-001, UC-003, UC-004 |
| Medical examiner / *Vertrauensarzt, Vertrauensärztin* | Physician who advises the insurer on medical questions, remuneration and tariff use. Checks the conditions for the insurer's duty to pay. Is independent and cannot be instructed. The SGV (*Schweizerische Gesellschaft der Vertrauens- und Versicherungsärzte*) is the professional society. | UC-001, UC-008 |
| Tariff partners / prio.swiss, FMH, H+ | Negotiate tariffs. prio.swiss is the national umbrella of the insurers. FMH and H+ are the provider-side partners. | Context for UC-003 |
| FOPH / *Bundesamt für Gesundheit* (BAG) | Supervises basic insurers, publishes the medicines list (SL), analyses tariff contracts that go to the Federal Council for approval. | UC-001, UC-003 |
| Swissmedic / *Schweizerisches Heilmittelinstitut* | Authorises medicines (HMG Art. 9). Approves the *Fachinformation*, the product information for professionals. | UC-001 |
| FDPIC / *Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter* (EDÖB) | Supervises federal data protection rules. Publishes guidance on patient data. | UC-004, UC-007 (context) |
| Cantons / *Kantone* | Pay their share of inpatient care, grant premium reductions, approve cantonal tariffs, run cancer registries. | UC-003 (tariff point value), UC-007 (registry) |
| OAAT AG / *Organisation ambulante Arzttarife* (French: OTMA) | Maintains the outpatient tariff structures TARDOC and ambulatory flat rates. Shareholders: FMH, H+, prio.swiss and MTK. | UC-003 |
| SwissDRG AG | Maintains the inpatient flat-rate structure SwissDRG and its grouper software. Run jointly by providers, insurers and cantons. | UC-002 |
| Federal Statistical Office / *Bundesamt für Statistik* (BFS, FSO) | Publishes the Swiss coding classifications and coding manual. Runs the national hospital case data collection (SpiGes). | UC-002 |
| Cancer registries / *Krebsregister* (NKRS and cantonal registries) | Collect legally required cancer reports from physicians, hospitals and laboratories. | UC-007 |

## How treatment is paid

### Basic insurance

Compulsory basic insurance is called *obligatorische Krankenpflegeversicherung* (OKP). Its law is the *Krankenversicherungsgesetz* (KVG). Every resident must be insured. Insured persons choose freely among the insurers active where they live (KVG Art. 4). All insured persons get the same scope of benefits, and insurers must treat them alike (BAG).

Services must be effective, appropriate and economical (*wirksam, zweckmässig, wirtschaftlich*, KVG Art. 32). Premiums do not depend on income. They differ by insurer, place of residence and insurance model. Insurers need approval of their premium tariffs from the supervisory authority (KVAG Art. 16).

### Cost sharing

Insured persons share costs. The rules are in KVG Art. 64 and KVV Art. 93, 103 and 104. The figures below are from the KVV version of 1 August 2026.

- **Franchise** (*Franchise*): a fixed amount per calendar year that the insured person pays first. The ordinary amount is CHF 300. Adults may choose CHF 500, 1000, 1500, 2000 or 2500 for a lower premium. Children pay no ordinary franchise.
- **Selbstbehalt** (*Selbstbehalt*): 10 % of the costs above the franchise. The yearly maximum is CHF 700 for adults and CHF 350 for children.
- **Hospital contribution** (*Spitalbeitrag*): CHF 15 per day of a hospital stay, with exceptions such as the day of discharge.

### Who pays the provider

- **Tiers garant:** the insured person pays the provider and claims the amount back from the insurer. This is the default (KVG Art. 42 para. 1). The BAG gives doctors' invoices as an example.
- **Tiers payant:** insurer and provider agree that the insurer pays the provider directly (KVG Art. 42 para. 2). The BAG gives hospital invoices and medicines as examples. For inpatient care the insurer owes its share by law.

What the invoice must contain (KVG Art. 42, KVV Art. 59, 59a):

- It must be detailed and understandable. Under tiers payant the provider sends the insured person a copy.
- It lists diagnoses and procedures in coded form. For DRG-type flat rates the provider sends datasets with administrative and medical data to a certified data reception point (*Datenannahmestelle*) of the insurer at the same time. Only that point may see the medical data and decides which invoices need a further check.
- It is sent electronically, using one Swiss-wide standard.
- The insurer may ask the provider for more medical information (KVG Art. 42 para. 4). Such a query is a *Rückfrage*.
- Services under basic insurance and other services go on two separate invoices (KVV Art. 59).

### Inpatient and outpatient

**Inpatient** care is paid by flat rates per case, based on one Swiss-wide structure (KVG Art. 49). For acute somatic care this is SwissDRG, in force since 1 January 2012. The canton and the insurer share the payment. The canton of residence pays at least 55 % and normally pays its share directly to the hospital (KVG Art. 49a).

**Outpatient** care is financed by the insurers alone until unified financing starts (see below). Two tariff structures work together:

- **TARDOC** is the single-service tariff for simple examinations and treatments. It has almost 1,400 tariff positions.
- **Ambulatory flat rates** (*ambulante Pauschalen*) cover resource-intensive treatments. There are around 300 case groups.
- Each patient contact is billed either with a flat rate or with single services, never mixed. The software picks the structure after diagnosis and services are entered.
- For TARDOC the payment is the sum of tariff points (*Taxpunkte*) times a cantonal point value in francs.

On 30 April 2025 the Federal Council approved this system to replace TARMED on 1 January 2026. The approval is limited to 31 December 2028. According to OAAT, the Federal Council approved the 2027 revision on 11 November 2026 for 1 January 2027.

**Unified financing (EFAS).** From 1 January 2028, insurers and cantons finance ambulatory and inpatient basic insurance services with the same distribution key. Nursing care follows from 2032. This primer does not give percentages, because the sources for the 2028 step are not clear enough.

### Supplementary insurance

Supplementary insurance (*Zusatzversicherung*) is voluntary and falls under the *Versicherungsvertragsgesetz* (VVG), which is private insurance law. Insurers do not have to accept every applicant. Basic insurers may also offer it (KVAG Art. 2). FINMA supervises it, not the FOPH (BAG). Treat it as a separate product with separate rules. Providers issue separate invoices for services under basic insurance and for other services (KVV Art. 59).

### Individual-case approval of medicines

Basic insurance pays for medicines that are prescribed, used as authorised and listed on the *Spezialitätenliste* (SL), within any restriction (*Limitatio*) attached to the entry. If a medicine is used outside these rules, it is paid only as an exception. KVV Art. 71a to 71d cover three cases:

- an SL medicine used outside its Swissmedic-approved *Fachinformation* or its SL restriction (Art. 71a)
- a Swissmedic-authorised medicine that is not on the SL (Art. 71b)
- an imported medicine without Swiss authorisation (Art. 71c)

In all three, the insurer must give its approval (*Kostengutsprache*) first, after it has consulted its medical examiner (Art. 71d). The BAG says the treating physician submits the request before treatment starts. The insurer must decide within two weeks of receiving a complete request, and a rejection must be justified. This is the process in UC-001.

### Typical invoice flow

The diagram shows a simplified inpatient case under tiers payant. For an outpatient case the canton does not take part until unified financing starts.

```mermaid
sequenceDiagram
    autonumber
    actor P as Patient
    participant H as Hospital
    participant I as Insurer
    participant C as Canton

    P->>H: Receives inpatient treatment
    H->>I: Invoice with coded diagnoses and procedures
    H->>P: Copy of the invoice
    I->>I: Checks the invoice
    C->>H: Pays the canton share
    I->>H: Pays the insurer share
    I->>P: Asks for franchise, Selbstbehalt and hospital contribution
```

The last step is simplified. KVG Art. 64a says insurers demand unpaid cost sharing from insured persons. The sources used here do not describe the usual billing routine, so the diagram leaves out reminders, payment terms and the exact timing.

## Coding and tariffs

**Diagnosis codes.** *ICD-10-GM* is the German modification of the WHO classification ICD-10. The BfArM in Germany produces it. Swiss diagnosis coding uses it, and the BFS publishes the French and Italian versions.

**Procedure codes.** *CHOP* (*Schweizerische Operationsklassifikation*) is the Swiss classification for procedures. The BFS publishes it, together with the medical coding manual (*Kodierungshandbuch*).

**Hospital case data.** Since 1 January 2024 the BFS collects inpatient case data in the national data collection *SpiGes*, which replaced the earlier *Medizinische Statistik der Krankenhäuser*. It holds diagnoses and procedures of inpatient cases. The coding instruments are needed for it. The data is used for epidemiological studies and for the tariff systems SwissDRG, TARPSY and ST Reha.

**Why coding sets the price.**

1. The SwissDRG grouper assigns each inpatient stay to a diagnosis related group (DRG). It uses the main diagnosis, secondary diagnoses, treatments and age.
2. Each DRG has a cost weight (*Kostengewicht*).
3. The payment is the effective cost weight times the hospital's base rate (*Baserate*). The base rate is negotiated. If there is no agreement, the cantonal government sets it.

A different code can lead to a different DRG and a different payment. This is why coding needs review (UC-002). The *case mix* is the sum of the cost weights of all of a hospital's cases. The case mix index is the case mix divided by the number of cases.

**SwissDRG AG** maintains the DRG groups and the grouper. It also takes part in developing the classifications and coding guidelines. It does not negotiate tariffs.

**Outpatient grouping.** For ambulatory flat rates, the main ICD-10 diagnosis assigns the case to a chapter (*Capitulum*). The services then assign a base group. Further features such as procedures, age, sex or anaesthesia assign the final group.

**Example of a diagnosis code line.** This is illustrative only. The patient is fictional and the line is not from a real record.

```text
Patient: Test Person A (fictional)    Main diagnosis: I10.90  Essentielle Hypertonie, nicht näher bezeichnet, ohne Angabe einer hypertensiven Krise
```

The code and title match ICD-10-GM version 2025 of the BfArM. The FSO lists ICD-10-GM 2024 as the version valid for Swiss discharges in 2026 and ICD-10-GM 2026 from 2027. Check a code in the edition that applies, and do not copy this line into production logic.

## Information and confidentiality rules

- **Professional secrecy** (*Berufsgeheimnis*, Art. 321 Swiss Criminal Code). Physicians, pharmacists, nurses, psychologists and other listed professions, and their assistants, must not disclose secrets from their work. Disclosure is not punishable with the consent of the person concerned or with a written permit of the supervisory authority. Federal and cantonal rules on reporting rights and duties stay in force.
- **Confidentiality of social insurers** (ATSG Art. 33). People who carry out, control or supervise social insurance laws must keep confidentiality towards third parties. The ATSG applies to basic insurance (KVG Art. 1).
- **Data Protection Act** (*Datenschutzgesetz*, DSG, also called nDSG or revFADP). Data about health is particularly sensitive personal data (DSG Art. 5 let. c no. 2). The FDPIC says that medical records contain such data, that proportionality and data security apply, and that Art. 321 also covers assistants and IT providers. DSG Art. 62 punishes disclosing secret personal data learned in a profession that requires knowing such data, with a fine of up to CHF 250,000.

**What this means for the demos.** The demos use synthetic data only and are not for clinical or production use. AI output is decision support that a qualified person reviews.

## Glossary

| Term (DE) | English | One-line meaning |
| --- | --- | --- |
| ambulante Pauschalen | Ambulatory flat rates | Flat rates per outpatient case group, about 300 groups. Used together with TARDOC. |
| ATSG | General Part of Social Insurance Law | Federal act with rules common to the social insurances. Art. 33 requires confidentiality. |
| Austrittsbericht | Discharge report | Report written when a patient leaves the hospital. One of the documents used to check coding. |
| BAG | Federal Office of Public Health (FOPH) | Federal authority that supervises basic insurers and draws up the SL. |
| BFS | Federal Statistical Office (FSO) | Publishes CHOP, the French and Italian ICD-10-GM and the coding manual. Runs the national hospital case data collection (SpiGes). |
| CHOP | Swiss operation classification | Procedure codes used in coding. |
| EDÖB | Federal Data Protection and Information Commissioner (FDPIC) | Supervises federal data protection rules. |
| Einzelfallvergütung | Reimbursement in an individual case | Exceptional payment of a medicine outside the normal rules (KVV Art. 71a to 71d). |
| Fachinformation | Information for healthcare professionals | Product information for a medicine. Approved by Swissmedic and published at swissmedicinfo-pro.ch. |
| Fallpauschale | Case flat rate | Fixed price per inpatient case. Cost weight of the DRG times the hospital's base rate. |
| Franchise | Deductible | Yearly amount the insured person pays before the 10 % Selbstbehalt starts. |
| ICD-10-GM | ICD-10, German modification | Diagnosis classification used in Switzerland. |
| KLV | Health Care Benefits Ordinance | Ordinance of the Federal Department of Home Affairs (EDI) on benefits of basic insurance. |
| Kodierung | Coding | Turning clinical documentation into diagnosis and procedure codes. |
| Kostengutsprache | Cost approval | The insurer's prior approval to pay for a service. |
| Krankenversicherer | Health insurer | Organisation that offers basic insurance. Also called *Krankenkasse*. |
| Krebsregister | Cancer registry | Physicians, hospitals and laboratories report listed cancers to the cantonal registry within four weeks. |
| KVV | Health Insurance Ordinance | Federal Council ordinance that implements the KVG. |
| Leistungserbringer | Service provider | Physician, hospital, physiotherapist or other party that bills for care under a tariff. |
| Limitatio | Restriction on a listed medicine | Condition in the SL that must be met for reimbursement. The BAG also says *Limitierung*. |
| OKP / KVG | Compulsory basic insurance / Health Insurance Act | Insurance every resident must have, and the federal law behind it. |
| Operationsbericht | Operation report | Report on an operation. One of the documents used to check coding. |
| Rechnung (Tarifpositionen) | Invoice (tariff positions) | Lists the services at the detail level of the tariff, as tariff positions (KVV Art. 59). |
| Rückfrage | Follow-up question | A query to the provider, for example when the insurer asks for more medical information (KVG Art. 42 para. 4). |
| Selbstbehalt | Co-insurance | 10 % of the costs above the franchise, up to a yearly maximum. |
| Spezialitätenliste (SL) | List of pharmaceutical specialties | BAG list of medicines paid by basic insurance, with prices and possible restrictions (KVG Art. 52). |
| SwissDRG | Swiss diagnosis related groups | Case flat rate system for inpatient acute somatic care. |
| Swissmedic | Swiss Agency for Therapeutic Products | Authorises medicines. Legal name: *Schweizerisches Heilmittelinstitut*. |
| TARDOC | TARDOC single-service tariff | Outpatient tariff with almost 1,400 positions. With the flat rates it replaces TARMED from 1 January 2026. |
| Tiers garant | Patient pays first | Insured person pays the provider and claims reimbursement. |
| Tiers payant | Insurer pays provider | Insurer pays the provider directly. The patient gets a copy of the invoice. |
| Vertrauensarzt / Vertrauensärztin | Medical examiner | Independent physician who advises the insurer on medical questions and checks the duty to pay. |
| VVG | Insurance Contract Act | Private insurance law. Covers supplementary insurance. |

## Sources

All pages were opened and returned HTTP 200 on 21 December 2026. Fedlex pages are rendered with JavaScript. The law text was read from the consolidated HTML version through the Fedlex data service, at the stated version date. Laws and ordinances change, so check the current version before relying on an article or figure.

- Fedlex: [Health Insurance Act, KVG (SR 832.10)](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de). Read for Art. 1, 3, 4, 6, 32, 42, 49, 49a, 52, 57, 64, 64a and 65, version of 1 July 2026. Legal text only. It has no practice guidance.
- Fedlex: [Health Insurance Ordinance, KVV (SR 832.102)](https://www.fedlex.admin.ch/eli/cc/1995/3867_3867_3867/de). Read for Art. 59, 59a, 71a to 71d, 93, 103 and 104, version of 1 August 2026. Franchise and contribution amounts can change.
- Fedlex: [Health Care Benefits Ordinance, KLV (SR 832.112.31)](https://www.fedlex.admin.ch/eli/cc/1995/4964_4964_4964/de). Used for the ordinance title and the term *Limitationen*, version of 1 August 2026. Not read in full.
- Fedlex: [Health Insurance Supervision Act, KVAG (SR 832.12)](https://www.fedlex.admin.ch/eli/cc/2015/839/de). Read for Art. 2, 5 and 16, version of 1 July 2026. Insurer status, supplementary insurance, duty to accept insured persons, premium approval.
- Fedlex: [General Part of Social Insurance Law, ATSG (SR 830.1)](https://www.fedlex.admin.ch/eli/cc/2002/510/de). Read for Art. 33, version of 1 January 2024. Later changes were not checked.
- Fedlex: [Data Protection Act, DSG (SR 235.1)](https://www.fedlex.admin.ch/eli/cc/2022/491/de). Read for Art. 4, 5 and 62, version of 7 July 2025. Not a guide to applying the act.
- Fedlex: [Swiss Criminal Code (SR 311.0)](https://www.fedlex.admin.ch/eli/cc/54/757_781_799/de). Read for Art. 321, version of 1 November 2026. Legal text only.
- Fedlex: [Insurance Contract Act, VVG (SR 221.229.1)](https://www.fedlex.admin.ch/eli/cc/24/719_735_717/de). Used for the title of the act, version of 1 January 2024. Not read in detail.
- Fedlex: [Therapeutic Products Act, HMG (SR 812.21)](https://www.fedlex.admin.ch/eli/cc/2001/422/de). Read for Art. 9 and 68, version of 1 January 2025. Authorisation of medicines and the status of Swissmedic.
- BAG: [Health insurance](https://www.bag.admin.ch/de/krankenversicherung). Overview. Insurer recognition, supervision by the BAG and by FINMA for supplementary insurance.
- BAG: [Health insurance, the essentials](https://www.bag.admin.ch/de/krankenversicherung-das-wichtigste-in-kuerze). Number of insurers, equal treatment, cost sharing, tiers garant and tiers payant examples. A summary, not legal text.
- BAG: [Health insurance, supplementary insurance](https://www.bag.admin.ch/de/krankenversicherung-zusatzversicherungen). Supplementary insurance falls under the VVG, is voluntary, and has no duty to accept applicants.
- BAG: [Medicines](https://www.bag.admin.ch/de/arzneimittel). Role of the SL and of restrictions. Does not list individual medicines.
- BAG: [Reimbursement for the cost of medicinal products in individual cases](https://www.bag.admin.ch/en/reimbursement-for-the-cost-of-medicinal-products-in-individual-cases). Request by the treating physician before treatment, standard forms of the medical examiners' society. English summary of the process.
- BAG: [Press release, TARDOC and ambulatory flat rates approved, 30 April 2025](https://www.bag.admin.ch/de/newnsb/ZmuX5mu0cy0X4PeZqT-2o). Date and limit of the approval. It states the plan for 1 January 2026, not later events.
- BAG: [Fact sheet, outpatient physician tariff: functioning and main actors, 30 April 2025 (PDF)](https://cms.news.admin.ch/fileservice/sdweb-docs-prod-nsbcch-files/files/2025/04/30/75ebe4b1-dc68-4300-ad3b-4dae5ce37226.pdf). How TARDOC and flat rates work, tariff partners, role of the Federal Council and cantons. Position counts are those of 2025.
- BAG: [Popular vote on unified financing](https://www.bag.admin.ch/de/volksabstimmung-zur-anderung-des-bundesgesetzes-ueber-die-krankenversicherung-kvg-einheitliche-finanzierung-der-leistungen). Dates of unified financing and today's split between insurers and cantons. Ordinance details were still open.
- BAG: [Key figures of Swiss hospitals 2024 (PDF)](https://spitalstatistik-ld.bagapps.ch/data/download/KZP/kzp24_publication_de.pdf). Definition of case mix and case mix index. Statistical publication, not a tariff rule.
- OAAT AG: [Homepage](https://oaat-otma.ch/). Approved supplements and the revision for 1 January 2027, shareholders and partners. News items only.
- SwissDRG AG: [SwissDRG, acute somatic care](https://www.swissdrg.org/de/akutsomatik/swissdrg). Role of SwissDRG AG and the grouper, in force since 1 January 2012.
- SwissDRG AG: [SwissDRG, the tariff structure in acute somatic care (PDF)](https://www.swissdrg.org/download_file/view/44/356). Grouping, cost weight, base rate, owners. Version of 28 September 2023. It lists santésuisse and curafutura as backing organisations, which is older than the BAG fact sheet naming prio.swiss.
- BFS: [Medical coding and classifications](https://statistik.admin.ch/de/daten-statistiken-verstehen/nomenklaturen/medkk). CHOP, ICD-10-GM translations, coding manual, medical statistics. Does not list codes.
- BfArM: [ICD-10-GM version 2025, block I10 to I15](https://klassifikationen.bfarm.de/icd-10-gm/kode-suche/htmlgm2025/block-i10-i15.htm). Used to check the example code. German publisher of the ICD-10-GM, not a Swiss authority.
- Swissmedic: [Guidance document, product information for human medicinal products (PDF)](https://www.swissmedic.ch/dam/jcr:3990c97c-1dee-4a4a-8d93-8b7270c514ad/zl000_00_027e_wlarzneimittelinformation.21e7a82df8cd1c2f00935813e1c7e8b8.pdf). Meaning of information for healthcare professionals and where it is published. Technical guidance for applicants.
- FDPIC: [Disclosure of patient data](https://www.edoeb.admin.ch/de/bekanntgabe-von-patientendaten). Health data, professional secrecy and consent, proportionality. General guidance, not legal advice.
- NKRS: [Obligation to report and reporting process](https://www.nkrs.ch/en/information-for-reporting-agencies/obligation-to-report-and-reporting-process). Who reports cancer, what, to whom, within four weeks.
- SGV: [Swiss Society of Medical Examiners and Insurance Physicians](https://www.vertrauensaerzte.ch/). Existence and training role of the society. Homepage only.
- prio.swiss: [Invoice checks, billions of francs of savings (French)](https://prio.swiss/fr/controle-des-factures-quatre-milliards-de-francs-deconomies-au-benefice-des-assures/). Volume and automation of invoice checks. Industry press release with its own figures.
