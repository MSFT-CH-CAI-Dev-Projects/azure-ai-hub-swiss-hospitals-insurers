# UC-009: Staff dictation into structured tasks

**Status:** Draft

**Perspectives:** Hospital

**Priority:** 7/10. Hospital physicians report long documentation times (FMH 2025: 114 minutes a day for acute-care physicians), and re-entering spoken follow-up steps is a plausible part of that. No source measures task dictation itself, and dictation products already exist.

## At a glance

On a Swiss hospital ward, nurses and physicians often say out loud what has to happen next, for example "call the patient's daughter tomorrow morning about the discharge date", and then type it into the hospital's patient-record software or note it on paper, which means double entry and can lose details such as the time window (an assumption to validate with ward teams). The demo takes a short recorded dictation, turns the speech into text, and proposes structured follow-up tasks: what to do, for which patient, by when, and by which role, with each field pointing to the words it came from. Where the dictation is unclear or a number could have been misheard, the demo asks the person or highlights it instead of guessing. Nothing is created until the dictating person confirms each task, and the tasks land in a mock task list, not in any real system. The AI never orders, books, calls, or sends anything.

| | |
| --- | --- |
| **Input** | A synthetic audio dictation of 15 to 45 seconds by a fictional nurse or physician, in German with Swiss terms (and one in Swiss German), plus a fictional list of the ward's patients. |
| **AI step** | Speech recognition turns the audio into a transcript with word timings. A language model proposes tasks with a type, patient, due date, responsible role, free text, and the transcript passage behind each field. It asks a question where a field is unclear or missing. |
| **Output** | A review screen with the transcript, the draft tasks, highlighted numbers and medication names, and open questions. After confirmation, entries in a mock task list. |
| **Person decides** | The dictating nurse or physician answers the questions, checks highlighted numbers against the audio, and confirms each task one by one. The AI never creates, assigns, orders, or sends anything, and never fills in a missing due date, person, or dose. |
| **What we build** | A Hospital-view demo that plays fictional dictations (a complete one, an ambiguous one in Swiss German, one with a misheard number, and two with nothing to create), shows the transcript, the draft tasks with their source spans, and the questions, and writes a task to a mock task list only after the person confirms it. |

### Auf einen Blick (Deutsch)

Auf einer Spitalstation sagen Pflegefachpersonen, Ärztinnen und Ärzte oft laut, was als Nächstes zu tun ist, zum Beispiel «die Tochter der Patientin morgen Vormittag wegen des Austrittsdatums anrufen», und tippen es dann ins Klinikinformationssystem (KIS) des Spitals oder notieren es auf Papier, was doppelten Aufwand bedeutet und dazu führen kann, dass Angaben wie das Zeitfenster verloren gehen (Annahme, mit Stationsteams zu validieren). Die Demo nimmt ein kurzes aufgezeichnetes Diktat, wandelt die Sprache in Text um und schlägt strukturierte Folgeaufgaben vor: was zu tun ist, für welche Patientin oder welchen Patienten, bis wann und durch welche Rolle, wobei jedes Feld auf die Worte verweist, aus denen es stammt. Wo das Diktat unklar ist oder eine Zahl falsch verstanden worden sein könnte, fragt die Demo nach oder hebt die Stelle hervor, statt zu raten. Erst wenn die diktierende Person jede Aufgabe bestätigt hat, landet sie in einer simulierten Aufgabenliste und nicht in einem echten System. Die KI ordnet nichts an, bucht nichts, ruft niemanden an und versendet nichts.

| | |
| --- | --- |
| **Eingabe** | Ein synthetisches Audiodiktat von 15 bis 45 Sekunden einer fiktiven Pflegefachperson, Ärztin oder eines fiktiven Arztes, auf Deutsch mit Schweizer Begriffen (eines auf Schweizerdeutsch), dazu eine fiktive Liste der Patientinnen und Patienten der Station. |
| **KI-Schritt** | Die Spracherkennung wandelt das Audio in ein Transkript mit Wortzeiten um. Ein Sprachmodell schlägt Aufgaben vor, mit Typ, Patient, Fälligkeit, verantwortlicher Rolle, Freitext und der Transkriptstelle hinter jedem Feld. Wo ein Feld unklar ist oder fehlt, stellt es eine Frage. |
| **Ergebnis** | Eine Prüfansicht mit Transkript, Aufgabenentwürfen, hervorgehobenen Zahlen und Medikamentennamen sowie offenen Fragen. Nach der Bestätigung entstehen Einträge in einer simulierten Aufgabenliste. |
| **Entscheidung durch Menschen** | Die diktierende Pflegefachperson, Ärztin oder der diktierende Arzt beantwortet die Fragen, prüft hervorgehobene Zahlen anhand des Audios und bestätigt jede Aufgabe einzeln. Die KI erstellt, weist zu, ordnet an oder versendet nie etwas und ergänzt nie ein fehlendes Fälligkeitsdatum, eine fehlende Person oder eine fehlende Dosis. |
| **Was wir bauen** | Eine Demo in der Spitalansicht, die fiktive Diktate abspielt (ein vollständiges, ein mehrdeutiges auf Schweizerdeutsch, eines mit einer falsch verstandenen Zahl und zwei ohne Aufgabe), das Transkript, die Aufgabenentwürfe mit ihren Quellstellen und die Rückfragen zeigt und eine Aufgabe erst nach der Bestätigung durch die Person in eine simulierte Aufgabenliste schreibt. |

## Key terms

The terms below are the ones this spec uses, core terms first. For the broader glossary, see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md).

