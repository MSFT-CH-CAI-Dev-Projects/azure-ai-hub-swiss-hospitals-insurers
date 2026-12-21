# UC-005: Bed and theatre forecast with fair shift replanning

**Status:** Draft

**Perspectives:** Hospital

**Priority:** 7/10. The Federal Office of Public Health (FOPH) says the nursing shortage is getting worse, and nurses in a 2025 Swiss focus-group study describe shift planning as often unfair and opaque, but Swiss rostering software already covers rule checks and plan proposals, so the new part is the link from the forecast to the roster and the explanations.

## At a glance

A hospital ward needs enough nurses for the patients in its beds, but the number of patients changes every day: operations are booked, emergencies arrive, and discharges slip. The ward manager has to match the roster to that changing number and, when a nurse reports sick, phone colleagues one by one and check rest time and working hours. The demo forecasts the occupied beds of one surgical ward for the next three days with an uncertainty range, compares it with a what-if case (two patients stay one day longer), and converts it into nurses needed per shift. When a nurse calls in sick, it lists eligible replacements ranked by a transparent load score that measures fairness, and it explains each proposal and each exclusion. The ward manager decides, and the demo only simulates the request.

**The data is synthetic, so the predictions in this demo are not meaningful.** The goal is to show feasibility (Machbarkeit): hospitals that hold admission, operation and roster data can link them to a forecast and a rule-checked replacement list, and many hospitals don't know this is possible. A real project would first have to test any forecast on the hospital's own history.

| | |
| --- | --- |
| **Input** | Synthetic tables for one ward: about 84 days of admissions and discharges, an operating-theatre programme, planned discharges, a staff list and a one-week roster, plus a rules file. |
| **AI step** | A forecasting model estimates the unplanned part (emergency admissions, unplanned discharges) and the uncertainty band. A language model writes the what-if summary and the explanations in the selected language. Fixed rules do the arithmetic, the eligibility checks and the ranking. |
| **Output** | A forecast chart with band and capacity line, nurses needed per shift, and after a sick call up to three ranked replacements with reasons, excluded staff with the blocking rule, a simulated request and a decision log. |
| **Person decides** | The ward manager reviews the forecast, chooses or declines a replacement, and would send the real request. The AI never changes the roster, sends a message, assigns a bed, moves an operation or relaxes a rule. |
| **What we build** | A forecast screen and a replanning screen for one synthetic surgical ward, usable in German, French, Italian or English, with four scripted cases: a forecast with a what-if, a sick call with three ranked replacements, a sick call with no feasible option, and a ward without enough history. |

### Auf einen Blick (Deutsch)

Auf einer Bettenstation schwankt die Zahl der Patientinnen und Patienten täglich, weil Operationen geplant werden, Notfälle eintreffen und Austritte sich verschieben. Die Stationsleitung muss den Dienstplan darauf abstimmen und bei einer Krankmeldung Kolleginnen und Kollegen einzeln anrufen sowie Ruhezeiten und Arbeitszeiten prüfen. Die Demo prognostiziert für eine chirurgische Station die Bettenbelegung der nächsten drei Tage mit Unsicherheitsband, vergleicht sie mit einem Was-wäre-wenn-Szenario (zwei Patienten bleiben einen Tag länger) und rechnet sie in den Bedarf an Pflegefachpersonen pro Dienst um. Bei einer Krankmeldung schlägt sie bis zu drei geeignete Ersatzpersonen nach einem transparenten Belastungswert für eine faire Verteilung vor und begründet jeden Vorschlag und jeden Ausschluss. Die Stationsleitung entscheidet, die Demo simuliert die Anfrage nur, und weil alle Daten synthetisch sind, zeigen die Zahlen die Machbarkeit und keine echte Vorhersage.

| | |
| --- | --- |
| **Eingabe** | Synthetische Tabellen für eine Station: rund 84 Tage Ein- und Austritte, das OP-Programm, geplante Austritte, eine Personalliste und ein Dienstplan für eine Woche sowie eine Regeldatei. |
| **KI-Schritt** | Ein Prognosemodell schätzt den ungeplanten Teil (Notfalleintritte, ungeplante Austritte) und das Unsicherheitsband. Ein Sprachmodell formuliert die Was-wäre-wenn-Zusammenfassung und die Begründungen in der gewählten Sprache. Feste Regeln übernehmen die Berechnung, die Zulässigkeitsprüfung und die Rangfolge. |
| **Ergebnis** | Ein Prognosediagramm mit Band und Kapazitätslinie, der Bedarf an Pflegefachpersonen pro Dienst und nach einer Krankmeldung bis zu drei Ersatzvorschläge in Rangfolge mit Begründung, ausgeschlossene Personen mit der sperrenden Regel, eine simulierte Anfrage und ein Entscheidungsprotokoll. |
| **Entscheidung durch Menschen** | Die Stationsleitung prüft die Prognose, wählt eine Ersatzperson oder lehnt ab und würde die echte Anfrage senden. Die KI ändert nie den Dienstplan, sendet keine Nachricht, teilt kein Bett zu, verschiebt keine Operation und lockert keine Regel. |
| **Was wir bauen** | Ein Prognose- und ein Neuplanungs-Bildschirm für eine synthetische chirurgische Station auf Deutsch, Französisch, Italienisch oder Englisch, mit vier Fällen: Prognose mit Was-wäre-wenn, Krankmeldung mit drei Ersatzvorschlägen in Rangfolge, Krankmeldung ohne zulässige Lösung und eine Station mit zu kurzer Datenhistorie. |

## Key terms

For hub-wide terms such as the roles of hospitals and insurers, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md).

