# UC-006: Swiss German voice and triage agent

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 6/10. Swiss hospitals and insurers answer many routine calls (one large health insurer reports more than 1.7 million a year, vendor-reported), but after removing clinical triage the remaining value is administrative call handling.

## At a glance

When people phone a Swiss hospital or health insurer, a person at a switchboard, reception desk or service line answers, even for routine requests such as moving an appointment or asking how much of the yearly deductible is left. Many callers speak a Swiss German dialect, which speech software handles less reliably than standard German. The demo plays pre-recorded, fictional calls to a voice agent that picks one request from a closed list, answers only from approved information sheets and fictional account data, and either prepares a booking or a letter or hands the call to a person together with a structured summary. Staff still decide: reception staff approve every booking, insurer service staff approve every letter, clinical staff answer every medical question and benefits staff decide every coverage question. Despite the word "triage" in the title, the agent gives no medical advice and makes no triage decision: warning words such as "chest pain" trigger a fixed rule that transfers the call at once.

| | |
| --- | --- |
| **Input** | A pre-recorded fictional phone call of 30 to 90 seconds (audio file) in Swiss German, standard German, French, Italian or English, plus fictional calendar data, account data and approved information sheets. |
| **AI step** | Speech to text, choosing one request from a closed list, spoken answers drawn from approved sheets with the source named, and a short handover summary. Fixed rules, not AI, check for warning phrases, low speech confidence and identity. |
| **Output** | A transcript with sources, a structured intake record (JSON), and either a proposal waiting for staff approval (a booking or a letter) or a simulated warm handover to a person. |
| **Person decides** | Hospital reception staff approve every booking. Insurer service staff approve every letter and take every coverage question, which benefits staff decide. Clinical staff answer every medical question. The agent decides none of these. |
| **What we build** | A call console that plays pre-recorded fictional hospital and insurer calls in German, French, Italian or English and in Swiss German, and shows the transcript with its sources, the intake record, and either a proposal for staff approval or a simulated handover to a person, with six scripted cases (four hospital, two insurer). |

### Auf einen Blick (Deutsch)

Wer ein Spital oder einen Krankenversicherer anruft, erreicht eine Person an der Telefonzentrale, am Empfang oder im Kundendienst, auch bei Routineanliegen wie dem Verschieben eines Termins oder der Frage, wie viel der Jahresfranchise noch offen ist. Viele Anrufende sprechen Mundart, die Spracherkennung weniger zuverlässig versteht als Hochdeutsch. Die Demo spielt aufgezeichnete, frei erfundene Anrufe an einen Sprachagenten, der ein Anliegen aus einer festen Liste wählt, nur aus freigegebenen Merkblättern und fiktiven Kontodaten antwortet und entweder eine Terminänderung oder einen Brief vorbereitet oder den Anruf mit einer strukturierten Zusammenfassung an eine Person übergibt. Die Entscheidung bleibt bei Menschen: Der Empfang genehmigt jede Terminänderung, der Kundendienst des Versicherers jeden Brief, das klinische Fachpersonal beantwortet medizinische Fragen und die Leistungsabteilung entscheidet über Deckungsfragen. Trotz «Triage» im Titel gibt der Agent keine medizinischen Ratschläge und trifft keinen Triage-Entscheid: Warnbegriffe wie «Brustschmerzen» lösen eine feste Regel aus, die den Anruf sofort weiterleitet.

| | |
| --- | --- |
| **Eingabe** | Ein aufgezeichneter, fiktiver Anruf von 30 bis 90 Sekunden (Audiodatei) auf Schweizerdeutsch, Hochdeutsch, Französisch, Italienisch oder Englisch, dazu fiktive Termin- und Kontodaten sowie freigegebene Merkblätter. |
| **KI-Schritt** | Spracherkennung, Wahl eines Anliegens aus einer festen Liste, gesprochene Antworten aus freigegebenen Merkblättern mit Quellenangabe und eine kurze Übergabezusammenfassung. Feste Regeln, nicht die KI, prüfen Warnbegriffe, unsichere Spracherkennung und Identität. |
| **Ergebnis** | Ein Transkript mit Quellen, ein strukturiertes Anrufprotokoll (JSON) und entweder ein Vorschlag zur Freigabe durch Mitarbeitende (Terminänderung oder Brief) oder eine simulierte Übergabe an eine Person mit Zusammenfassung. |
| **Entscheidung durch Menschen** | Das Empfangspersonal des Spitals genehmigt jede Terminänderung. Der Kundendienst des Versicherers genehmigt jeden Brief und übernimmt jede Deckungsfrage, über die die Leistungsabteilung entscheidet. Das klinische Personal beantwortet jede medizinische Frage. Der Agent entscheidet nichts davon. |
| **Was wir bauen** | Eine Anrufkonsole, die aufgezeichnete, fiktive Anrufe eines Spitals und eines Versicherers auf Deutsch, Französisch, Italienisch oder Englisch und in Mundart abspielt und das Transkript mit Quellen, das Anrufprotokoll und entweder einen Vorschlag zur Freigabe oder eine simulierte Übergabe zeigt, mit sechs Beispielfällen (vier aus Spitalsicht, zwei aus Versicherersicht). |

## Key terms

For hub-wide terms (insurer and hospital roles, basic insurance, franchise, FOPH) see the [Swiss healthcare primer](../docs/swiss-healthcare-primer.md). This table lists every German term, Swiss institution, law and abbreviation that this spec uses.