| Term | Meaning |
| --- | --- |
| Dictation (Diktat) | A spoken note that a staff member records. Traditionally someone else types it up. Today, speech recognition often does that. |
| Task | In this spec, a follow-up step with a type, patient reference, due date, responsible role, and free text. The model is derived for the demo, not taken from a Swiss standard. |
| Source span | The character range in the transcript that a task field comes from, plus the matching audio time. |
| Responsible role | The group that should do the task, such as ward nursing or the medical secretariat. The demo uses roles, not named persons. |
| Mock task list | The demo's own list of confirmed tasks. It is not connected to any hospital system. |
| Clinical information system (Klinikinformationssystem, KIS) | The hospital's main software for patient records, orders, appointments, tasks, and reports. Several Swiss vendors sell one, for example KISIM by CISTEC. The demo connects to none. |
| Clinical order (ärztliche Anordnung) | A physician's instruction to examine or treat, for example a blood test, an X-ray, or a medication. Out of scope for the demo. |
| Callback (Rückruf) | Task type: someone calls a relative or another party back, for example about the discharge date. |
| Book appointment (Termin buchen) | Task type: someone books an appointment, for example a check-up. |
| Referral (Zuweisung), write referral (Zuweisung schreiben) | A request that another physician or institution take over an examination or treatment. "Write referral" is a task type. |
| Inform someone (Information weitergeben) | Task type: someone passes information on, for example to the family doctor. |
| Register with the social service (Anmeldung Sozialdienst) | Task type: someone registers a patient with the hospital's social service, for example for home care after discharge. |
| Nurse (Pflegefachperson) | A professional nurse. In the demo, one of the people who dictate. |
| Physician (Ärztin, Arzt) | A doctor. In the demo, one of the people who dictate and the one who confirms clinical content. |
| Ward (Station) | A hospital unit where inpatients stay, run by a nursing team and physicians. The demo's fictional ward is Station B2. |
| Medical secretariat (medizinisches Sekretariat, Schreibdienst) | Staff who type dictated letters and reports, book appointments, and send documents. The name and the split of duties vary by hospital (assumption to validate). |
| Sign-off (Visierung) | A physician's check and approval of a dictated report before it is dispatched. |
| Discharge (Austritt, Austrittsdatum), discharge report (Austrittsbericht) | The patient leaving the hospital (and the discharge date), and the report on the stay that goes to the patient's family doctor and others. |
| Case number (Fallnummer) | The number that identifies a treatment case in the hospital's systems. The format varies. The demo uses fictional numbers such as DEMO-0007. |
| Family doctor (Hausärztin, Hausarzt) | The patient's general practitioner outside the hospital. Receives the discharge report. |
| Spitex | Home-care organisations that nurse and support patients at home, for example after a discharge. |
| Social service (Sozialdienst) | A hospital service that arranges follow-up care such as rehabilitation, a nursing home, or home care. Ward staff register patients with it before discharge. |
| Outpatient clinic (Sprechstunde) | A scheduled consultation hour at the hospital for patients who are not staying on a ward. In Case A, a check-up is booked there. |
| Check-up appointment (Kontrolltermin) | A follow-up visit to check how a patient is doing. In Case A, the dictation asks to book one in six weeks. |
| Blood count (Blutbild) | A common blood test. In Case D2, a dictation asks for one to be ordered, which the demo hands over as a clinical order. |
| Unremarkable (unauffällig) | A phrase for "no abnormal findings". In Case D1, the dictation only reports that things are unremarkable, so it holds no follow-up step. |
| Standard German, Swiss German | Standard German (Hochdeutsch) is the written language. Swiss German (Schweizerdeutsch) is a group of spoken dialects without a standard spelling. Swiss German speech datasets are annotated with Standard German text. That clinical documentation is also in Standard German is an assumption to validate. |
| Swiss German example words (Donnschtig, Fritig, Morge, aalüüte, Uustrittsdatum) | The dialect forms of Donnerstag (Thursday), Freitag (Friday), Morgen (morning), anrufen (to call), and Austrittsdatum (discharge date) in Case B. A Swiss German speaker must check the dialect sentence. |
| Tomorrow morning (morgen Vormittag, morgen früh) | Relative time words that the rule turns into a date. The demo reads Vormittag as 08:00 to 12:00, an assumption to validate. |
| Still today (heute noch) | Means today, in the example for the social service registration. The rule resolves it to the recording date. |
| By the end of the week (bis Ende Woche), next week (nächste Woche) | Relative dates that mean different things to different people. The demo reads Ende Woche as Friday, an assumption to validate. |
| Easily confused numbers (fünfzehn 15 and fünfzig 50, sechzehn 16 and sechzig 60) | German number words that differ by one syllable, which makes them easy to mishear. This is the demo's own reasoning, not a measured error rate. |
| Locale de-CH | Azure Speech's language code for German as spoken in Switzerland. fr-CH and it-CH exist for French and Italian. |
| Word error rate (WER) | The share of words that a speech recogniser gets wrong compared with a reference transcript. Lower is better. |
| Phrase list | A list of words and phrases that you give the recogniser so that it favours them, such as ward vocabulary. |
| Structured output | A language model setting that forces the answer to follow a given JSON schema. |
| Data Protection Act (Datenschutzgesetz, DSG) | The federal data protection law. It applies directly to AI processing, and health data is sensitive data under it. |
| Data protection impact assessment (Datenschutz-Folgenabschätzung, DSFA) | A risk assessment that the Data Protection Act requires before high-risk processing. |
| Professional secrecy (Berufsgeheimnis) | The legal duty of physicians, nurses, and their assistants not to disclose patient secrets. It also covers IT providers that serve them. |
| Cantonal health law (kantonales Gesundheitsrecht) | The law of each canton. It sets documentation duties and retention periods for patient data. |
| Medical device (Medizinprodukt) | Software or a product whose intended purpose is medical for an individual. Swissmedic's information sheet sets out when software counts as one. |
| Swissmedic (Schweizerisches Heilmittelinstitut) | The Swiss agency for therapeutic products. It published the information sheet on medical device software that this spec cites. |
| Federal Data Protection and Information Commissioner (Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter, EDÖB, FDPIC) | The federal data protection supervisor. Its guidance pages are cited here on AI, patient data, and recording. |
| Swiss Medical Association (Verbindung der Schweizer Ärztinnen und Ärzte, FMH) | The professional body of Swiss physicians. Its 2025 physician survey with gfs.bern gives the documentation-time figure. |
| gfs.bern | A Swiss political and social research institute in Bern. It carried out the 2025 survey with the FMH. |
| GZO Spital Wetzikon | A regional hospital in the Zürcher Oberland. Its patient page on discharge is the example source in Process and rules. |
| HL7 FHIR (Health Level Seven, Fast Healthcare Interoperability Resources) | An international standard for exchanging health data. Its Task resource inspired the demo's task fields. The demo doesn't implement it. |
| STT4SG-350 | A public speech corpus for all Swiss German dialect regions, with Standard German text. A candidate test set. |
| Placeholder surnames (Muster, Beispiel) | German placeholder surnames: Muster means "sample" and Beispiel means "example". They mark fictional people such as Anna Muster and Sandra Beispiel. |

## Actors and data