| Term | Meaning |
| --- | --- |
| Ward (Station), ward manager (Stationsleitung) | A hospital unit with a fixed number of beds and a nursing team. The ward manager leads the team and usually prepares and changes its shift roster. Ward codes such as CH2, CH3 and CH5 are fictional. |
| Shift roster (Dienstplan) | The plan of who works which shift. Hospitals use their own codes and times. Rostering software is called Personaleinsatzplanung (staff deployment planning) by Swiss vendors. |
| Shift (Dienst), night shift (Nachtdienst) | One working period. The demo uses three fictional shifts: E early 06:30 to 15:00, L late 13:30 to 22:00, N night 22:00 to 06:30. Each counts as 8.0 hours of work. |
| Sick call (Krankmeldung) | A nurse reports sick, and the shift becomes a gap that someone else has to cover. |
| Call-in (kurzfristiger Einsatz, Einspringen) | Working a shift one was not rostered for, announced at short notice. |
| Registered nurse (RN; Pflegefachperson HF/FH) | A nurse with a tertiary qualification: HF is Höhere Fachschule (higher vocational college) and FH is Fachhochschule (university of applied sciences). The demo treats RN as the role a gap needs. |
| Healthcare specialist (Fachfrau/Fachmann Gesundheit EFZ, FaGe) | A nursing profession trained by a three-year apprenticeship that ends with the Federal VET Diploma (Eidgenössisches Fähigkeitszeugnis, EFZ). Also translated as healthcare assistant. In the demo a FaGe cannot fill an RN gap. Real skill-mix rules differ by hospital (assumption to validate). |
| Float pool (Springerpool) | Nurses who cover several wards. In the demo, nurses of ward CH2 may cover ward CH3. |
| Load score (Belastungswert) | The demo's fairness measure: 3 points per call-in in the last 56 days, 1 per night shift in the last 28 days, 1 per weekend day in the last 28 days. The demo chose these weights and they can be changed. |
| Decision log (Entscheidungsprotokoll) | The demo's record of who chose which option under which rules version. It is not the legal working-time record. |
| Night work (Nachtarbeit) | Work at night. The Labour Act requires the person's consent, which the demo checks as rule R2. |
| Census (Belegung) | The number of occupied beds at one moment. The demo uses the count at midnight. Capacity is the number of beds, 24 on the demo ward. |
| Forecast with uncertainty band (Prognose mit Unsicherheitsband) | An expected value per day plus a range. An 80% band means the real value should fall inside the range on about 4 of 5 days if the model is reliable. |
| What-if scenario (Was-wäre-wenn-Szenario) | The same forecast with one changed assumption, shown next to the baseline. Here: two planned discharges happen one day later. |
| Feasibility (Machbarkeit) | The question the demo answers: whether linking admission, operation and roster data to a forecast and a rule-checked replacement list can work at all. It does not show real accuracy. |
| Admission, discharge, transfer (ADT; Eintritt, Austritt, Verlegung) | The three events that a hospital information system records when a patient arrives, leaves or moves between wards. |
| Elective and other admissions (Wahleintritt, übrige Eintritte) | Elective admissions are booked in advance, mostly for a planned operation. Other admissions are emergencies, referrals by family doctors and transfers from the intensive care unit (ICU, Intensivstation), and cannot be booked. |
| Length of stay (Aufenthaltsdauer) | Days between admission and discharge. It decides when a bed becomes free again. |
| Bed management (Bettendisposition, Bettenmanagement) | The daily job of finding a free bed for each patient who comes in and of tracking who leaves. |
| Operating theatre (OP-Saal, Operationssaal) | Room where operations take place. OP stands for Operation. The demo has four, OP1 to OP4, each with 540 minutes of planned time per day. |
| OP programme, theatre coordination (OP-Programm, OP-Koordination) | The list of planned operations per day, theatre and start time, and the role that builds it together with surgery and anaesthesia. |
| Ear, nose and throat (Hals-Nasen-Ohren, HNO; ENT) | A surgical specialty. It appears as a specialty value in the demo's OP programme file. |
| Hospital information system (Klinikinformationssystem, KIS) | The main software with patient records and ADT events. In the demo, CSV files stand in for it. |
| Nursing director (Pflegedienstleitung) | The senior nursing manager of a hospital, who sets nursing staffing policy. In the demo, the rules file stands for their decisions. |
| Hospital (Spital) | The Swiss word for a hospital. The demo's fictional hospital is called "Demo Spital Nordstadt". |
| Human resources (HR) | The hospital department that holds employee data such as the staff list. |
| Labour Act (Arbeitsgesetz, ArG) | The federal law on working time and rest, including the weekly maximum, daily rest and night-work consent. |
| Ordinances 1 and 2 to the Labour Act (Verordnung 1 und 2 zum Arbeitsgesetz, ArGV 1, ArGV 2) | ArGV 1 holds general rules such as involving staff in roster planning and informing them early. ArGV 2 holds special rules for sectors such as hospitals. |
| Collective labour agreement (Gesamtarbeitsvertrag, GAV) | An agreement between employers and unions that can add to or, within limits, replace rules. Out of scope unless configured. |
| Nursing initiative (Pflegeinitiative) | A popular initiative "Für eine starke Pflege" that voters accepted on 28 November 2021. It added Art. 117b to the Federal Constitution (Bundesverfassung, BV) and is implemented in stages. |
| BGAP (Bundesgesetz über die Arbeitsbedingungen in der Pflege) | A bill (25.054) for working conditions in nursing, part of implementing the nursing initiative. It is not law. The Federal Council adopted the draft on 21 May 2025 and Parliament is still deciding. |
| Federal Council (Bundesrat) | The Swiss federal government. It proposes bills to Parliament. |
| Federal Office of Public Health (Bundesamt für Gesundheit, BAG; FOPH) | The federal health authority. In this spec it is the source for the nursing shortage and for the BGAP draft. |
| State Secretariat for Economic Affairs (Staatssekretariat für Wirtschaft, SECO) | The federal authority that publishes the official guidance on the Labour Act ordinance ArGV 2. |
| Data protection act (Datenschutzgesetz, DSG; nDSG, revFADP) | The Swiss Federal Act on Data Protection in its revised version. The load score is personal data about employees under it. |
| Fedlex | The official online platform for Swiss federal law, run by the Federal Chancellery (Bundeskanzlei). |
| Legal citation (SR, Art.) | SR is the Systematische Rechtssammlung (Classified Compilation of Federal Legislation), which numbers every federal law, for example SR 822.11 for the Labour Act. Art. is Artikel (article) and para is Absatz (paragraph). |
| ARIMA | AutoRegressive Integrated Moving Average, a classic statistical method for time-series forecasts. A source in this spec uses it for hospital occupancy. |

## Actors and data

### Actors

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Ward manager (Stationsleitung) | Hospital | Leads the nursing team of one ward, prepares the roster, handles sick calls and asks colleagues to cover. Main user. | Reads the forecast, chooses a replacement option. |
| Bed manager (Bettendisposition) | Hospital | Finds a bed for each admission, collects expected discharges from the wards and tells patients when to come. | Not a separate screen. Would read the same forecast (assumption to validate). |
| Theatre coordinator (OP-Koordination) | Hospital | Builds the OP programme with surgery and anaesthesia and changes it when emergencies or delays occur. | Not shown. The OP programme is an input file. |
| Nursing director (Pflegedienstleitung) | Hospital | Sets nursing staffing policy and, in this spec, owns the roster rules and the fairness criteria (assumption to validate). | Not shown. The rules file stands for their decisions. |
| Central roster planning (assumption) | Hospital | In some hospitals, a central team plans rosters instead of each ward manager. | Not shown. |
| Nursing staff | Hospital | Work the shifts, report absences and wishes, and can accept or decline a request. Employees must be involved in roster planning and informed early (ArGV 1 Art. 69). | Fictional named people in tables. No staff screen. |
| Physicians | Hospital | Decide the planned discharge date and the operation (assumption: they set the discharge date). | Not shown. Their dates arrive as data. |
| Hospital information system and rostering system | Hospital IT | Hold the ADT events and the roster. | Replaced by synthetic CSV files. |