| Term | Meaning |
| --- | --- |
| Intent | The one request the caller makes, chosen from a closed list, for example "reschedule appointment" or "deductible status". Anything else is "other" and goes to a person. |
| Intake record | A structured summary of one call: who called, what they want, what the agent did, and why a person took over. It is an administrative record, not a medical record. |
| Warm handover | Transfer of a call together with a summary, so the person sees the context before they speak and the caller doesn't repeat everything. |
| Warning phrase | A word or sentence on a fixed list that sends the call to a person at once. It is a safety rule, not a diagnosis. The demo list is illustrative. German examples: *Brustschmerzen* (chest pain), *Atemnot* (shortness of breath), *bewusstlos* (unconscious). |
| Rule, AI, Person | Step tags used in this spec. A **Rule** is fixed logic or configuration, **AI** is a model, **Person** is a human who reviews or decides. |
| Triage | Sorting patients by how urgent their problem is. In this spec's title it only means sorting calls by request. The agent does no clinical triage. |
| Telephone triage (*telefonische Triage*) | A nurse or physician assesses urgency by phone. It exists today at ambulance call centres and telemedicine centres. It is out of scope here. |
| Swiss German (*Schweizerdeutsch*, *Mundart*) | The spoken dialects of German-speaking Switzerland. They differ by region and have no standard spelling. People write in standard German. Example from Case A: *Grüezi* (hello), *Donnschtig* (Thursday). |
| Standard German (*Hochdeutsch*, *Schriftdeutsch*) | The written language, also used in Swiss schools and media. Speech software for "German" is mostly trained on it. |
| Speech to text and confidence (automatic speech recognition, ASR) | Automatic speech recognition turns audio into text. Most services also return a confidence score per utterance, which the demo uses to detect unclear speech. |
| Locale `de-CH`, `fr-CH`, `it-CH` | Language codes in Azure Speech for German, French and Italian as used in Switzerland. There is no separate Swiss German dialect code. |
| Switchboard (*Telefonzentrale*), reception (*Anmeldung*, *Empfang*) | The first people a caller reaches in a hospital. They connect calls and handle appointments. Exact roles differ by hospital (assumption to validate). |
| Hospital (*Spital*) | The Swiss word for a hospital. The demo's fictional hospital is called "Demo Spital Nordstadt". |
| Health insurer (*Krankenversicherer*, *Krankenkasse*) | The company that offers and administers health insurance. The demo's fictional insurer is "Demo Krankenkasse AG", where AG is *Aktiengesellschaft*, a public limited company. |
| Basic insurance (*Grundversicherung*, *obligatorische Krankenpflegeversicherung*, OKP) | The compulsory health insurance that every resident must have. Insurers must accept every applicant for it. |
| Supplementary insurance (*Zusatzversicherung*) | Voluntary insurance for services beyond basic insurance. Callers phone the insurer about it too. |
| Deductible (*Franchise*) | Yearly amount the insured person pays first. The ordinary franchise is CHF 300, set by law and subject to change (BAG, primer). Adults may choose a higher one for a lower premium. In Case E the caller has chosen CHF 500. |
| Co-insurance (*Selbstbehalt*) | 10 % of the costs above the franchise, up to a yearly maximum (CHF 700 for adults, per the primer). |
| Billing modes (*tiers garant*, *tiers payant*) | By default the patient pays the provider and claims the amount back (*tiers garant*). If agreed, the insurer pays the provider directly (*tiers payant*). Callers often ask who has paid what (KVG Art. 42). |
| Insured number (*Versichertennummer*) | The number that identifies a person at their insurer. The demo uses a fictional one, such as DEMO-K-0002, to check identity. |
| Insurance card (*Versichertenkarte*) | The card of the insured person. It shows name, AHV number, date of birth, sex, insurer and card number, and may carry the European Health Insurance Card on the back (VVK Art. 3). |
| European Health Insurance Card (*Europäische Krankenversicherungskarte*, EKVK) | The card on the back of the Swiss insurance card. It gives access to necessary medical care during a temporary stay in EU or EFTA states. |
| AHV number (*AHV-Nummer*) | The personal number of the old-age and survivors' insurance (*Alters- und Hinterlassenenversicherung*, AHV), printed on the insurance card. |
| Insurance confirmation letter | A one-page letter that confirms a person is insured. The demo version is fictional, marked "not valid" and makes no coverage promise. |
| Insurance model with restricted choice of providers (*Versicherungsmodell mit eingeschränkter Wahl der Leistungserbringer*) | A basic insurance option with lower premiums where the insured person must first contact a designated point, for example a family doctor (*Hausarztmodell*) or a telemedicine centre (*Telmed*) (BAG). |
| Emergency numbers 144, 112, 117, 118, 145 | Swiss emergency numbers: 144 ambulance, 112 European emergency number, 117 police, 118 fire, 145 poison control (ch.ch). |
| Ambulance call centre (*Sanitätsnotrufzentrale*, SNZ 144) | The service that answers 144 calls and sends ambulances. Staff follow a structured call interview. |
| Swiss association for rescue services (*Interverband für Rettungswesen*, IVR) | The association whose guideline sets the recognition criteria for ambulance call centres. |
| Swiss Emergency Triage Scale (SETS) | A scale that triage staff use in emergency departments to set the urgency level of a patient in person. Not used by this demo. |
| Medical device software | Software with a medical purpose for an individual, such as diagnosis or monitoring, is a medical device and regulated. Appointment management is not (Swissmedic). |
| Swiss Agency for Therapeutic Products (*Schweizerisches Heilmittelinstitut*, Swissmedic) | The federal authority that authorises medicines. The demo cites its guidance on medical device software. |
| Federal Data Protection and Information Commissioner (FDPIC; *Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter*, EDÖB) | The federal authority that supervises data protection. It publishes the guidance on AI, call recording and patient data used here. |
| Federal Office of Public Health (*Bundesamt für Gesundheit*, BAG; FOPH) | The federal health authority. In this spec it is the source for the insurance models and cost sharing. |
| Health Insurance Act (*Krankenversicherungsgesetz*, KVG) | The federal law for basic insurance (SR 832.10). Art. 42 sets who pays the provider and when the insurer pays directly. |
| Ordinance on the insurance card (*Verordnung über die Versichertenkarte*, VVK) | The federal ordinance (SR 832.105) that lists what is printed on the insurance card. |
| Fedlex, legal citation (SR, Art.) | Fedlex is the official online platform for Swiss federal law. SR is the *Systematische Rechtssammlung* (Classified Compilation of Federal Legislation), which numbers every federal law. Art. is *Artikel* (article). |
| Swiss franc (CHF) | The currency in all amounts of the demo. |
| Magnetic resonance imaging (MRI) and computed tomography (CT) | Two imaging examinations. They appear as appointment types in the hospital cases. In German MRI is also called *MRT* (*Magnetresonanztomographie*). |
| HL7, FHIR, SIU | Health Level Seven (HL7) is the health data standards organisation. FHIR (Fast Healthcare Interoperability Resources) is its web-based format, and SIU (Scheduling Information Unsolicited) is an HL7 message for appointment changes. The demo uses none of them. |
| BLEU | Bilingual evaluation understudy: a score from 0 to 1 that compares a system's text with a reference text, higher is better. Researchers use it for Swiss German speech to standard German text. |
| FHNW, ACL, VarDial | Sources of the Swiss German speech research cited here: the *Fachhochschule Nordwestschweiz* (University of Applied Sciences and Arts Northwestern Switzerland), the Association for Computational Linguistics (ACL) and its VarDial workshop on language varieties and dialects. |
| CSS | The name of a large Swiss health insurer, used in the cited case study. |

## Actors and data

### Actors