### Actors

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Nurse or physician (Pflegefachperson, Ärztin, Arzt) | Hospital | Decides that a follow-up step is needed, says it or notes it, and is accountable for what ends up as a task. | Hospital view: plays or records the dictation, answers questions, and confirms each task. |
| Medical secretariat | Hospital | Types dictated letters and reports, books appointments, and sends documents. Whether they also receive tasks varies (assumption to validate). | Shown only as a responsible role on a task. |
| Ward team and other colleagues | Hospital | Carry out tasks, such as calling a relative or registering a patient with the social service. | Shown only as a responsible role. They don't act in the demo. |
| Social service | Hospital | Arranges follow-up care after discharge. At one hospital, the registration is made by the physician or the responsible nurse. | Shown only as a task type. |
| Clinical information system (KIS) | Hospital IT | Holds records, orders, appointments, dictations, and tasks. | Not connected. The mock task list stands in for it. |
| Family doctor, Spitex, relatives | Outside the hospital | Receive calls, letters, and information. | Not shown. The patient's daughter appears only as the subject of a callback task. |
| Patient | Patient | Subject of the tasks. | Appears only as fictional data. |
| Hospital IT and data protection | Hospital | Would decide whether audio and transcripts may be processed by a cloud service (assumption to validate). | Not shown. See the open questions. |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Dictation audio | Audio file, for example WAV, of 15 to 45 seconds. | Staff member, to speech recognition | The spoken words, in Standard German with Swiss terms or in Swiss German. |
| Transcript | Text with word timings and a confidence value per phrase | Speech recognition, to the language model and the review screen | The recognised words. For Swiss German, Standard German text is expected. |
| Ward list | JSON, 4 fictional patients | Configuration, to the patient matching rule | Fictional name, case number, ward, and bed. |
| Task template | JSON configuration | Demo team, to the language model and the rules | Task types, required fields, default roles, time-of-day windows, and the list of medication names to highlight. |
| Draft task | JSON, one per task | Language model, to the review screen | Type, patient reference, due date, responsible role, counterpart, free text. Each field has a value, a status (ok, unclear, or missing), its origin, and a source span. |
| Confirmation record | JSON | Review screen, to the log | Who confirmed which task, when, what the person changed, and which highlighted numbers were checked. |
| Mock task list entry | Row in the demo's list | Review screen, to the audience | The confirmed task and a link back to its source span. |
| Real task or order in a KIS | Not modelled | Not in the demo | Real KIS products have workflows for orders, dictations, report sign-off, registrations, and appointment reminders (a vendor page). The demo copies none of them. |

```mermaid
erDiagram
    DICTATION ||--|| TRANSCRIPT : "is recognised as"
    TRANSCRIPT ||--o{ DRAFT_TASK : "yields"
    TASK_TEMPLATE ||--o{ DRAFT_TASK : "shapes"
    DRAFT_TASK ||--|{ TASK_FIELD : "has"
    TASK_FIELD }o--o| SOURCE_SPAN : "points to"
    SOURCE_SPAN }o--|| TRANSCRIPT : "lies inside"
    DRAFT_TASK ||--o{ QUESTION : "may raise"
    DRAFT_TASK ||--o| CONFIRMATION : "needs one"
    CONFIRMATION ||--|| MOCK_TASK : "creates"
```

`DRAFT_TASK`, `TASK_FIELD`, `SOURCE_SPAN`, `QUESTION`, `CONFIRMATION`, and `MOCK_TASK` exist only in the demo. The task fields are inspired by the elements of the HL7 FHIR Task resource (status, intent, priority, code, description, the patient it is for, requester, owner, and a restriction with a period), but the demo model is simpler and is not a Swiss profile of that standard.

## Workflow and value

- **Audience and setting:** Nurses, physicians, and medical secretariat staff on a hospital ward in German-speaking Switzerland. The demo starts after a patient conversation, a ward round, or a phone call, when the staff member has a follow-up step in mind and wants it recorded.
- **Current workflow and problem:** Source-backed: In a 2025 survey of 1,532 physicians, acute-care hospital physicians averaged 114 minutes a day on patient-record documentation. That figure covers documentation as a whole, not task dictation. A Swiss vendor of speech recognition for hospitals says that physicians lose no more time typing or waiting for transcribed dictations, and a Swiss KIS vendor lists dictation, report sign-off and dispatch, registrations, and appointment reminders as separate workflows. These are vendor statements. Assumption to validate with ward teams: staff often say or note a follow-up step and later re-enter it as a task, an appointment, or a message, and details such as the time window or the responsible role get lost on the way. We have no source for how often that happens.
- **Expected benefit:** Show that a short dictation can become tasks that are complete, point to their source words, and ask where they are unclear, with a person confirming each one. We would tell whether this helps by a user test with ward staff: how many fields they correct, how many questions they find useful, and how long confirming takes compared with typing the same tasks. The demo claims no measured time, cost, or accuracy gain.

## Process flow

### Today, without AI

```mermaid
sequenceDiagram
    participant N as Nurse or physician
    participant S as Medical secretariat
    participant K as Clinical information system
    participant C as Colleague or role
    participant E as Family doctor, Spitex, relative
    N->>N: 1 Decides on a follow-up step
    N->>S: 2 Dictates it, or notes it on paper
    Note over N,S: Friction F1 and F2
    S->>K: 3 Types the dictation into a letter or note
    N->>K: 4 Corrects the text and signs it off
    Note over N,K: Friction F5
    N->>K: 5 Re-enters the step as a task, appointment, or request
    Note over N,K: Friction F3 and F4
    K-->>C: 6 Task appears, or a colleague is told directly
    C->>E: 7 Calls, books, writes the referral, or informs
```

1. During a ward round or after a conversation, the staff member decides that a follow-up step is needed, for example a callback, an appointment, a referral, a registration with the social service, or telling a colleague or the family doctor.
2. The staff member says it into a dictation device or app, notes it on paper, or types it into the KIS directly. Which route is most common is an assumption to validate.
3. If it was dictated, the text is produced by the medical secretariat typing it, or by speech recognition at the workstation. Swiss providers sell speech recognition for hospitals, including workflows where the secretariat corrects the recognised text.
4. The dictating person corrects the text and signs it off (Visierung) before a report is dispatched.
5. The follow-up step often sits in free text. The staff member or secretariat re-enters it as a task, appointment, or request. Orders for laboratory or radiology are separate workflows in KIS products. Assumption to validate: some steps travel only by paper note or phone call.
6. The task appears in a colleague's list, or the colleague is told by phone or in person.
7. The colleague acts: calls the relative, books the appointment, writes the referral, or informs the family doctor or Spitex.