### Documents and data

Real formats and interfaces differ by hospital and are unknown to this spec. CSV and YAML are the demo's simple stand-ins (assumption to validate). All names, IDs and numbers are fictional.

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| ADT history (`adt_daily.csv`) | CSV, one row per ward and day, about 84 days | Exported from the hospital information system, read by the forecast | Date, weekday, elective admissions, other admissions, discharges, net transfers, census at midnight. |
| OP programme (`op_schedule.csv`) | CSV, one row per operation | Built by theatre coordination, read by the forecast | Operation ID, date, theatre, start, planned minutes, specialty, inpatient or outpatient, ward after the operation. |
| Planned discharges (`planned_discharges.csv`) | CSV, one row per patient case | Set by physicians and wards, read by the forecast | Fictional case reference, ward, planned discharge date, destination (home, rehabilitation, home care). |
| Staff list (`staff.csv`) | CSV, one row per person | Held by HR or the rostering system, read by replanning | ID, name, role, contract percentage, consent to night work, willingness to take extra shifts, home ward. |
| Roster (`roster.csv`) | CSV, one row per person and day | Prepared by the ward manager, read by replanning | Staff ID, date, shift code, start, end, status (planned, worked, sick, holiday, training). |
| Rules and settings (`rules.yaml`) | YAML | Owned by the nursing director, read by forecast and replanning | Forecast settings, staffing ratios, hard rules, fairness weights, the what-if definition. |
| Forecast result | JSON | Forecast, read by the forecast screen | Per day: booked and expected admissions and discharges, expected census, band, capacity, nurses needed. |
| Replanning proposal | JSON | Replanning, read by the replanning screen | The gap, up to three ranked options with checks and explanation, excluded staff with blocking rules. |
| Replacement request (simulated) | Text | Drafted by the demo, shown only | Short message to the chosen person that can be declined. Never sent. |
| Decision log | JSON line | Written by the demo | Who chose what, when, with which rules version and which values. |

```mermaid
erDiagram
    WARD ||--o{ ADT_DAY : "history"
    WARD ||--o{ PLANNED_DISCHARGE : "expects"
    OP_CASE }o--|| WARD : "sends patient to"
    WARD ||--o{ SHIFT_DEMAND : "needs"
    STAFF ||--o{ ROSTER_ENTRY : "works"
    ROSTER_ENTRY }o--|| SHIFT_TYPE : "is of"
    SHIFT_DEMAND ||--o{ GAP : "can leave"
    GAP ||--o{ OPTION : "gets"
    STAFF ||--o{ OPTION : "is proposed as"
    RULES ||--o{ OPTION : "checked against"
    OPTION ||--o| DECISION_LOG : "may end in"
```

## Workflow and value

- **Audience and setting:** Ward managers and nursing management who plan staffing for a ward, bed managers who find beds for admissions, and theatre coordinators who build the OP programme. The work happens every day, with the hardest moments in the evening and early morning, when a sick call or an emergency changes the plan.
- **Current workflow and problem:** Beds and operations are planned a few days ahead and corrected daily, and a sick call is covered by phoning colleagues (see "Today, without AI"). The workshop sources describe three problems: the same willing colleagues are asked again and again, short-notice changes can breach working-time rules such as minimum rest, and a delayed discharge can leave too few beds for the next day's operations. How often this happens is an assumption to validate with nursing management and bed managers.
- **Expected benefit:** Show the expected beds and nurses needed for the next 72 hours with the uncertainty visible, compare one what-if, and propose replacement shifts that respect configured rules and spread extra shifts evenly. The demo proves the approach on synthetic data. It claims no measured staffing, accuracy or satisfaction gain. A pilot would test the forecast against the hospital's own history before anyone relies on it.

## Process flow

### Today, without AI

Steps 1 to 3 are the planning routine, steps 4 to 7 are a sick call. The order and the roles are taken from public descriptions by two Swiss hospitals and may differ elsewhere.

```mermaid
sequenceDiagram
    participant TC as Theatre coordinator
    participant BM as Bed manager
    participant WM as Ward manager
    participant N as Nursing staff
    TC->>BM: Rough OP programme about 10 days ahead, refined the day before
    Note over TC,BM: F2 programme and beds depend on each other
    WM->>BM: Report expected discharges, bed manager places admissions
    Note over WM,BM: F1 beds cannot be planned far ahead
    WM->>WM: Compare expected patients with the roster
    Note over WM: F3 bed view and staff view are separate
    N->>WM: Sick call
    WM->>N: Phone colleagues one by one
    Note over WM,N: F4 the same people are asked again and again
    WM->>WM: Check rest time, hours and consent
    Note over WM: F5 rule check by hand or in rostering software
    WM->>N: Ask one colleague to take the shift, update the roster
    Note over WM,N: F6 planning feels unfair and opaque
```