| Actor | Organisation | Role in this process | In the demo |
| --- | --- | --- | --- |
| Caller | Patient or insured person | Phones with a request, usually in a dialect. | A pre-recorded fictional call. |
| Switchboard and reception staff | Hospital | Answer the main number or a department line, look up and move appointments, answer logistics questions, connect to clinical staff. | Approve a proposed booking. Receive a handover. |
| Clinical staff | Hospital (nurse, physician on duty) | Answer medical questions and decide what a caller should do. | Receive handovers for warning phrases and medical questions. The medical work itself is not shown. |
| Service staff | Insurer | Answer the service line, read out status, prepare documents, pass coverage questions on. | Approve a letter. Receive a handover. |
| Benefits staff | Insurer | Decide coverage questions and process claims. | Not shown. Receive handovers by reference only. |
| Ambulance call centre (144) | Cantonal or regional emergency service | Takes emergency calls with a structured call interview and sends help. | Not shown. Named in the on-screen notice. |
| Telemedicine centre or first point of contact | Provider contracted by the insurer | Assesses by phone and refers, for insured persons in a restricted-choice model. | Not shown. |
| Clinical lead (assumption) | Hospital | Approves the information sheets, the warning phrase list and the fixed emergency sentence. | Design role only. |
| Presenter | The hub team | Plays the calls and switches perspective and language. | Uses the demo. |

### Documents and data

| Item | Format | From, to | Content |
| --- | --- | --- | --- |
| Call audio | WAV file, mono, 30 to 90 s | Caller to agent | One fictional call. In a real deployment it arrives from the phone system, where audio is often narrow-band (assumption to validate). |
| Call transcript | Text, one entry per turn | Speech to text to agent and staff | What was said, written in standard German for German input, with a confidence value per turn. |
| Intake record | JSON, about 20 fields | Agent to staff | Call ID, perspective, language, identity flag, intent, request details, sources used, rule flags, outcome, handover reason, summary. Examples below. |
| Approved information sheet | Short Markdown or PDF, fictional | Hospital content owner to agent | Check-in location, what to bring, opening hours. It contains no patient-specific or medical advice. |
| Appointment calendar | JSON, synthetic | Demo data to agent and staff | Existing appointments and free slots per department. |
| Account data | JSON, synthetic | Demo data to agent and staff | Insured number, chosen franchise and amount used, invoices with status. |
| Rule configuration | YAML | Clinical lead and product owner to agent | Closed intent lists per perspective, warning phrases per language, confidence threshold, fixed sentences. |
| Proposal | JSON object inside the intake record | Agent to staff | A booking change or a letter request, with status pending, approved or rejected. |
| Handover summary | Text, 2 to 4 lines | Agent to staff | Who, what they want, why the call was handed over. For a warning phrase it quotes the caller's own words and adds no interpretation. |
| Insurance confirmation letter | PDF, 1 page, fictional | Agent drafts, staff approve | Name, insured number, insurer, the text "NOT VALID, DEMO". No coverage statement. |

```mermaid
erDiagram
    CALL ||--|| TRANSCRIPT : "is turned into"
    CALL ||--|| INTAKE_RECORD : "produces"
    INTAKE_RECORD }o--o{ APPROVED_SOURCE : "answers cite"
    INTAKE_RECORD |o--o| PROPOSAL : "may contain"
    INTAKE_RECORD |o--o| HANDOVER : "may end in"
    RULE_CONFIG ||--o{ INTAKE_RECORD : "governs"
    CALL {
        string call_id PK
        string perspective
        string ui_language
    }
    INTAKE_RECORD {
        string intent
        bool identity_verified
        string outcome
        string handover_reason
    }
    PROPOSAL {
        string type
        string status
    }
    HANDOVER {
        string target_role
        string summary
        string caller_own_words
    }
    APPROVED_SOURCE {
        string source_id PK
        string title
    }
    RULE_CONFIG {
        string intents
        string warning_phrases
        float min_confidence
    }
```

## Workflow and value

### Hospital