**Friction points.** Each one is either backed by a source or marked as an assumption.

- **F1, documentation burden.** Acute-care hospital physicians average 114 minutes a day on patient-record documentation (FMH and gfs.bern 2025). Source-backed, for documentation in general.
- **F2, typing and waiting for transcribed dictations.** A Swiss speech-recognition vendor says that physicians lose no more time typing or waiting for transcribed dictations, and claims up to 50% time saving against typing. Source-backed as a vendor claim only.
- **F3, double entry.** Spoken or noted steps are re-entered as tasks. Assumption to validate.
- **F4, lost details.** The due time, the responsible role, or the counterpart is missing or vague by the time a colleague reads the task. Assumption to validate.
- **F5, recognition errors in dictated text.** A US study found errors in 96.3% of notes right after speech recognition and in 42.4% of notes even after the physician signed them. Source-backed, for English dictation and an older engine. We have no Swiss or German figure.

### With the demo

The demo replaces steps 2 to 5 for one kind of content, administrative follow-up steps. Everything after the task exists stays outside the demo.

```mermaid
flowchart TB
    subgraph HOSP["Hospital view"]
        D1["1 Staff member picks a synthetic dictation - Person"]
        D2["2 Speech recognition gives a transcript with word times - AI"]
        D3["3 Highlight numbers, units, and medication names - Rule"]
        D4["4 Propose tasks and fields with source spans - AI"]
        D5["5 Resolve dates, match patient, check required fields, block clinical orders - Rule"]
        D6["6 Ask a question for each unclear or missing field - AI"]
        D7["7 Person answers, corrects, and checks highlighted numbers on the audio - Person"]
        D8["8 Person confirms each task one by one - Person"]
        D9["9 Confirmed tasks appear in the mock task list - Rule"]
        D10["No task or clinical order: message, nothing created - Rule"]
        D11["Colleagues act on the tasks - Person, outside the demo"]
    end
    D1 --> D2 --> D3 --> D4 --> D5
    D5 -->|"field unclear or missing"| D6 --> D7
    D5 -->|"all fields ok"| D7
    D5 -->|"nothing to do or order"| D10
    D7 --> D8 --> D9 --> D11
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class D2,D4,D6 ai
    class D3,D5,D9,D10 rule
    class D1,D7,D8,D11 person
```

Blue steps are AI, grey steps are fixed rules, green steps are people.

## Inputs, processing, and outputs

### Input

Each synthetic case is one audio file of 15 to 45 seconds (Case D has two), the recording time (so that "tomorrow" can be resolved), and the ward list. The ward list has four fictional patients, so that the patient named in the dictation can be matched to a case number. The spoken language is Standard German with Swiss terms, except for Case B, which is in Swiss German.

Transcript of Case A. The dictation was recorded on Tuesday 2027-01-12 at 16:40 on the fictional Station B2 by the fictional nurse Sandra Beispiel:

```text
Diktat Station B2, Frau Anna Muster, Fallnummer DEMO-0007.
Der Austritt ist für Freitag geplant.
Bitte morgen Vormittag die Tochter anrufen und das Austrittsdatum bestätigen.
Die Anmeldung beim Sozialdienst für die Spitex-Einsätze muss heute noch erfolgen.
Und bitte bis Ende Woche den Kontrolltermin in der Sprechstunde in sechs Wochen buchen.
```

The second line is context and contains no task. The other three lines each become one draft task.

**The task template** is configuration, derived for the demo. It is not a list of what Swiss hospitals use. It is an assumption to validate with ward teams.

| Task type | Typical dictation | Default role if none is dictated | Required fields |
| --- | --- | --- | --- |
| Callback (Rückruf) | "Call the daughter tomorrow morning" | Ward nursing | Patient, due, counterpart, text |
| Book appointment (Termin buchen) | "Book the check-up in six weeks" | Medical secretariat | Patient, due, text |
| Write referral (Zuweisung schreiben) | "Referral to the rehabilitation clinic" | Treating physician | Patient, due, counterpart, text |
| Inform someone (Information weitergeben) | "Inform the family doctor" | Treating physician | Patient, due, counterpart, text |
| Register with the social service (Anmeldung Sozialdienst) | "Register with the social service for Spitex" | Ward nursing | Patient, due, text |

A task is only a to-do item for a person. Writing the referral, booking the appointment, or making the call is never done by the demo. A due date is never defaulted: if the dictation names none, the field is missing. A role can come from the template default, and the screen then shows "template" as the origin instead of "dictation".

### Speech recognition for German and Swiss German

What we can verify, and where the evidence stops:

| Question | What the sources show | Limits |
| --- | --- | --- |
| Does Azure Speech support German as spoken in Switzerland? | The language support page lists the locale de-CH for real-time, fast, and batch transcription, and also fr-CH and it-CH. Custom speech for de-CH accepts labelled audio, plain text, pronunciation, and phrase list data. fr-CH and it-CH offer fewer options. | A locale list is not an accuracy figure. Page read on 2026-12-21. |
| Is there a Swiss German dialect locale? | Not on the language support page. A 2021 Microsoft announcement says the de-CH locale recognises Swiss dialects as well as Standard German, outputs Standard German text, and can be customised. | A vendor announcement from 2021 with no accuracy figures. We could not re-verify it for 2026. |
| What do independent tests show? | A 2024 study tested Whisper large-v3 on about 30 minutes of mock clinical interviews in Swiss German with 3 interviewees. The word error rate was 0.33 on continuous audio and 0.37 on clips. In 4 of 16 transcriptions, the output contained a sentence that nobody said. | A different model, not Azure Speech. A very small sample of mock interviews, not dictations. |
| Is there Swiss test data? | STT4SG-350 has 343 hours from 316 speakers across all dialect regions, annotated with Standard German text, and its test set allows evaluation per dialect. | We haven't checked its licence or run Azure on it. Do both before claiming Swiss German support. |
| Is fast transcription available in Switzerland? | The Speech regions page marks real-time transcription, batch transcription, and custom speech training for Switzerland North. It does not mark fast transcription for Switzerland North or Switzerland West. | Check again before implementation. The demo would use real-time recognition on a file. |
| Can we add ward vocabulary? | A phrase list is supported for real-time and fast transcription, but not for batch. The weight ranges from 0 to 2. | It nudges the recogniser. It doesn't guarantee a word. |
| Can we play the audio at a word? | The Speech SDK can request word-level timestamps, and fast transcription returns word offsets and a confidence per phrase. | Confidence is a hint. A wrong word can score high. |