1. The theatre coordinator plans the OP programme roughly 10 days ahead and refines it the day before. Surgery, anaesthesia and bed management are involved, and the programme should be final in the afternoon so that bed management can tell patients when to come ([Spital Emmental](https://blog.spital-emmental.ch/beitrag/4319)).
   - Friction F2 (source-backed): emergencies, operations that run long or short, and sick leave disrupt the programme, and the programme and the available beds depend on each other.
2. Wards report expected discharges, and the bed manager places the admissions. A hospital describes that bed capacity cannot be calculated far ahead, so a bed is searched the day before the operation, based on expected discharges, and the plan is never final ([Spital Emmental](https://blog.spital-emmental.ch/beitrag/4859)). Another hospital describes a day with 7 empty beds against 18 needed, which bed management solved by asking all wards to report discharges at once ([Spitäler FMI](https://www.spitalfmi.ch/de/aktuell/detail/article/damit-niemand-im-spital-ohne-bett-dasteht.html)).
   - Friction F1 (source-backed): a missing discharge means a missing bed, and emergencies, family-doctor referrals and transfers from intensive care add admissions.
3. The ward manager compares the expected patients with the roster.
   - Friction F3 (assumption to validate): the bed view and the staffing view live in different tools and the bed forecast does not reach the roster automatically.
4. A nurse reports sick, often in the evening or early morning.
5. The ward manager phones colleagues one by one.
   - Friction F4 (workshop-reported, assumption to validate): the same willing colleagues are asked again and again. A survey of 994 nurses in Swiss psychiatric hospitals found that 9% took over a shift at short notice at least three times a month ([Gehri et al. 2023](https://doi.org/10.1016/j.ijnurstu.2023.104583)). That is psychiatry, not a surgical ward.
6. The ward manager checks rest time, weekly hours and night-work consent, by hand or with the rostering software.
   - Friction F5 (partly source-backed): Swiss rostering software already checks such rules in real time ([Polypoint](https://www.polypoint.ch/de-ch/loesung/personaleinsatzplanung), vendor claim). How often manual changes breach a rule is an assumption to validate.
7. A colleague agrees and the roster is updated. Employees must be involved in roster changes and informed as early as possible, as a rule two weeks before an assignment (ArGV 1 Art. 69), which a sick call cannot meet.
   - Friction F6 (source-backed, qualitative): in focus groups with 21 participants from Swiss acute hospitals, home care and nursing homes, current scheduling often lacked fairness and transparency ([Gerlach et al. 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12406402/)).

### With the demo

The demo adds a forecast to steps 1 to 3 and replaces the phoning and checking in steps 5 and 6. Blue steps are AI, grey steps are fixed rules, green steps are people.

```mermaid
flowchart TD
    A["1 Load synthetic tables: admissions, OP programme, discharges, roster - Rule"]
    B["2 Forecast beds with 80% band, baseline and what-if - AI"]
    C["3 Convert beds to nurses needed per shift - Rule"]
    D["4 Ward manager reads forecast and what-if - Person"]
    E["5 Sick call creates a gap in the roster - Person"]
    F["6 Hard rules remove ineligible staff - Rule"]
    G{"7 Anyone eligible?"}
    H["8 Rank by load score, keep the top 3 - Rule"]
    I["9 Explain options and exclusions in the selected language - AI"]
    J["10 Ward manager chooses an option or declines - Person"]
    K["11 Simulated request and decision log - Rule"]
    L["12 Show the blocking rules, roster unchanged - Rule"]
    A --> B --> C --> D --> E --> F --> G
    G -->|yes| H --> I --> J --> K
    G -->|no| L
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class B,I ai
    class A,C,F,H,K,L rule
    class D,E,J person
```

AI also writes a short summary of the what-if in step 2. A person handles the case without an option: step 12 hands over to the ward manager, who finds a solution outside the demo.

## Inputs, processing, and outputs

### Input

All files are synthetic and in English with fictional names. Demo ward "CH3" (surgical ward 3) of "Demo Spital Nordstadt" has 24 beds. The demo clock is fixed at Tuesday 2027-02-02, 17:40.

`adt_daily.csv` (excerpt for CH3). The first row is only the starting census. Census = previous census + elective + other − discharges + net transfers.

```csv
date,weekday,elective,other,discharges,transfers_net,census_midnight
2027-01-26,Tue,,,,,20
2027-01-27,Wed,6,1,6,0,21
2027-01-28,Thu,5,2,5,0,23
2027-01-29,Fri,4,1,7,0,21
2027-01-30,Sat,0,1,2,1,21
2027-01-31,Sun,0,2,1,0,22
2027-02-01,Mon,5,1,7,0,21
```

`op_schedule.csv` (excerpt, Wednesday 2027-02-03; the full file has the rest of the day):

```csv
op_id,date,theatre,start,planned_min,specialty,admission_type,post_op_destination
OP-0301,2027-02-03,OP1,07:30,120,general surgery,inpatient,CH3
OP-0302,2027-02-03,OP1,10:00,90,general surgery,inpatient,CH3
OP-0303,2027-02-03,OP2,07:30,150,orthopaedics,inpatient,CH3
OP-0304,2027-02-03,OP3,08:00,60,ENT,outpatient,home
```

`planned_discharges.csv` (excerpt; the case reference is a fictional token, not a patient identifier):

```csv
case_ref,ward,planned_discharge,destination
C-1042,CH3,2027-02-03,home
C-1057,CH3,2027-02-03,rehabilitation
C-1061,CH3,2027-02-03,home_care
```

`staff.csv` (all 11 people of the fixture):

```csv
id,name,role,contract_pct,night_consent,volunteer,home_ward
S01,Nina Beispiel,RN,100,yes,no,CH3
S02,Lea Muster,RN,80,yes,yes,CH3
S03,Elif Demo,RN,100,yes,no,CH2
S04,Jonas Beispiel,RN,60,yes,no,CH3
S05,Dario Probst,RN,100,yes,yes,CH3
S06,Marco Fiktiv,RN,100,yes,no,CH3
S07,Sara Test,RN,80,no,no,CH3
S08,Pia Demo,FaGe,80,yes,no,CH3
S09,Tom Muster,RN,100,yes,no,CH3
S10,Ines Beispiel,RN,60,yes,no,CH3
S11,Kim Demo,FaGe,100,yes,no,CH3
```

`roster.csv` (excerpt around the sick call; the demo sums the rows of Monday to Sunday to get the week hours):

```csv
staff_id,date,shift,start,end,status
S03,2027-01-31,L,13:30,22:00,worked
S02,2027-02-01,L,13:30,22:00,worked
S04,2027-02-01,E,06:30,15:00,worked
S06,2027-02-02,E,06:30,15:00,worked
S10,2027-02-02,,,,holiday
S01,2027-02-02,N,22:00,06:30,sick
S11,2027-02-02,N,22:00,06:30,planned
```

`rules.yaml` holds the settings that the nursing director would own. Fairness and legal limits are explicit values, not model behaviour:

```yaml
id: demo-rules-1
profile: conservative            # alternative: hospital (9 h rest, not fully verified by the demo)
forecast:
  interval: 0.8                  # the band should cover this share of days
  min_history_days: 28
  max_band_width_beds: 6         # wider bands are labelled "too uncertain"
demand:                          # invented for the demo, not a real staffing standard
  patients_per_nurse: {E: 5.5, L: 5.5, N: 11}
  min_registered_nurses_per_shift: 1
  rounding: up
what_if:
  name: two_discharges_delayed
  delay_discharges: [C-1057, C-1061]
  delay_days: 1
hard_rules:
  R1_qualification: {required_role: RN}
  R2_night_consent: {applies_to_shifts: [N]}
  R3_min_rest_hours: 11          # checked before and after the new shift
  R4_max_week_hours: 50
  R5_absence: {blocking: [sick, holiday, training]}
  R6_no_overlap: true
  cover_from_wards: [CH3, CH2]
soft_rules:
  load_score: {call_ins_56d: 3, nights_28d: 1, weekend_days_28d: 1}
  tie_break: volunteer_first
  max_options: 3
flags:
  short_notice_days: 14
```

### Processing

The data flows from input tables through the forecast to staffing demand, then, after a sick call, through the rule check and ranking to the options and the log.

1. **Rule:** Load the files and check the history. A ward with fewer than `min_history_days` of history gets no forecast (case D).
2. **Rule:** Build the booked part for each day: elective admissions from inpatient operations in the OP programme with the ward as destination, and planned discharges from the discharge list.
3. **AI:** A forecasting model estimates the unplanned part: other admissions, unplanned discharges and extra operation minutes (emergency or add-on operations) per day, from weekday patterns in the history. It also gives the 80% band, taken from the quantiles of its own past errors on the history. The method is open (see candidates below). Because the history is synthetic, the model only learns the pattern that the fixture generator put in, which is why its output shows the mechanics and not real predictive power.
4. **Rule:** Combine the parts into the expected census: previous census + elective + other − planned discharges − unplanned discharges. Add the expected extra operation time to the booked theatre minutes to get the theatre use.
5. **Rule:** Compute the what-if by moving the two named discharges one day later and recalculating. Show it next to the baseline.
6. **Rule:** Convert the census into nurses per shift: census divided by patients per nurse, rounded up, with at least one RN. Compare with the roster to show open demand. A day whose band is wider than `max_band_width_beds` is labelled "too uncertain" and shows no staffing figure.
7. **AI:** A language model summarises baseline versus what-if in the selected language. It only gets the structured results and must not add numbers.
8. **Person:** The presenter, playing the ward manager, triggers a sick call for a shift.
9. **Rule:** Mark the shift as a gap, with the role the roster is missing.
10. **Rule:** Check each person against the hard rules in the table below. A person who fails any rule is excluded with the rule IDs and the values.
11. **Rule:** Rank the rest by load score (lowest first), break ties with `volunteer_first`, and keep the top three. Flag the change as short notice if it is less than 14 days ahead. If nobody is left, stop and show the blocking rules.
12. **AI:** A language model explains each option and each exclusion in the selected language, using only the structured values.
13. **Person:** The ward manager chooses an option, or declines all of them.
14. **Rule:** Show the simulated request and write the decision log.

The hard rules and what they rest on:

| ID | Rule | Default | Basis |
| --- | --- | --- | --- |
| R1 | Qualification | The gap needs an RN. | Demo choice. Skill-mix rules vary by hospital (assumption to validate). |
| R2 | Consent to night work | A night shift needs the person's consent. | ArG Art. 17 para 6. |
| R3 | Rest between two shifts | 11 hours before and after the new shift. | ArG Art. 15a (11 consecutive hours, shorter under conditions). ArGV 2 Art. 15 points hospitals to special rules in Art. 5 and Art. 9, which allow less rest if a longer rest averages out over two weeks. The workshop PDF says "11 h mandatory", a simplification, so the hospital profile (9 h) is configurable and the demo checks only the minimum, not the average. |
| R4 | Maximum weekly hours | 50 hours. | ArG Art. 9. FOPH states that nursing is currently at 50 hours. The BGAP bill would lower it to 45, and its final text is open. |
| R5 | Absence | No shift during sick leave, holiday or training. | Basic planning logic. |
| R6 | No overlap | One shift at a time. | Basic planning logic. |

Fixed rules cover everything except the forecast of the unplanned part and the wording. An optimisation solver such as OR-Tools is not needed for one gap, because listing every candidate and sorting them is enough. A solver only pays off when several gaps compete for the same people, which is out of scope.

Candidate Azure building blocks (to confirm against current documentation before implementation):

- A forecasting model, either in code or with [automated forecasting in Azure Machine Learning](https://learn.microsoft.com/en-us/azure/machine-learning/concept-automl-forecasting-methods). Its methods expect features that are known for the whole horizon, which suits the booked OP programme.
- A language model deployed through [Microsoft Foundry](https://learn.microsoft.com/en-us/azure/ai-foundry/what-is-foundry) for the summaries and explanations.
- [Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/overview) to host the API with the rule engine.

### Output

Forecast result (abridged, one day of four):

```json
{
  "ward": "CH3", "capacity_beds": 24, "as_of": "2027-02-02T17:40", "rules": "demo-rules-1",
  "days": [
    {
      "date": "2027-02-03", "weekday": "Wed",
      "census_start": 22, "elective_booked": 6, "other_expected": 1,
      "discharges_planned": 6, "discharges_unplanned_expected": 1,
      "census_expected": 22, "band_80": [20, 24], "band_width": 4,
      "nurses_needed": {"E": 4, "L": 4, "N": 2},
      "what_if": {"census_expected": 24, "band_80": [22, 26], "nurses_needed": {"E": 5, "L": 5, "N": 3}}
    }
  ]
}
```

Replanning proposal (abridged, option 1 only):

```json
{
  "gap": {"ward": "CH3", "date": "2027-02-02", "shift": "N", "role": "RN", "missing": 1, "reason": "sick call S01"},
  "options": [
    {
      "rank": 1, "staff_id": "S02", "rest_h": 24.0, "week_h_after": 41.5,
      "load_before": 4, "load_after": 8, "load_median": 5, "short_notice": true,
      "explanation": {"lang": "en", "text": "Lea Muster can cover tonight's night shift (22:00-06:30). ..."}
    }
  ],
  "excluded": [{"staff_id": "S06", "rules": ["R3"], "detail": "rest 7.0 h, minimum 11 h"}],
  "decision": null
}
```

Every number on screen comes from these structured results. "Show data" opens the rows behind a figure, such as the roster entries behind a rest value.

Forecast screen (the chart is text art, `#` is the 80% band and `O` the expected value):

```text
+------------------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI output: review by the ward manager       |
| Demo Spital Nordstadt | Ward CH3, 24 beds | Demo clock Tue 02.02. 17:40 | EN |
| The numbers show how the demo works, not what will happen in a hospital      |
+------------------------------------------------------------------------------+
| Occupied beds at midnight, ward CH3 (# = 80% band, O = expected)             |
| 26    |                   #       #                                          |
| 25    |                   #       #       #                                  |
| 24 cap|           #       O       #       #                                  |
| 23    |   #       #       #       O       #                                  |
| 22    |   O       O       #       #       #                                  |
| 21    |   #       #               #       O                                  |
| 20    |           #               #       #                                  |
| 19    |                                   #                                  |
| 18    |                                   #                                  |
| 17    |                                   #                                  |
|       +  Tue     Wed     Wed*    Thu     Fri                                 |
| cap = 24 beds. Wed* = what-if: two Wed discharges delayed by one day         |
| Fri: band is 8 beds wide, above the limit of 6, so 'too uncertain'           |
+------------------------------------------------------------------------------+
| Nurses needed on Wed (early / late / night)                                  |
|   Baseline 4 / 4 / 2   What-if 5 / 5 / 3   Rostered 4 / 4 / 2                |
|   What-if: 3 shifts are one nurse short (the demo does not replan these)     |
| Theatre use Wed: 97% = 93% booked + 4% expected add-on (4 x 540 min)         |
| AI summary: In the what-if, Wed ends at 24 of 24 beds. The upper end of      |
| the band is 26, so up to 2 patients may have no bed.        [Show data]      |
+------------------------------------------------------------------------------+
```

Replanning screen after the sick call:

```text
+------------------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data | AI output: review by the ward manager       |
| Sick call: Nina Beispiel (RN), night shift N, Tue 02.02., 22:00-06:30        |
| Gap: 1 registered nurse | Rules demo-rules-1, profile 'conservative'         |
+------------------------------------------------------------------------------+
| Proposals (all rules passed)        Rest    Week h  Load  After  vs median   |
| 1 Lea Muster, RN 80%                24.0 h   41.5     4     8      -1        |
| 2 Elif Demo, RN 100%, float pool    48.0 h   48.0     6    10      +1        |
| 3 Jonas Beispiel, RN 60%            31.0 h   33.0     9    13      +4        |
| Eligible, not proposed: Dario Probst (load 14, 4 call-ins in 56 days)        |
+------------------------------------------------------------------------------+
| Why Lea Muster? She is a registered nurse with night-work consent. Her last  |
| shift ended 24 h before the start (minimum 11 h). Her week reaches 41.5 h    |
| (maximum 50 h). Load 4 is below the median of 5.            [Show data]      |
|                                                                              |
| Not available (5), with the rule that blocks each:                [Details]  |
|   Marco Fiktiv: rest 7.0 h, minimum 11 h                                     |
|   Sara Test: no consent to night work                                        |
|   Pia Demo: not a registered nurse                                           |
|   Tom Muster: week would reach 52.0 h, maximum 50 h                          |
|   Ines Beispiel: approved holiday                                            |
+------------------------------------------------------------------------------+
| [Choose option 1]  [Choose 2]  [Choose 3]  [Nobody, keep roster]             |
| Load = 3 x call-ins (56 d) + 1 x nights (28 d) + 1 x weekend days (28 d)     |
+------------------------------------------------------------------------------+
```

After "Choose option 1" the screen shows the simulated request and the log entry from case B, marked "not sent".

## Worked example

### Case A: forecast and what-if (Tuesday 2027-02-02, 17:40)

The census at the end of Monday is 21 of 24 beds. The forecast adds the booked admissions (from the OP programme), subtracts the planned discharges, and adds the model's estimate of the unplanned part. Values are rounded to whole patients.

| Day | Start | + elective (booked) | + other (model) | − planned discharges | − unplanned (model) | Expected | 80% band |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tue | 21 | 6 | 1 | 5 | 1 | 22 | 21 to 23 |
| Wed | 22 | 6 | 1 | 6 | 1 | 22 | 20 to 24 |
| Thu | 22 | 5 | 1 | 4 | 1 | 23 | 20 to 26 |
| Fri | 23 | 4 | 1 | 6 | 1 | 21 | 17 to 25 |

The model estimates the band from its past errors. Friday's band is 8 beds wide, above the configured limit of 6, so the demo labels Friday "too uncertain" and shows no staffing figure. A planner should read the band as "most likely between 20 and 24 on Wednesday", not as a promise.

What-if "two discharges delayed": the cases C-1057 and C-1061 leave on Thursday instead of Wednesday. Wednesday becomes 24 expected (band 22 to 26), which is the full ward, and the upper end of the band means up to two patients may have no bed. Thursday stays at 23, because the two patients leave then. The change is visible next to the baseline, and nothing in the OP programme or the bed plan changes.

Nurses needed per shift (census divided by 5.5 for early and late, by 11 for night, rounded up):

| Day | Census | Early / late / night needed | Rostered (fixture) |
| --- | --- | --- | --- |
| Tue | 22 | 4 / 4 / 2 | 4 / 4 / 2 |
| Wed | 22 | 4 / 4 / 2 | 4 / 4 / 2 |
| Wed, what-if | 24 | 5 / 5 / 3 | 4 / 4 / 2, so one nurse short on each of 3 shifts |
| Thu | 23 | 5 / 5 / 3 | 5 / 5 / 3 |
| Fri | 21 | too uncertain, no figure | not shown |

Theatre use, booked plus expected add-on: Tuesday 86% + 8% = 94%, Wednesday 93% + 4% = 97%, Thursday 79% + 6% = 85%, Friday 69% + 2% = 71%, against 2,160 planned minutes per day.

The AI summary in English: "In the what-if, Wednesday ends at 24 of 24 beds. The upper end of the band is 26, so up to 2 patients may have no bed. Each shift on Wednesday needs one more nurse than rostered." The planned-discharge reasons (waiting for rehabilitation or home care) are an assumption to validate with bed managers.

### Case B: sick call with replacement options

At 17:40 on the same Tuesday, Nina Beispiel (RN, S01) reports sick for the night shift N (22:00 to 06:30). The night demand is 2 and the roster has S01 and Kim Demo (FaGe, S11). Without S01 no RN is on the shift, so the gap is one RN. The change is less than 14 days ahead and is flagged short notice. Nine people are candidates: 8 CH3 staff and Elif Demo, a float nurse from CH2 (Kim Demo is already on the shift). The team median load of the candidates is 5.

| Person | Check results | Load before, after | Result |
| --- | --- | --- | --- |
| Lea Muster | Last shift Mon late ended 22:00, rest 24.0 h. Week 33.5 + 8.0 = 41.5 h. Free on Wednesday. | 4, 8 | Option 1 (volunteer, lowest load) |
| Elif Demo | Last shift Sun late, rest 48.0 h. Week 40.0 + 8.0 = 48.0 h. Free on Wednesday. | 6, 10 | Option 2 |
| Jonas Beispiel | Last shift Mon early ended 15:00, rest 31.0 h. Week 25.0 + 8.0 = 33.0 h. Free on Wednesday. | 9, 13 | Option 3 |
| Dario Probst | Passes all rules, week 42.0 + 8.0 = 50.0 h. | 14, 18 | Eligible, not in the top 3. He volunteers and was called in 4 times in 56 days, so the score keeps asking him less. |
| Marco Fiktiv | Early shift Tue ended 15:00, rest 7.0 h, minimum 11 h. | 5 | Excluded by R3 |
| Sara Test | No consent to night work. | 5 | Excluded by R2 |
| Pia Demo | FaGe, not an RN. | 1 | Excluded by R1 |
| Tom Muster | Week 44.0 + 8.0 = 52.0 h, maximum 50 h. | 11 | Excluded by R4 |
| Ines Beispiel | Approved holiday. | 2 | Excluded by R5 |

Explanation for option 1 in English: "Lea Muster can cover tonight's night shift (22:00 to 06:30). She is a registered nurse, has agreed to night work and her last shift ended 24 hours ago (minimum 11 hours). Her week reaches 41.5 hours (maximum 50). Her load score is 4 against a team median of 5. This is a proposal for the ward manager to review."

The same in German: "Lea Muster kann den Nachtdienst heute (22:00 bis 06:30) übernehmen. Sie ist Pflegefachperson, hat der Nachtarbeit zugestimmt und ihr letzter Dienst endete vor 24 Stunden (Minimum 11 Stunden). Ihre Woche kommt auf 41,5 Stunden (Maximum 50). Ihr Belastungswert ist 4, der Median im Team liegt bei 5. Das ist ein Vorschlag zur Prüfung durch die Stationsleitung."

The ward manager chooses option 1. The demo shows the simulated request (never sent): "Hallo Lea, auf CH3 fehlt heute Nacht (22:00 bis 06:30) eine Pflegefachperson wegen einer Krankmeldung. Kannst du den Dienst übernehmen? Bitte antworte bis 19:00. Eine Absage ist jederzeit möglich." The log entry records the gap, the chosen option, the rules version `demo-rules-1` and the values above. Whether a hospital may order such a change or must ask is an assumption to validate, so the demo only asks.

### Case C: no feasible option

On Friday 2027-02-05 at 12:30, a nurse reports sick for the late shift L (13:30 to 22:00). This case has its own fixture roster, so the weekly hours differ from case B. The 9 candidates are the same people as in case B, and all of them fail a hard rule:

- Lea Muster is already on the early shift that day, which overlaps (R6).
- Elif Demo is absent for training and Sara Test is sick (R5).
- Pia Demo is a FaGe (R1).
- Jonas Beispiel, Marco Fiktiv and Ines Beispiel worked the night before, so they have only 7.0 hours of rest (R3).
- Dario Probst (49.0 + 8.0 hours) and Tom Muster (47.0 + 8.0 hours) would exceed 50 hours (R4).

The screen says "No feasible option under the configured rules", names the blocking rule per person, leaves the roster unchanged and doesn't suggest a workaround. The AI does not relax a rule. The ward manager then decides outside the demo, for example to call the central planning or to move work.

### Case D: ward without enough history

A new ward CH5 has 9 days of history, below the 28 required. The demo shows "Not enough history (9 of at least 28 days), no forecast" and no chart. The replanning still works for CH5, because it only needs the roster and the staff list.

## Demo scope

- **Scenario:** The presenter follows these steps and names the hospital perspective and the synthetic data at the start.
  1. Select a language and open the forecast screen for ward CH3 (case A). Explain the band and the capacity line, and point out that Friday is "too uncertain".
  2. Switch on the what-if and compare Wednesday with the baseline. Show the nurses needed and read the AI summary.
  3. Trigger the sick call (case B). Walk through the three options, the load score and the excluded staff.
  4. Choose option 1 and show the simulated request and the log entry.
  5. Trigger the Friday sick call (case C) to show the "no feasible option" result.
  6. Open ward CH5 (case D) to show that a forecast needs history.
  7. Optionally change the maximum weekly hours in the rules file from 50 to 45 and rerun case B. Elif Demo (48.0 h) and Dario Probst (50.0 h) are then excluded by R4, which shows that the rules are settings and not model behaviour.
  8. Say plainly: the numbers are synthetic and show feasibility, not prediction.
- **AI contribution:**
  - A forecasting model estimates the unplanned admissions and discharges and the uncertainty band.
  - A language model writes the what-if summary and the explanations in the selected language.
  - AI must not decide who covers a shift, change the roster, send a message, relax a rule, invent a number, or present the forecast as validated.
- **Human oversight and limitations:**
  - The ward manager reviews the forecast and the options and decides. The nursing director would own the rules and the fairness criteria, and the bed manager and theatre coordinator would judge the bed forecast.
  - If no replacement passes the hard rules, the demo says so and leaves the roster unchanged. Hard rules are never relaxed to produce an option.
  - The rules illustrate the Labour Act (ArG) and its ordinances and are not a compliance check. Rules from collective labour agreements (GAV), the cantons or a hospital's own policy are out of scope unless configured.
  - The load score is a simple, documented heuristic. It is not a recommendation on how hospitals should measure fairness.
  - The data is aggregated and synthetic. It contains no patient or real staff data.
  - Out of scope: free scenario editing, scenarios such as added operations, integration with a real rostering or hospital information system, payroll, sending real messages, assigning beds, discharging patients, moving operations, compensation for short-notice work, and several competing gaps.
- **Demo acceptance criteria:**
  - Case A shows the expected census with the 80% band, the capacity line and the nurses needed for at least the next 48 hours, with the what-if next to the baseline and a "too uncertain" label for a day with a wide band.
  - Case B shows three options that pass all hard rules, each with rest, week hours, load before and after, and an explanation. Every excluded person shows the blocking rule and the value.
  - Case C shows "No feasible option under the configured rules" with the blocking rules, and the roster stays unchanged.
  - Case D shows "Not enough history" and no forecast.
  - The request is only simulated and marked "not sent" after the ward manager picks an option.
  - Changing a value in the rules file (for example the maximum weekly hours to 45) changes the result without a code change.
  - AI findings link to their source, and missing information is marked rather than invented.
  - Every demo screen shows the active perspective, that the data is synthetic, and that AI output needs review (the ward manager).
  - AI output follows the selected language (German, French, Italian, or English).

## Synthetic data to prepare

Fixtures go in `data/synthetic/uc-005/`. Generate the history with a fixed seed from a simple weekday pattern so the demo is repeatable, and document how.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: Forecast and what-if | Shows the forecast with a band, the what-if and the staffing demand. | About 84 days of ADT history for CH3 ending Monday 2027-02-01, the OP programme and planned discharges for 2027-02-02 to 02-05, the two named discharges for the what-if, a roster with 4 / 4 / 2 for Tuesday and Wednesday. |
| B: Sick call with options | Shows eligibility, ranking and explanations. | 11 staff, the one-week roster with the values in the case B table, a sick call for Tuesday night. |
| C: No feasible option | Shows the hand-over to a person. | A separate roster for Friday 2027-02-05 in which all 9 candidates fail a rule as listed. |
| D: Ward without history | Shows that a forecast needs history. | Ward CH5 with 9 days of history and its own roster. |
| Shared | Settings and wording. | `rules.yaml`, shift definitions and short sample explanations in German, French, Italian and English. |

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 5 (PDF section 3)
- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 1 (bed and theatre capacity planning)

### Process and rules

- Federal Chancellery (Fedlex): [Labour Act, ArG (SR 822.11)](https://www.fedlex.admin.ch/eli/cc/1966/57_57_57/de). Art. 9 weekly maximum, Art. 15a daily rest of 11 hours, Art. 17 consent to night work. The page renders by JavaScript, so I read the consolidated text of 2023-09-01, the latest available to me. Check for later amendments.
- Fedlex: [Ordinance 1 to the Labour Act, ArGV 1 (SR 822.111)](https://www.fedlex.admin.ch/eli/cc/2000/243/de). Art. 69 on involving staff in roster planning and informing them early, as a rule two weeks ahead, and Art. 73 on keeping working-time records for at least 5 years. Version of 2024-09-01.
- Fedlex: [Ordinance 2 to the Labour Act, ArGV 2 (SR 822.112)](https://www.fedlex.admin.ch/eli/cc/2000/244/de). Art. 15 lists the special rules that apply to hospitals and clinics, including shorter daily rest under conditions (Art. 5 and 9). Version of 2026-12-01.
- State Secretariat for Economic Affairs (SECO): [Guidance on ArGV 2, article by article](https://www.seco.admin.ch/de/wegleitung-argv-2). Lists the guidance PDFs for the special rules, including Art. 15 for hospitals and clinics.
- Federal Office of Public Health (FOPH): [New federal act on working conditions in nursing](https://www.bag.admin.ch/de/neues-bundesgesetz-ueber-die-arbeitsbedingungen-in-der-pflege). Draft law (BGAP) covering the 45-hour maximum, roster notice and compensation for short-notice assignments. A draft, not current law.
- Swiss Parliament: [Press release of the Council of States committee, 2026-11-10](https://www.parlament.ch/press-releases/Pages/mm-sgk-s-2026-11-10.aspx?lang=1047). The committee proposes 45 hours, the National Council kept 50, and a call-in with less than two weeks' notice would earn 25 to 50% compensation. Shows that the bill is still moving.
- Spital Emmental: [Das Erstellen des OP-Programms ist wie Tetris spielen](https://blog.spital-emmental.ch/beitrag/4319). How a Swiss hospital builds and corrects its OP programme with bed management.
- Spital Emmental: [Damit alles aufgeht – Koordination im Spitalbetrieb](https://blog.spital-emmental.ch/beitrag/4859). How bed management works from expected discharges and why the plan is never final.
- Spitäler Frutigen Meiringen Interlaken: [Damit niemand im Spital ohne Bett dasteht](https://www.spitalfmi.ch/de/aktuell/detail/article/damit-niemand-im-spital-ohne-bett-dasteht.html). A bed-management day with 7 beds free and 18 needed.

### Challenge and evidence

- Federal Office of Public Health: [Implementing the nursing initiative](https://www.bag.admin.ch/de/umsetzung-pflegeinitiative-artikel-117b-bv). States that the shortage of skilled nursing staff is getting worse.
- International Journal of Nursing Studies: [Gehri et al. 2023, work-schedule management in psychiatric hospitals](https://doi.org/10.1016/j.ijnurstu.2023.104583). A survey of 994 nurses in Swiss psychiatric hospitals. Emotional exhaustion was linked to supervisor support and overtime, and intention to leave to perceived control, supervisor support and overtime. Short-notice shifts were measured (9% took over such a shift at least three times a month) but the abstract does not list them as a significant factor. Psychiatry, cross-sectional, not a surgical ward.
- BMC Nursing: [Gerlach et al. 2025, nurses' views on AI in shift scheduling](https://pmc.ncbi.nlm.nih.gov/articles/PMC12406402/). Focus groups with 21 participants at Bern University of Applied Sciences. Current scheduling often lacks fairness and transparency, AI could help through predefined criteria, and human oversight is needed. Participants had not used AI scheduling, and the study is qualitative.
- Polypoint: [Personaleinsatzplanung](https://www.polypoint.ch/de-ch/loesung/personaleinsatzplanung) and [Automatisierte Planung](https://www.polypoint.ch/de-de/loesung/automatisierte-planung). A Swiss vendor describes real-time rule checks, qualification-based assignment, release levels, and automatic proposals with a fairness logic that the ward manager releases. Vendor claims, and the second page is the German edition. They show the market already covers rostering.
- BMJ Open: [Eyles et al. 2022, forecasting hospital admissions and occupancy](https://pmc.ncbi.nlm.nih.gov/articles/PMC9021768/). A time-series model (ARIMA) on the daily admissions and occupancy of one English hospital trust, with weekday, holiday and weather effects, over a 6-week horizon. Admission forecasts were accurate, while the occupancy and subgroup forecasts were less so. International.
- Swiss Medical Weekly: [Zhao et al. 2020, icumonitoring.ch](https://doi.org/10.4414/smw.2020.20277). Hospital-level ICU occupancy projections during COVID-19 in Switzerland. A Swiss example, not a routine ward forecast.
- PLOS Digital Health: [Stone et al. 2022, length-of-stay prediction review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9931263/). International. The research is often ad hoc and models are often limited to the hospital that built them, so this demo treats forecasts as planning support.
- Google OR-Tools: [Employee scheduling](https://developers.google.com/optimization/scheduling/employee_scheduling). A nurse-scheduling example with constraints. A technique reference only, as the demo does not need a solver for one gap.

## Critique

- Synthetic data makes every prediction meaningless as such. Don't show accuracy metrics, and say on screen that the aim is feasibility (Machbarkeit). A pilot would backtest the forecast on the hospital's own history and compare it with a naive "same weekday last week" baseline.
- Swiss rostering vendors already offer rule checks, fairness logic and automatic proposals (Polypoint). Position the demo as the link from the bed forecast to the roster and as an explanation layer, not as a rostering system, or ward managers will ask why they need it.
- The AI part is thin. The rules do the eligibility and the ranking, and the forecast and the wording are the only AI. Be honest about it and lead with the what-if, the easiest part to understand on synthetic data.
- Fairness is contested. The load score and its weights are a demo choice, and Gerlach et al. show that staff want transparency and human oversight. Show the formula on screen so a ward manager can question each option.
- Rules vary by hospital, canton and collective agreement, and BGAP is only a bill. The workshop source's "11 h rest mandatory" simplifies the hospital rules in ArGV 2, so the demo keeps rules as visible settings and never claims compliance.
- The hard part in practice is data access. The ADT history, the OP programme and the roster sit in different systems with different owners. The demo should show which tables a hospital would need so that customers can judge their readiness.
- The load score is personal data about employees under the Swiss Federal Act on Data Protection (nDSG, revFADP). A real use needs a legal basis, and the data protection officer and staff representatives should be consulted (assumption to validate).
- A band is easy to misread. An audience may take the expected value as a promise or ignore the band. Keep the "too uncertain" label and the capacity line visible.
- Do not overlap with the claims and coding use cases (UC-001 to UC-004). Overlap with UC-006 and UC-009 is only at the edges of hospital operations. The demo covers forecasting, a what-if and replanning, so keep the flow short, or it becomes three demos in one.

## Open questions

- Which systems and interfaces hold the ADT events, the OP programme and the roster, and who owns each?
- Is rostering done centrally or ward by ward, and who releases a changed roster?
- What forecast horizon do planners need: 72 hours, 7 days or more?
- Which fairness measures would nursing leaders and staff accept, and who may see them?
- Is a short-notice change an order or a request in practice, and how is the compensation handled?
- Which rest rule applies in the target hospital: the Labour Act's 11 hours, the hospital profile in ArGV 2, or a collective agreement?
- What will the final BGAP text say, and which hospitals already apply a collective agreement that deviates?
- Who sets the expected discharge date, and how reliable is it?
- Do planners need a forecast by bed type, such as single rooms, isolation beds, intermediate care or intensive care?
- How would employee data such as the load score be handled under data protection law, and who would approve it?
- Which rules are missing from the demo, such as consecutive working days, free Sundays, breaks, on-call duty and part-time limits?