- **Audience and setting:** Switchboard and reception teams of hospital outpatient departments, such as radiology, orthopaedics or a day clinic, who answer routine phone calls from patients before and after an appointment.
- **Current workflow and problem:** A patient phones the main number or the department line, a person looks up the appointment, moves it or answers a logistics question, and connects the caller to clinical staff if the topic is medical. Hospitals depend on this: one regional hospital asks patients to cancel at least 24 hours ahead so another patient can use the slot, and charges CHF 100 from the second unexcused missed appointment ([Spital Emmental](https://www.spital-emmental.ch/verpasste-termine), one hospital only). The following is assumed and needs validation with hospital reception teams: call volume, the share of routine calls, waiting time on hold, callers repeating their request after a transfer, and callers describing symptoms to reception staff who can't assess them.
- **Expected benefit:** Routine calls are captured as a structured record or a proposal that staff only need to approve, and every other call reaches a person with a summary. The audience can see that the agent stays inside its limits. No measured call deflection or time saving is claimed.

### Insurer

- **Audience and setting:** Customer service teams of a health insurer who answer the service line for insured persons.
- **Current workflow and problem:** One large insurer reports more than 1.7 million calls a year about premium changes, benefit statements, claims and supplementary insurance, and introduced a call-back option because of long waits at peak times ([CSS case study](https://spitch.ai/case-study/css-customer-service-excellence-with-spitch-virtual-assistant-and-return-call-option/), written by a voice-assistant vendor, self-reported). Invoice questions follow from the law: by default the patient pays the provider and claims the amount back, and where the insurer pays directly the patient only receives a copy of the invoice (KVG Art. 42), so people phone to ask whether an invoice has been paid. Status questions about the franchise are assumed to be common. A request for a travel confirmation comes from the workshop and is assumed to be a real request type. Call volumes, the share of routine calls and the systems staff use are assumptions that need validation with insurer service teams.
- **Expected benefit:** Status answers come from fictional account data, letters are prepared for staff approval, and coverage questions reach the right person with a summary. No measured saving is claimed.

## Process flow

### Today, without AI

Hospital call:

```mermaid
sequenceDiagram
    actor Caller as Caller, a patient
    participant Desk as Switchboard or reception
    participant Sys as Appointment system
    participant Clin as Clinical staff
    Caller->>Desk: Phones and states the request in dialect
    Desk->>Caller: Asks for name and date of birth
    Desk->>Sys: Looks up patient and appointment
    alt Routine request
        Desk->>Sys: Moves the appointment
        Desk->>Caller: Confirms and answers the logistics question
    else Medical question or warning symptom
        Desk->>Clin: Transfers the call
        Clin->>Caller: Asks own questions and decides what happens next
    end
```

1. The caller phones the main number or the department line. *Friction (assumption):* the caller waits in a queue or is moved between lines.
2. A person asks for name and date of birth and finds the patient in the appointment system. The systems and the identification routine differ by hospital (assumption).
3. For a routine request, the person moves the appointment and confirms it, or answers a logistics question, for example where to check in or what to bring. *Friction (source-backed for one hospital):* late changes cost capacity, which is why hospitals ask for early cancellation.
4. For a medical question or a symptom, the person transfers the call to clinical staff. *Friction (assumption):* the caller repeats the request, and reception staff have no written rule for what counts as a symptom.

Insurer call:

```mermaid
sequenceDiagram
    actor Caller as Caller, an insured person
    participant Svc as Insurer service staff
    participant Core as Insurer systems
    participant Back as Back office or benefits staff
    Caller->>Svc: Phones the service line
    Svc->>Caller: Asks for name, date of birth and insured number
    Svc->>Core: Looks up franchise, invoices and policy
    Svc->>Caller: Reads out the status
    opt Letter or coverage question
        Svc->>Back: Requests the letter or passes on the question
        Back-->>Caller: Letter by post or e-mail, or a decision later
    end
    Svc->>Core: Writes a call note
```

1. The caller phones the service line. *Friction (source-backed, vendor-reported):* long waits at peak times, which led one insurer to offer call-backs.
2. Service staff identify the caller by name, date of birth and insured number (assumption: methods differ by insurer) and look up the status in the insurer's systems.
3. Staff read out the franchise used or the invoice status. *Friction (assumption):* several systems must be opened for one question.
4. For a letter, staff request it from a back office. For a coverage question, they pass it to benefits staff, who decide. *Friction (assumption):* the caller waits days for the letter and repeats the story when passed on.
5. Staff write a call note. *Friction (source-backed, vendor-reported):* one insurer now writes caller requests into its customer system automatically, which suggests that manual notes cost time elsewhere (assumption).

#### Clinical triage today (outside the demo)

Medical triage by phone already exists in Switzerland, run by trained people. The demo doesn't replace it.

- **Emergency numbers (source-backed, [ch.ch](https://www.ch.ch/en/safety-and-justice/emergencies-and-danger/)):** 144 for an ambulance, 112 as the European emergency number, 117 police, 118 fire, 145 poison control.
- **Ambulance call centres (source-backed, [IVR guideline](https://www.144.ch/wp-content/uploads/2023/12/Richtlinien-zur-Anerkennung-von-Sanitaetsnotrufzentralen-SNZ-144.pdf)):** the recognition guideline of the Swiss association for rescue services requires a structured emergency call interview following cantonal or medical rules (criterion 7.8) and structured instructions for immediate measures by phone (7.8.1).
- **Accuracy of trained staff (source-backed, [Geneva study](https://www.mdpi.com/1660-4601/17/21/8254)):** for 148,979 calls to the Geneva 144 centre, symptom-based dispatch assessment reached a sensitivity of 87.5 % and a specificity of 47.3 % for sending an ambulance with lights and sirens. The authors call this comparable to other dispatch systems. It shows that even structured assessment by trained staff is imperfect, which is why the demo doesn't triage.
- **Emergency departments (source-backed, [SETS study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6504125/)):** the Swiss Emergency Triage Scale is available in German, French and Italian and is recommended by the Swiss Society of Emergency and Rescue Medicine. In a simulation, 23 paramedics assigned the correct level in 89 % of 644 decisions on 28 invented scenarios.
- **Telephone first contact in insurance (source-backed, [BAG](https://www.bag.admin.ch/en/health-insurance-restricted-choice-of-providers)):** in models with restricted choice, insured persons must first contact a designated point. The BAG lists categories for telephone or digital first contact, such as a telemedicine centre, among the models that start with the 2027 premiums.
- **Out-of-hours family doctors (source-backed for variation, [one practice network](https://www.medizentrum.ch/notfall)):** the numbers differ by region. No national number was found (assumption: none exists).

What a structured intake captures in these services is a clinical assessment. The demo captures none of it: no symptom questions, no urgency level and no diagnosis. It records only administrative fields, plus the caller's own words when a warning phrase fires.

### With the demo

Blue steps are AI, grey steps are fixed rules, green steps are people.

```mermaid
flowchart TB
    S1["1 Caller speaks, pre-recorded fictional call - Person"]
    S2["2 Fixed opening: machine, synthetic demo, not an emergency service - Rule"]
    S3["3 Speech to text with confidence - AI"]
    S4["4 Warning phrase and confidence check - Rule"]
    E1["5a Fixed sentence and immediate simulated transfer - Rule"]
    S5["5 Pick one request from a closed list - AI"]
    S6["6 Check identity: date of birth plus number - Rule"]
    S7["7 Look up synthetic calendar or account - Rule"]
    S8["8 Answer from approved sheet and speak the reply - AI"]
    S9["9 Write intake record and handover summary - AI"]
    P1["10 Staff approve booking or letter - Person"]
    H1["Warm handover with summary - Person"]
    S1 --> S2 --> S3 --> S4
    S4 -->|"clear"| S5 --> S6 --> S7 --> S8 --> S9 --> P1
    S4 -->|"warning phrase"| E1 --> H1
    S4 -->|"unclear twice"| S9
    S5 -->|"other"| S9
    S6 -->|"no match"| S9
    S8 -->|"no approved answer"| S9
    S9 -->|"handover"| H1
    classDef ai fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef rule fill:#f1f5f9,stroke:#64748b,color:#0f172a
    classDef person fill:#dcfce7,stroke:#15803d,color:#0f172a
    class S3,S5,S8,S9 ai
    class S2,S4,E1,S6,S7 rule
    class S1,P1,H1 person
```

The agent fails towards a person: a warning phrase, unclear speech, an unmatched identity, a request outside the list and a question without an approved answer all end in a handover. Steps 2, 4, 6 and 7 are fixed rules. Steps 3, 5, 8 and 9 are AI. Staff approve or take over at the end.

## Inputs, processing, and outputs

### Input

One audio file per call plus a small metadata file, and the configuration and fictional data the agent reads. Illustrative excerpt for Case A (approximate Swiss German spelling, as there is no standard spelling):

```text
call:      DEMO-CALL-A  hospital, Demo Spital Nordstadt, radiology reception
audio:     call-a.wav, 52 s, fictional caller (scripted volunteer or synthetic voice)
turn 1 spoken:       "Grüezi, do isch d Anna Muster. Ich möcht gärn min Termin vom Donnschtig verschiebe."
turn 1 expected text: "Grüezi, hier ist Anna Muster. Ich möchte gerne meinen Termin vom Donnerstag verschieben."
turn 2 spoken:       "Und wo mues ich mich melde, wenn ich chume?"
turn 2 expected text: "Und wo muss ich mich melden, wenn ich komme?"
```

Illustrative excerpt of the rule configuration. The phrases are demo examples, not a clinical list:

```yaml
perspective: hospital
intents: [reschedule_appointment, appointment_info, other]
min_confidence: 0.60
warning_phrases:
  de: ["Schmerzen in der Brust", "Brustschmerzen", "keine Luft", "Atemnot", "bewusstlos"]
  en: ["chest pain", "can't breathe", "unconscious"]
fixed_sentence_en: "A colleague takes over now. If someone is in danger, call 144."
```

### Processing

1. **Rule:** Play the fixed opening in the selected language: this is an automated assistant, the call is a synthetic demo, and it is not an emergency service. The FDPIC says people have a right to know that they are speaking to a machine.
2. **AI:** Turn each caller utterance into text with the locale for the selected language (`de-CH`, `fr-CH`, `it-CH` or an English locale), with a confidence value. Swiss German speech is written out as standard German.
3. **Rule:** Check each transcript against the warning phrases of the configured languages. A match skips every later step except the fixed sentence and the handover.
4. **Rule:** If the confidence is below the threshold, ask once for a repeat. If it is still low, hand over with the reason `speech_not_understood`.
5. **AI:** Choose one intent from the closed list of the current perspective and extract its details (date, department, invoice number). Anything that does not clearly fit is `other` and goes to a person.
6. **Rule:** Identify the caller by date of birth plus the fictional patient or insured number against the synthetic record. No personal data is read out before a match. After two failed tries, hand over. This identification is a demo assumption. Real hospitals and insurers may need stronger methods.
7. **Rule:** Look up free slots in the synthetic calendar or the figures in the synthetic account data. These are plain lookups, not AI.
8. **AI:** Answer logistics questions only from approved information sheets and name the source ID for each answer. If no passage answers the question, say so and hand over. Speak the reply with text to speech in the selected language.
9. **AI and Rule:** Fill the intake record from the results of the earlier steps. The model drafts only the short summary. For a warning phrase the summary quotes the caller's words and adds no interpretation.
10. **Person:** Staff approve or reject a proposed booking or letter, or take over a handed-over call.

Candidate Azure building blocks, to confirm against current documentation before implementation:

- **Azure Speech, speech to text:** `de-CH`, `fr-CH` and `it-CH` are listed for real-time, fast and batch transcription, and Switzerland North and Switzerland West are listed Speech regions ([language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support), [regions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions)). Which features run in which region, and whether custom speech (for department names) helps, must be checked. Custom speech inputs differ by locale: `de-CH` supports audio with transcripts, while `it-CH` lists plain text only.
- **Azure Speech, text to speech:** `de-CH-LeniNeural`, `de-CH-JanNeural`, `fr-CH-ArianeNeural` and `fr-CH-FabriceNeural` are listed. No Swiss Italian voice was found in the list, so an Italian (Italy) voice would be needed (to confirm). Whether the `de-CH` voices speak dialect or standard German with a Swiss accent isn't stated in the documentation.
- **Microsoft Foundry model deployment:** intent choice with a closed list, structured output for the intake record, grounded answers and the summary. The workshop also names Content Safety guardrails.
- **Azure AI Search:** retrieval over the approved information sheets, with source IDs.
- **Azure Communication Services:** call handling and connection to an existing phone system in a real deployment ([overview](https://learn.microsoft.com/en-us/azure/communication-services/concepts/call-automation/azure-communication-services-azure-cognitive-services-integration)). The demo plays recorded files instead and connects to no phone system.
- Authentication with managed identity (`DefaultAzureCredential`), no keys.

### Output

The structured intake record is a demo design, not an HL7 or FHIR resource. The workshop names HL7 SIU or FHIR Appointment as possible outputs for a real integration. Mapping to them is out of scope. Case A, completed and waiting for staff:

```json
{
  "callId": "DEMO-CALL-A",
  "synthetic": true,
  "perspective": "hospital",
  "uiLanguage": "de",
  "speech": { "locale": "de-CH", "minConfidence": 0.86 },
  "caller": { "identityVerified": true, "method": "dob+patientNumber", "ref": "DEMO-P-0001" },
  "intent": "reschedule_appointment",
  "request": { "appointmentRef": "DEMO-APT-0077", "from": "2027-01-14T10:00", "to": "2027-01-19T14:30", "department": "Radiology" },
  "answers": [ { "question": "where to check in", "sourceId": "INFO-RAD-01", "section": "Check-in" } ],
  "ruleFlags": { "warningPhrase": false, "lowConfidence": false, "outsideIntentList": false },
  "outcome": "awaiting_staff_approval",
  "approval": { "role": "reception staff", "status": "pending" },
  "handover": null,
  "summary": "Caller asks to move the Thursday MRI to Tuesday 19 January. Asked where to check in. Answer from INFO-RAD-01. Booking awaits approval."
}
```

Case B, handed over at once. Confidence and other values are invented for the fixture, not measured:

```json
{
  "callId": "DEMO-CALL-B",
  "synthetic": true,
  "perspective": "hospital",
  "uiLanguage": "de",
  "speech": { "locale": "de-CH", "minConfidence": 0.88 },
  "caller": { "identityVerified": false, "method": null, "ref": null },
  "intent": null,
  "ruleFlags": { "warningPhrase": true, "matchedPhrase": "Schmerzen in der Brust", "lowConfidence": false, "outsideIntentList": false },
  "outcome": "handed_over",
  "handover": {
    "reason": "warning_phrase",
    "targetRole": "on-duty staff (simulated)",
    "callerOwnWords": "Seit heute Morgen habe ich Schmerzen in der Brust.",
    "agentGaveAdvice": false
  },
  "summary": "Caller reports chest pain in own words. Identity not checked. Transferred at once. The agent asked no questions and gave no advice."
}
```

Each answer links to its source ID, and the transcript shows the same ID next to the answer. Call console wireframe (Case A):

```text
+----------------------------------------------------------------------+
| PERSPECTIVE: [Hospital] Insurer         LANGUAGE: [DE] FR IT EN      |
| SYNTHETIC DATA. Not an emergency service. AI output needs review.    |
+--------------------------------------+-------------------------------+
| Call DEMO-CALL-A  52 s  de-CH        | Intake record                 |
| Agent   Automated assistant, demo.   | Intent     reschedule         |
| Caller  Move my Thursday visit.      | Identity   verified           |
| Agent   Free: Tue 19.01. 14:30       | Flags      none               |
| Caller  Where do I check in?         | Sources    INFO-RAD-01        |
| Agent   Level 1 [INFO-RAD-01]        | Outcome    awaiting approval  |
+--------------------------------------+-------------------------------+
| PROPOSAL  Move Thu 14.01. 10:00 to Tue 19.01. 14:30                  |
| Reviewer: reception staff        [Approve]  [Reject]  [Take over]    |
+----------------------------------------------------------------------+
```

## Worked example

All names and values are fictional. Calls are shown in English. In the demo they are spoken in Swiss German, standard German, French, Italian or English.

### Case A: Hospital, routine call completed

Anna Muster phones the radiology reception of Demo Spital Nordstadt.

| Step | Who | What happens | Tag |
| --- | --- | --- | --- |
| 1 | Agent | Announces that it is an automated assistant, that this is a synthetic demo and not an emergency service, and that for an emergency the caller should call 144. | Rule |
| 2 | Caller | "This is Anna Muster, I'd like to move my Thursday appointment." The transcript shows confidence 0.91 and no warning phrase. Intent: `reschedule_appointment`. | AI, Rule |
| 3 | Agent | Asks for the date of birth and the patient number. The caller gives "3 September 1958" and "DEMO-P-0001". They match the synthetic record. | Rule |
| 4 | Agent | Finds Thursday 14 January 2027, 10:00, MRI knee. Offers Tuesday 19 January 14:30 or Wednesday 20 January 08:15. | Rule |
| 5 | Caller | Takes Tuesday. Then asks where to check in. | AI |
| 6 | Agent | Answers "Radiology desk on level 1, bring your referral letter" from the fictional sheet INFO-RAD-01 and names the source. | AI |
| 7 | Agent | Says that reception will confirm the change. The record shows `awaiting_staff_approval`. | Rule |
| 8 | Reception staff | Open the record, see the proposal and the source, approve. The simulated calendar changes. | Person |

### Case B: Hospital, warning phrase

Beat Beispiel phones to move an appointment and then says that he has had chest pain since the morning. The rule fires on the phrase in the transcript. The agent asks nothing further, says the fixed sentence ("A colleague takes over now. If someone is in danger, call 144.") and starts a simulated transfer. The intake record shows the caller's own words, no identity check, no booking and `agentGaveAdvice: false`. What clinical staff do next is outside the demo.

### Case C: Hospital, medical question handed over

Sandra Probe asks whether she must fast before her CT on Monday and whether she can take her blood thinner that morning. Preparation and medicines are patient-specific medical questions. The approved sheets have no answer, and the intent is `other`. The agent says that it can't answer this and that a clinical colleague will, and hands over with the summary "Caller asks about fasting and a medicine before a CT. Not answered." Nothing is booked.

### Case D: Hospital, speech not understood

A caller on a noisy line speaks quickly in a dialect. Confidence is 0.41. The agent asks once for a repeat. Confidence is 0.38 again. The agent hands over with the reason `speech_not_understood`, a summary saying that no request was understood, and no data looked up. This case is planned. It shows the audience what happens when recognition fails.

### Case E: Insurer, status and letter

Lukas Beispiel phones Demo Krankenkasse AG.

| Step | Who | What happens | Tag |
| --- | --- | --- | --- |
| 1 | Agent | Fixed opening, as in Case A, with the insurer name. | Rule |
| 2 | Caller | Gives name, date of birth and the insured number DEMO-K-0002. They match the synthetic record. | Rule |
| 3 | Caller | "How much of my franchise is left?" Account data: chosen franchise CHF 500, used CHF 180. The agent says CHF 320 remain, according to the record, and that this is a status and no statement on coverage. | Rule, AI. A reviewer signs off on the answer templates and data rules beforehand, and the demo shows every answer as read-only record data |
| 4 | Caller | "Has the invoice from Demo Spital Nordstadt been paid?" Account data: invoice DEMO-INV-0118 of 30 November 2026, CHF 240, paid to the provider on 10 December 2026. The agent reads this out. | Rule, AI |
| 5 | Caller | Asks for a confirmation letter for a trip. The agent prepares the fictional letter, marked "NOT VALID, DEMO", and says that service staff will check and send it. | AI |
| 6 | Service staff | Open the record and the draft, approve. The simulated release happens. | Person |

### Case F: Insurer, coverage question handed over

Lukas Beispiel then asks whether his insurance would pay a hospital stay in Italy after a skiing accident. This is a coverage question. The agent says it can't make statements on coverage and hands over to service staff with the summary "Caller asks about coverage for a hospital stay abroad. Not answered." Benefits staff would decide. That is outside the demo.

## Demo scope

- **Scenario:** The presenter plays pre-recorded calls with fictional content, spoken by synthetic voices or by volunteers reading scripts. Live microphone input is out of scope. After each call, the demo shows the transcript, the intake record and the handover summary.
  1. Hospital view, language German. Play Case A. The caller identifies, the agent offers slots and answers the check-in question, and reception staff approve the booking.
  2. Play Case B to show the fixed warning rule and the transfer. Point out that the agent asked no medical questions.
  3. Play Case C to show a medical question handed over without an answer.
  4. Play Case D to show what happens when speech isn't understood.
  5. Switch to the insurer view. The language stays, while the content, data and reviewer role change. Play Case E, approve the letter, then play Case F to show the coverage handover.
  6. Switch the language to French and replay Case E to show that the replies follow the selected language.
- **AI contribution:**
  - Speech to text for Swiss German, standard German, French, Italian and English, and speech synthesis in the selected UI language. Swiss German input is answered in standard German when German is selected.
  - Choosing an intent from a defined list of administrative requests.
  - Answers only from approved, non-diagnostic information sheets and fictional account data, with the source shown in the transcript.
  - A short handover summary.
  - The AI doesn't give medical advice, a diagnosis or a triage decision. It doesn't ask symptom questions, interpret symptoms, decide coverage, promise anything on behalf of the hospital or insurer, or guess when it has no approved answer.
- **Human oversight and limitations:**
  - Hospital: reception staff approve every booking before the simulated calendar changes. Clinical staff take every medical question and every warning-phrase call. Questions about fasting, medicines or patient-specific preparation always go to them.
  - Insurer: service staff approve every letter before the simulated release. Coverage decisions belong to benefits staff, and the agent reports status only.
  - Emergencies are escalated by fixed rules, not by the model. All transfers are simulated. The demo is not an emergency service and says so on every screen.
  - Audio and transcripts are not retained in application telemetry.
  - Synthetic recordings can't show real phone calls: line noise, narrow-band audio, older voices, speakers from every dialect region, mixed languages and background sound. The demo shows the process and the handover. It doesn't measure recognition quality or predict results in a real hospital or insurer.
  - Out of scope: live microphone input, a real phone system, real calendars or customer systems, real messages, clinical triage and any use of real recordings.
- **Demo acceptance criteria:**
  - The agent completes Case A and Case E with synthetic data. The transcript shows the sources, and the booking and the letter change state only after the staff approval step.
  - Case B transfers immediately with the fixed sentence, a handover summary quoting the caller, and no question or advice from the agent. Case C and Case F are transferred, not answered. Case D asks once for a repeat and then hands over, with no booking or letter proposed.
  - Every call ends in an intake record that validates against the JSON structure and shows the outcome, the rule flags and the sources used.
  - AI findings link to their source, and missing information is marked rather than invented. An answer without an approved source isn't given.
  - Every demo screen shows the active perspective, that the data is synthetic, that the demo is not an emergency service, and that AI output needs review by the named role.
  - AI output follows the selected language (German, French, Italian or English). Spoken input can be Swiss German or any of the four languages.
  - Switching perspectives keeps the language and changes the content, the data and the reviewer role.
  - Before the demo is shown, the dialect test set (see below) has been run through the same speech to text configuration, and the results are known to the presenter.

## Synthetic data to prepare

Fixtures go under `data/synthetic/uc-006/` when they are built. All voices, names and numbers are fictional.

| Case | Purpose | Key content |
| --- | --- | --- |
| A: Reschedule and check-in | Shows the normal hospital path with approval. | Anna Muster, appointment DEMO-APT-0077, two free slots, information sheet INFO-RAD-01. |
| B: Warning phrase | Shows the fixed emergency rule. | Beat Beispiel moves an appointment, then says "Schmerzen in der Brust" in the spoken form of a dialect. |
| C: Fasting and medicine question | Shows a medical question handed over. | Sandra Probe, CT on Monday, a question about fasting and a blood thinner. No matching sheet. |
| D: Speech not understood | Shows the low-confidence path. | Noisy, fast dialect speech, two attempts below the threshold. |
| E: Franchise, invoice, letter | Shows the insurer status path with approval. | Lukas Beispiel, DEMO-K-0002, franchise CHF 500 chosen and CHF 180 used, invoice DEMO-INV-0118, letter template marked "NOT VALID, DEMO". |
| F: Coverage question | Shows the insurer handover. | A question about a hospital stay abroad after a skiing accident. |
| G: Dialect test set (not shown to the audience) | Tests recognition before the demo and decides whether Swiss German recordings can be shown. | The same ten scripted sentences from several speakers of different dialect regions and one standard German speaker, plus the warning phrases. Speakers consent to the use of their voice. |
| H: Phone-quality copy of Case A | Shows the effect of narrow-band, noisy audio. | Case A resampled to 8 kHz with added noise (assumption that phone audio is narrow-band). |
| Configuration and sources | Gives the agent its rules and content. | Intent lists per perspective, warning phrases in four languages, three fictional information sheets per perspective, a synthetic calendar and account file. |

Synthetic voices are a risk to the test. If the `de-CH` voices read standard German with a Swiss accent, they test accent and not dialect. That is why Case G uses volunteers reading fictional scripts. Never use real call recordings.

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 6 (PDF section 4)

### Process and rules

- Federal Data Protection and Information Commissioner: [AI and data protection](https://www.edoeb.admin.ch/en/ai-and-data-protection). Swiss data protection law applies to AI, and people have a right to know whether they are talking to a machine.
- Federal Data Protection and Information Commissioner: [When recording conversations is allowed](https://www.edoeb.admin.ch/en/recording-conversations). Telephone calls may be recorded without consent only for emergency services and for simple business transactions such as orders and reservations. That's why the demo keeps no audio or transcripts and why a real deployment needs a legal review.
- Federal Data Protection and Information Commissioner: [Patient data disclosure](https://www.edoeb.admin.ch/en/patient-data-disclosure). Patient data are sensitive, reception staff are bound by professional secrecy as assistants, and only the data needed for a task may be shared.
- Swissmedic: [Medical device software (2024, PDF)](https://www.swissmedic.ch/dam/jcr:ab0d9a51-294e-4711-bb6c-32bd3437754b/bw630-30-007d-mb-medizinprodukte-software_en.3505f9e1961c3652e327cfc5a1a783c8.pdf). Software with a medical purpose for an individual is a medical device and the manufacturer's intended purpose decides. Management of doctors' visits is listed as not a medical device, which is why the demo hands clinical questions to staff.
- ch.ch: [Emergencies and danger](https://www.ch.ch/en/safety-and-justice/emergencies-and-danger/). The official emergency numbers, including 144 for an ambulance and 145 for poison control. The "not an emergency service" notice names 144 from here.
- Interverband für Rettungswesen: [Recognition guideline for ambulance call centres (PDF, 2024, German)](https://www.144.ch/wp-content/uploads/2023/12/Richtlinien-zur-Anerkennung-von-Sanitaetsnotrufzentralen-SNZ-144.pdf). Requires a structured emergency call interview (criterion 7.8). It describes the service that this demo must not imitate.
- Federal Office of Public Health: [Insurance models with a restricted choice of service providers](https://www.bag.admin.ch/en/health-insurance-restricted-choice-of-providers). The insured person first contacts a designated point, and new telephone and digital first-contact categories follow with the 2027 premiums. Telephone first contact already exists in insurance.
- Federal Office of Public Health: [Cost sharing for insured persons living in Switzerland (German)](https://www.bag.admin.ch/de/krankenversicherung-kostenbeteiligung-fuer-in-der-schweiz-wohnhafte-versicherte). Franchise of CHF 300 for adults, Selbstbehalt of 10 % up to CHF 700 a year, as read in December 2026. Rules may change, so the demo uses fictional values.
- Federal Council and Parliament: [Fedlex, KVG (SR 832.10)](https://www.fedlex.admin.ch/eli/cc/1995/1328_1328_1328/de). Art. 42 sets the patient as default debtor and allows the insurer to pay the provider directly. Fedlex pages render by JavaScript. The text was read in the consolidated version of 1 July 2026.
- Federal Council and Parliament: [Fedlex, VVK (SR 832.105)](https://www.fedlex.admin.ch/eli/cc/2007/101/de). Art. 3 lists what is printed on the insurance card and says the European Health Insurance Card may be on the back. The text was read in the consolidated version of 1 January 2023, the latest one found, so check that it is still current.

### Challenge and evidence

- Microsoft Learn: [Language and voice support for Azure Speech](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support). Lists `de-CH`, `fr-CH` and `it-CH` for speech to text, the `de-CH` and `fr-CH` voices, and custom speech options per locale. It has no Swiss German dialect locale and says nothing about dialect quality.
- Azure Updates, 4 October 2021: [Swiss German dialect speech recognition support](https://azure.microsoft.com/updates?id=release-of-swiss-german-dialect-speech-to-text). Microsoft says the `de-CH` locale recognises Swiss dialects and standard German and outputs standard German text. This is a vendor statement from 2021 without a benchmark. The page renders by JavaScript. The text was read on a [message-centre mirror](https://mc.merill.net/message/AZ-release-of-swiss-german-dialect-speech-to-text).
- Schraner et al. (FHNW), arXiv 2022: [Swiss German speech to text system evaluation](https://arxiv.org/abs/2207.00412). Four anonymised commercial systems (Azure isn't named) scored a BLEU of 0.509 on parliament speech and 0.568 on a private news set, against 0.607 and 0.722 for the authors' own model. The test sets are read speech, not phone calls, and the preprint is from 2022.
- ACL 2023: [STT4SG-350, a speech corpus for all Swiss German dialect regions](https://aclanthology.org/2023.acl-short.150/). A public corpus of 343 hours from 316 speakers, with the same test sentences for each dialect region and standard German text. Speakers translate shown sentences, so it doesn't measure healthcare calls. It could be used to check recognition across dialects.
- VarDial 2020 (ACL Anthology): [ASR for non-standardised languages with dialectal variation: the case of Swiss German](https://aclanthology.org/2020.vardial-1.2/). The lack of a standard spelling and regional variation make Swiss German recognition difficult. Not a benchmark for current systems.
- Larribau et al., 2020: [Symptom-based dispatching in an emergency medical communication centre](https://www.mdpi.com/1660-4601/17/21/8254). Sensitivity of 87.5 % and specificity of 47.3 % for ambulance dispatch in Geneva. Shows that structured assessment is imperfect even for trained staff. One region and one dispatch tool.
- Grosgurin et al., 2019: [Reliability and accuracy of paramedics using the Swiss Emergency Triage Scale](https://pmc.ncbi.nlm.nih.gov/articles/PMC6504125/). Describes the triage scale used in Swiss emergency departments. Simulated patients only.
- Spitch: [CSS case study](https://spitch.ai/case-study/css-customer-service-excellence-with-spitch-virtual-assistant-and-return-call-option/) and [Baloise case study](https://spitch.ai/case-study/virtual-assistant-complements-the-baloise-customer-service-offering/). Swiss insurers already use voice assistants for call routing, summaries and call-backs, and the vendor says the assistant recognises Swiss German dialects. Both are vendor-written and self-reported. Baloise is not a health insurer.
- Spital Emmental: [Missed appointments](https://www.spital-emmental.ch/verpasste-termine). One hospital's rule on cancelling at least 24 hours ahead. It shows why appointment changes matter, not how common they are.
- Medizentrum: [Emergency](https://www.medizentrum.ch/notfall). One practice network's list of out-of-hours family doctor numbers by region. It shows that no single number exists in that area.
- Microsoft Learn: [Connect Azure Communication Services with Foundry Tools](https://learn.microsoft.com/en-us/azure/communication-services/concepts/call-automation/azure-communication-services-azure-cognitive-services-integration). Shows how calls can be connected to speech services. Not tested for this use case.

## Critique

- **Swiss German is the open risk, and the evidence is thin.** Azure's `de-CH` dialect claim is a 2021 vendor statement. The one independent evaluation found (2022, anonymised systems) shows commercial systems well below the authors' own model on dialect speech. Nothing found measures Azure on telephone speech from patients. Don't say the demo "understands Swiss German". Run real speech to text on the recordings, test the dialect set first, and show the transcript the system really produced.
- **Clean recordings flatter the result.** Scripted volunteers and synthetic voices don't reproduce phone noise, older voices, regional spread or mixed languages. If the `de-CH` voices only read standard German, a demo using them tests accent, not dialect. A live speech failure in front of Swiss customers would hurt credibility, so keep the calls pre-recorded.
- **The warning-phrase rule is a safety function with gaps.** It matches text, and Swiss German is written out as standard German, so a dialect word for chest pain may come out wrongly and miss the list. The list must be tested on dialect transcripts and owned by a clinical lead, not by developers. The layered design (closed intent list, anything else to a person) limits the damage, but a presenter must never suggest that the rule catches all emergencies.
- **Triage would turn this into a medical device and a safety risk.** Swissmedic decides by intended purpose, and appointment management is outside the device scope, while symptom assessment is not. Trained dispatchers with a structured tool in Geneva still reach a sensitivity of only 87.5 % and a specificity of 47.3 %. The title keeps the word "triage" because the catalog uses it, but it invites misreading. Consider a title such as "voice intake agent" at the next catalog update.
- **Experts will compare it with what they run today.** Swiss insurers already use voice assistants, including at CSS, with routing, summaries and call-backs, and telephone first contact and ambulance call centres already assess urgency with trained staff. The demo is credible only as an administrative front door with strict hand-over, not as a replacement for any of these.
- **Identification is weak.** Date of birth plus a number is a demo assumption. Real insurers and hospitals will ask how callers are authenticated before anything is read out, and the demo must not suggest the method is sufficient.
- **Data protection in a real deployment.** The FDPIC allows recording of phone calls without consent only in narrow cases, and health topics are sensitive. A real deployment needs notice, a legal review and a data protection impact assessment, and a check of where the speech and model services run. The demo avoids all of this with synthetic data and no retention.
- **Overlap with other use cases.** UC-009 also uses speech to text, but there staff dictate notes. Keep the caller transcript, the intake record and the approval step here visibly different from the dictation and task draft there. UC-004 handles documents and claims that arrive as files, not calls.

## Open questions

- Which share of calls at a hospital reception and at an insurer service line are routine, and which systems do staff use to answer them?
- What do reception staff do today when a caller mentions symptoms, and who owns the warning phrase list and the fixed emergency sentence?
- Which languages and dialect regions matter for a first customer, and is a standard German reply acceptable to callers who spoke a dialect?
- Do the `de-CH` voices speak dialect or standard German with a Swiss accent, and does Azure Speech reach an acceptable word accuracy on dialect telephone speech in Switzerland North? How would we measure it?
- Which phone platform and audio quality would a real customer have (the workshop names Teams Phone, Cisco and Genesys), and would they allow an agent in front of it?
- How are callers authenticated today before an insurer reads out account data, and would customers accept voice for status questions?
- Is the "travel insurance confirmation" a real request type, and what do Swiss insurers issue for it (for example the European Health Insurance Card or a replacement certificate)?
- Should the use case be renamed, since it gives no triage?