What this means for the demo. The pre-recorded, clean synthetic audio shows the workflow reliably. It can't show how Swiss German is recognised on a noisy ward, for different dialects, or at normal dictation speed. Don't describe the demo as supporting Swiss German. Describe it as using the Swiss German locale, with quality still to be measured. Before any claim, run the recogniser per dialect region on public Swiss data and on ward-style recordings, and report errors separately for numbers and medication names.

### Misheard terms and numbers

A recogniser can turn a word into a different, plausible word. The risk is highest for numbers and medication names, because a task or a note with a wrong dose can mislead.

- **Evidence on errors.** A US study of 217 dictated notes (older engine, English, 2016 data) found 7.4 errors per 100 words directly after speech recognition and errors in 96.3% of those notes. 5.7% of the errors at that stage were clinically significant. After transcriptionist review the error rate fell to 0.4%, but 42.4% of the notes the physicians signed still contained an error. An emergency department study of 100 dictated notes found errors in 71%, and at least one potentially critical error in 15%. A 2025 review of 29 studies reports word error rates from 0.087 in controlled dictation to over 50% in conversation, and persistent errors with specialised terminology and accented speech. All of this is English or international. We have no Swiss figure.
- **Why numbers need care in German.** Pairs such as fünfzehn and fünfzig, or sechzehn and sechzig, differ by one syllable. This is the demo's own reasoning, not a measured error rate.
- **Fine-tuning helps, but only with data.** A Taiwanese study fine-tuned Whisper on nursing speech and cut the mixed error rate from 44.79% to 6.67%. Azure's custom speech could play the same role for ward vocabulary. It needs recordings and reference text.
- **Recognisers can invent text.** The Swiss German study above found sentences that were never spoken.

What the demo does about it:

1. Numbers, units such as mg and ml, and medication names from a configured list are highlighted in the transcript, whatever the recogniser's confidence. Each has a play button that jumps to its audio.
2. A task whose source span contains a highlighted token can't be confirmed until the person has played the clip and ticked it as checked or corrected the word.
3. A dose or a medication name is never copied into a task's free text. The task says that a medication change occurred, and the details stay in the medication record.
4. A dictation that is a medication instruction or another clinical order produces no task, only a hand-over message (Case D).
5. The demo doesn't judge whether a dose is plausible. That is the physician's job.

### Processing

1. **Person:** Selects the language (German, French, Italian, or English) and opens a dictation. The Hospital view is active. A real recording isn't part of the demo.
2. **AI:** Speech recognition with the de-CH locale and a phrase list of ward vocabulary returns a transcript with word times and a confidence per phrase.
3. **Rule:** Marks numbers, units, and medication names as highlighted tokens.
4. **AI:** A language model reads the transcript and the ward list and returns draft tasks in the template's JSON schema. For each field, it gives the value, the source span, and a status: ok, unclear (two readings), or missing (not said). It uses only the transcript. A sentence with no follow-up step yields no task. A medication instruction or clinical order is returned as a hand-over item, not as a task.
5. **Rule:** Checks the output against the schema. A value without a span inside the transcript is turned into missing.
6. **Rule:** Resolves relative dates from the recording time ("morgen", "heute noch", "bis Ende Woche") and time-of-day words (Morgen and Vormittag are 08:00 to 12:00, an assumption to validate), matches the patient name to the ward list, fills the default role and marks its origin, and checks the required fields. A date with two readings stays unclear.
7. **AI:** Writes one short question in the selected language for each unclear or missing field. It offers the candidates and never answers the question.
8. **Person:** Reviews each draft, answers questions, corrects fields, and checks highlighted numbers against the audio.
9. **Person:** Confirms each task separately. A task with an unclear or missing field, or an unchecked highlighted token, can't be confirmed.
10. **Rule:** Writes each confirmed task to the mock task list with the person's name, the time, the changes made, and the source span. A banner states that nothing was ordered, booked, or sent.

Candidate Azure building blocks, to confirm against current documentation before implementation:

- Azure Speech real-time recognition from file with the de-CH locale, a phrase list, and word-level timestamps, in Switzerland North (taken from a deployment parameter, never hard-coded). Custom speech if the phrase list isn't enough.
- A language model in Microsoft Foundry with structured outputs (a JSON schema) for the draft tasks and the questions. Check which models are available in the chosen region.
- Azure Blob Storage for the synthetic audio, authenticated with managed identity and `DefaultAzureCredential`.
- For synthetic audio, Azure text-to-speech voices for de-CH are listed on the language support page. Whether they speak dialect or Standard German with a Swiss accent is not verified.

### Output

**Review screen.** The transcript on the left, the draft task on the right, and each field with its status. An illustrative wireframe for Case B, in English:

```text
+----------------------------------------------------------------------------------+
| HOSPITAL VIEW | Synthetic data and audio | AI output needs review | EN v         |
+----------------------------------------------------------------------------------+
| Case B  Dictation, Station B2, 2027-01-12 16:52                  [> Play audio]  |
+----------------------------------+-----------------------------------------------+
| Transcript (Standard German)     | Draft task 1 of 1, one open question          |
|                                  |                                               |
| Die Tochter muss man am          | Type         Callback                    [ok] |
| [Donnerstag oder Freitag am      | Patient      Anna Muster, DEMO-0007      [ok] |
| Morgen] anrufen wegen dem        | Due          ?                            [!] |
| Austrittsdatum.                  | Role         Ward nursing (template)     [ok] |
|                                  | Counterpart  Daughter of the patient     [ok] |
| Highlighted numbers: none        | Text         Call about the discharge date    |
+----------------------------------+-----------------------------------------------+
| Question: Thursday 2027-01-14 or Friday 2027-01-15, in the morning?              |
| [Thursday] [Friday] [Other time...]          Source: transcript, chars 83-116    |
+----------------------------------------------------------------------------------+
| [ ] I checked this task        [Confirm task] disabled until Due is set          |
+----------------------------------------------------------------------------------+
```

**Structured draft.** Each task has this shape. Spans are character ranges in the transcript above. The example is the first task of Case A, in English:

```json
{
  "draftId": "A-1",
  "language": "en",
  "taskType": { "value": "callback", "status": "ok", "origin": "dictation", "span": [132, 139] },
  "patientRef": { "value": "DEMO-0007", "display": "Anna Muster", "status": "ok", "origin": "dictation", "span": [19, 57] },
  "dueDate": {
    "value": { "date": "2027-01-13", "from": "08:00", "to": "12:00" },
    "status": "ok",
    "origin": "dictation",
    "span": [103, 119],
    "resolvedBy": "rule: recording date 2027-01-12 plus 1 day, Vormittag as 08:00 to 12:00"
  },
  "responsibleRole": { "value": "ward_nursing", "status": "ok", "origin": "template", "span": null },
  "counterpart": { "value": "daughter of the patient", "status": "ok", "origin": "dictation", "span": [124, 131] },
  "freeText": { "value": "Call the daughter and confirm the discharge date", "status": "ok", "origin": "dictation", "span": [97, 173] },
  "confirmation": null
}
```

In Case B, the same field shows an open question instead of a guess:

```json
"dueDate": {
  "value": null,
  "status": "unclear",
  "span": [83, 116],
  "candidates": [
    { "date": "2027-01-14", "from": "08:00", "to": "12:00" },
    { "date": "2027-01-15", "from": "08:00", "to": "12:00" }
  ],
  "question": "Thursday 2027-01-14 or Friday 2027-01-15, in the morning?"
}
```

**Mock task list.** After confirmation, the three tasks of Case A look like this, under a banner "Mock task list. Not connected to any hospital system. Nothing was ordered, booked, or sent.":

| # | Type | Patient | Due | Role | Text | Confirmed by | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M-1 | Callback | Anna Muster, DEMO-0007 | 2027-01-13, 08:00 to 12:00 | Ward nursing | Call the daughter and confirm the discharge date | S. Beispiel (fictional) | A-1, chars 97-173 |
| M-2 | Register with the social service | Anna Muster, DEMO-0007 | 2027-01-12 | Treating physician (changed by the person) | Register for Spitex visits after discharge | S. Beispiel (fictional) | A-2, chars 175-255 |
| M-3 | Book appointment | Anna Muster, DEMO-0007 | 2027-01-15 | Medical secretariat | Book the check-up in the clinic in about six weeks | S. Beispiel (fictional) | A-3, chars 257-343 |

## Worked example

**Case A, complete.** The fictional nurse Sandra Beispiel dictates the five lines above. The speech recogniser returns the transcript. The ward list matches "Anna Muster" to DEMO-0007. The AI proposes three tasks. A rule turns "morgen Vormittag" into 2027-01-13, 08:00 to 12:00, "heute noch" into 2027-01-12, and "bis Ende Woche" into Friday 2027-01-15. None of the three sentences names a role, so the template defaults apply and the screen shows "template" as their origin. For the registration with the social service, Sandra changes the role to treating physician, because on her fictional ward the physician registers patients. The change is logged. She confirms the tasks one by one, and three entries appear in the mock task list. The second line, "Der Austritt ist für Freitag geplant", is context and produces no task. The demo stops here. In a real hospital, colleagues would now act on the tasks.

**Case B, ambiguous, in Swiss German.** The fictional nurse says, in dialect: "D Tochter muess me am Donnschtig oder Fritig am Morge aalüüte, wäg em Uustrittsdatum." The expected transcript is in Standard German: "Die Tochter muss man am Donnerstag oder Freitag am Morgen anrufen wegen dem Austrittsdatum." This is the expected result, to verify with real test recordings, and a Swiss German speaker must check the dialect sentence. The AI finds a callback and the daughter, but the due date has two readings. It doesn't pick one. The screen shows the due date as unclear with the question "Thursday 2027-01-14 or Friday 2027-01-15, in the morning?". The Confirm button stays disabled. Sandra chooses Friday, the field becomes ok with the origin "person", and she confirms. The log records that the date came from the person, not from the dictation.

**Case C, a number that may be misheard.** The fictional ward physician Dr. Lea Beispiel dictates: "Bitte die Hausärztin informieren, dass Demoprolol von fünfzig auf hundert Milligramm erhöht wurde." Demoprolol is a fictional medicine. The fixture's transcript deliberately contains one injected error: "fünfzehn" instead of "fünfzig". Whether a real recogniser makes this error depends on the audio and must be tested. The demo highlights "Demoprolol", "fünfzehn", and "hundert Milligramm" and proposes one task: inform the family doctor about a medication change, with the details left to the medication record. The task can't be confirmed until Lea plays each highlighted clip. She hears "fünfzig", corrects the word in the transcript, ticks the checks, and confirms. The demo never tells her whether 50 to 100 mg is sensible.

**Case D, the AI creates nothing.** Two short dictations.

- **D1, no follow-up step.** "Bei Frau Muster ist heute alles unauffällig. Mobilisation und Appetit wie gestern." The AI finds no task. The screen says "No follow-up step found in this dictation. Nothing was created." The AI doesn't invent a task from an observation.
- **D2, a clinical order.** "Bitte morgen früh ein Blutbild anordnen." The AI recognises a clinical order. The screen says "This sounds like a clinical order. The demo does not draft or place orders. Please place it in your clinical system." No task exists, and the span is shown so the person sees what was understood.

## Demo scope

- **Scenario:** Fully fictional dictations and patients, played from audio files.
  1. Choose a language and the Hospital perspective. Play Case A, show the transcript and the three draft tasks with their source spans, change one field, and confirm the tasks one by one. Show the mock task list and its banner.
  2. Play Case B. Show the unclear due date and the question. Show that Confirm stays disabled until the person answers.
  3. Play Case C. Show the highlighted numbers, play the clip behind "fünfzehn", correct it, and confirm.
  4. Play Case D1 and D2. Show that nothing is created and why.
  5. Switch the language and show that the task text and the questions follow it, while the transcript stays in the dictated language.
- **AI contribution:** Recognise speech, propose draft tasks with a source span per field, mark unclear and missing fields, and write plain questions. It must not create, assign, order, book, call, or send anything. It must not fill a missing due date, role, counterpart, or dose by guessing. It must not copy a dose into a task. It must not draft clinical orders, medication changes, or diagnoses. Prompts and outputs follow the hospital perspective and the selected language.
- **Human oversight and limitations:** The dictating nurse or physician answers questions, checks highlighted numbers, and confirms each task. Clinical content stays with physicians. Synthetic voices and scripted dictations show the workflow, not recognition quality on a real ward. The demo uses roles, not named persons. Out of scope: live recording on the ward, ambient recording of patient conversations, integration with a real KIS or any messaging, real names or phone numbers, clinical orders, medication, and diagnoses, and the retention of audio and transcripts.
- **Demo acceptance criteria:**
  - Each task field shows the transcript passage it came from. A value without such a passage is marked missing, not invented.
  - Every demo screen shows the active perspective (Hospital), that the data and audio are synthetic, and that AI output needs review.
  - Task text and questions follow the selected language (German, French, Italian, or English), whatever the dictation language.
  - In Case A, three draft tasks appear, and each needs its own confirmation. The mock task list shows three entries, each with a link to its source span and the confirming person.
  - In Case B, the due date is marked unclear with a question and two candidates. Confirm is disabled until the person answers, and the log shows the answer as person-supplied.
  - In Case C, numbers and medication names are highlighted and playable. Confirmation is blocked until they are checked, and no dose appears in a task's free text.
  - In Case D, no task is created. D1 shows a "no follow-up step" message, and D2 shows a "clinical order, not handled" message.
  - The mock task list always shows its banner. The demo has no connection to any hospital system, phone, email, or messaging service.

## Synthetic data to prepare

Fixtures go in `data/synthetic/uc-009/`, with a README and the script that generated the audio. All names, numbers, medicines, and voices are fictional and must be recognisable as such.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: complete | The normal path with three tasks. | A 35 to 45 second dictation in Standard German with Swiss terms (Station, Austritt, Sozialdienst, Spitex, Sprechstunde), the expected transcript, the ward list, and the expected drafts. |
| B: ambiguous | The AI asks instead of guessing. | A short Swiss German dictation with "Donnschtig oder Fritig am Morge", the expected Standard German transcript, and a note that a Swiss German speaker checked it. |
| C: misheard number | The highlight and the audio check. | A dictation with the fictional medicine Demoprolol, a transcript with "fünfzehn" injected for "fünfzig", and word timings for the clip. |
| D: nothing to create | No task and a hand-over. | D1, an observation with no follow-up step. D2, a dictation that asks for a blood count to be ordered. |
| Shared | Configuration and tests. | The task template, the phrase list, the medication name list, the ward list with 4 patients, the expected output per case for automated tests, and the mock list's starting state. |

Audio options: a Standard German or Swiss-accent neural text-to-speech voice, or a team member who reads the fictional script after agreeing to it. A voice is personal data, so confirm that the second option fits the hub's synthetic data rule. Dialect audio for Case B needs a Swiss German speaker, because we haven't verified that a synthetic voice speaks dialect.

## Implementation links

- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 2 (voice agents and workflow automation). The idea is also listed in the [workshop table](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/workshop.md).

### Process and rules

- FDPIC: [AI and data protection](https://www.edoeb.admin.ch/en/ai-and-data-protection). The Swiss Data Protection Act applies directly to AI processing, and high-risk processing needs a data protection impact assessment.
- FDPIC: [Patient data disclosure](https://www.edoeb.admin.ch/en/patient-data-disclosure). Professional secrecy also covers assistants such as IT providers, only the data a recipient needs may be disclosed, and cloud use needs care, especially with providers abroad.
- FDPIC: [Einsicht, Aufbewahrung und Löschung von Patientendaten](https://www.edoeb.admin.ch/de/einsicht-aufbewahrung-und-loeschung-von-patientendaten). Documentation duties and retention come from cantonal health law, which matters for how long audio and transcripts may be kept.
- FDPIC: [Recording conversations](https://www.edoeb.admin.ch/en/recording-conversations). Recording a non-telephone conversation without the consent of all participants is an offence. This is one reason why ambient recording is out of scope. It says nothing specific about a staff member dictating their own words.
- Swissmedic: [Medical Device Software, information sheet (valid from 10 April 2024)](https://www.swissmedic.ch/dam/jcr:ab0d9a51-294e-4711-bb6c-32bd3437754b/bw630-30-007d-mb-medizinprodukte-software_en.3505f9e1961c3652e327cfc5a1a783c8.pdf). Software is a medical device if its manufacturer's intended purpose is medical for an individual and it does more than store, archive, or search. It lists hospital resource planning and doctors' visit management as non-devices. Assumption to validate: administrative task drafting is not a device, but suggesting clinical orders could change that.
- CISTEC: [KISIM functions](https://www.cistec.com/funktionen/). A vendor page that shows which workflows one Swiss KIS offers: orders, dictations with correction and sign-off, registrations, and appointment reminders. It is marketing, and it doesn't show how wards use them.
- GZO Spital Wetzikon: [Spitalaustritt](https://www.gzo.ch/aufenthalt-und-besuch/spitalaustritt). One hospital's patient page. The treating physician is responsible for the discharge, and the social service arranges follow-up care after a registration by the physician or the responsible nurse. Don't generalise to other hospitals.

### Technical references

- Microsoft Learn: [Language and voice support for Azure Speech](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=stt). The source for the de-CH, fr-CH, and it-CH locales and the custom speech options. Read on 2026-12-21.
- Microsoft Learn: [Speech service regions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions). Shows that Switzerland North offers real-time transcription, batch transcription, and custom speech training, and that fast transcription isn't marked there.
- Microsoft Learn: [Improve recognition with a phrase list](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/improve-accuracy-phrase-list). Real-time and fast transcription support a phrase list, batch doesn't. The weight is 0 to 2.
- Microsoft Learn: [Fast transcription](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/fast-transcription-create). Shows the response with word offsets and a confidence value, and the supported audio formats.
- Microsoft Learn: [SpeechConfig.requestWordLevelTimestamps](https://learn.microsoft.com/en-us/javascript/api/microsoft-cognitiveservices-speech-sdk/speechconfig). Real-time recognition with the Speech SDK can include word-level timestamps.
- Microsoft Learn: [Structured outputs](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/structured-outputs). A model can be made to follow a JSON schema that you provide.
- Microsoft: [Announcement of Swiss German dialect speech-to-text (2021, archived Message Center post)](https://mc.merill.net/message/AZ-release-of-swiss-german-dialect-speech-to-text). The vendor's claim that the de-CH locale recognises Swiss dialects. It is a 2021 statement with no accuracy figures.
- HL7: [FHIR R4 Task](https://hl7.org/fhir/R4/task.html). The international standard resource that inspired the demo's task fields. It isn't a Swiss profile, and the demo doesn't implement it.

### Challenge and evidence

- FMH and gfs.bern: [Umfrage bei Ärztinnen und Ärzten (2025)](https://www.fmh.ch/files/pdf32/2025-11-12_mm_begleitforschung_gfs_fmh12.pdf). A survey of 1,532 physicians (1,202 in hospitals). Acute-care hospital physicians report about 114 minutes a day on patient-record documentation, residents 183. It is a media release and covers documentation overall, not task dictation.
- Dolev, Lutz, and Aepli: [Does Whisper understand Swiss German?](https://arxiv.org/abs/2404.19310v2). Accepted at VarDial 2024. Word error rates of 0.33 to 0.37 on mock clinical interviews, and invented sentences in 4 of 16 transcriptions. It tests Whisper, not Azure Speech, with 3 interviewees.
- Plüss et al.: [STT4SG-350, a Swiss German speech-to-text corpus (ACL 2023)](https://aclanthology.org/2023.acl-short.150/). 343 hours from 316 speakers, with Standard German text. A candidate test set, but not yet used or checked for licence.
- Zhou et al.: [Errors in dictated clinical documents (JAMA Network Open, 2018)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6203313/). 217 US notes. Errors after recognition, after transcriptionist review, and in signed notes. English, an older engine, and 2016 data.
- Goss et al.: [Speech recognition errors in the emergency department (2016)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7263796/). 71% of 100 notes contained errors, 15% a critical one. One US emergency department, 2012 data.
- Ng et al.: [AI speech recognition for clinical documentation, systematic review (BMC Medical Informatics and Decision Making, 2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12220090/). 29 studies with word error rates from 0.087 to over 50%. International, and the studies differ widely in setting and method.
- Su et al.: [Voice-based structured nursing documentation with speech recognition and language models (JMIR Nursing, 2026)](https://pmc.ncbi.nlm.nih.gov/articles/PMC13240795/). A Taiwanese hospital fine-tuned Whisper on nursing speech, and nurses verified the structured records before upload. The mixed error rate fell from 44.79% to 6.67%, and the hallucination rate was 2.51%. 91 of 120 nurses reported less workload, which is self-reported. One country and one system.
- Conway et al.: [Structured information extraction from synthetic nursing handover transcripts (JMIR Nursing, 2026)](https://pmc.ncbi.nlm.nih.gov/articles/PMC13638071/). Language models extracted content from 203 synthetic transcripts with a micro-F1 of 0.85 for content detection, and only 0.41 for broad uncertainty passages. Synthetic data, handovers instead of task dictation.
- Ma et al.: [Ambient AI scribes: utilization and impact on documentation time (JAMIA, 2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11756633/). A US pilot with 45 physicians found a small drop in time per note. It is a single-centre study of ambient scribes, not of task dictation.
- SoftTrend: [Spracherkennung im Spital](https://www.softtrend.ch/de/medizin/spital) and Voicepoint: [Dragon Medical One and Voicepoint Helium](https://voicepoint.ch/news/spracherkennung-als-entlastung-im-praxisalltag-dragon-medical-one-und-voicepoint-helium/). Swiss providers of speech recognition for medicine. SoftTrend claims up to 50% time saving against typing, and Voicepoint describes dictating straight into the clinic or practice information system. These are vendor claims.
- Doc Dialog: [Klinik](https://www.docdialog.ch/de/clinic). A Swiss vendor of AI documentation for hospitals, with discharge and transfer reports, and data kept in Switzerland. It shows that such products exist. It is vendor marketing.

## Critique

- **Overlap with other use cases.** [UC-006](uc-006-voice-triage-agent.md) handles inbound calls from patients or insured persons, and [UC-008](uc-008-case-file-policy-agent.md) handles questions over long case files. UC-009 starts from a staff member's own dictation and ends in confirmed tasks. Keep that visible, or a presenter will show the same speech-to-text step twice. The code can still share one speech component.
- **Existing products.** Swiss providers already sell dictation with speech recognition for hospitals, KIS vendors list dictation and sign-off workflows, and Swiss AI documentation products exist. The demo's angle is the confirmed, source-linked, structured task with questions where the dictation is unclear. We found no source showing that this is a gap in those products, so treat that as an assumption.
- **The Swiss German claim is thin.** Microsoft's own statement dates from 2021 and has no accuracy figures, and the only independent Swiss German clinical-interview test we found used Whisper and a tiny sample. Pre-recorded, clean synthetic audio hides this. Say so, and don't promise dialect support.
- **Numbers and doses.** All error evidence is English or international. The highlight-and-check design only helps if people actually listen. The risk that people tick the checks without listening, because they see them so often, is an assumption the demo can't show.
- **Credibility with ward staff.** Real KIS tasks are tied to orders, roles, and permissions. A mock list with five task types will look simple. Be ready for the question "does this write into our KIS?", and answer that it doesn't. The task model is derived for the demo, and the task types and default roles are assumptions to validate.
- **Orders are the interesting part.** Many dictated follow-up steps are clinical orders, such as an examination to be ordered, and the demo hands those over. Users may find the demo too narrow. Whether to add a reminder-only task type is an open question.
- **Relative dates and times.** "Ende Woche", "Vormittag", or "nächste Woche" mean different things to different people. The rule's choices (Vormittag is 08:00 to 12:00, and Ende Woche is Friday) are assumptions to validate.
- **Data protection and regulation.** Audio and transcripts contain patient names and health data. Cloud transcription raises the professional secrecy and cloud questions in the FDPIC guidance, and ambient recording raises a criminal-law question. Whether task drafting counts as a medical device depends on the intended purpose, and the Swissmedic sheet needs a regulatory reading.
- **Insurer perspective.** Insurer case managers who dictate call notes would fit the same pattern. Add that perspective only if workshop participants ask for it.

## Open questions

- Which route do staff use today: typing in the KIS, a dictation app, secretariat typing, or paper notes? Which is the one that loses information?
- Which follow-up steps do wards really create, and who creates them? Are the five task types and their default roles right?
- Do staff dictate in Standard German or in dialect, and does that differ between nurses and physicians?
- Does the KIS have task lists, and are they organised by role or by named person?
- Is confirming each task one by one acceptable on a busy ward, or does it have to be quicker for simple tasks?
- Should the demo handle a clinical order as a reminder-only task for a physician, or hand it over as it does now? Who decides?
- How long may audio and transcripts be kept, and may a cloud service process them? Which hospital role decides?
- Is a team member's voice acceptable as synthetic audio under the hub's data rule?
