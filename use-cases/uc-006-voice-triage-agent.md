# UC-006: Swiss German voice and triage agent

**Status:** Draft

**Perspectives:** Hospital and insurer

**Priority:** 6/10. Hospitals and insurers handle many routine calls, but after removing clinical triage the remaining value is mainly administrative call handling.

## Workflow and value

### Hospital

- **Audience and setting:** Reception teams in hospital outpatient departments, such as radiology, orthopaedics, or a day clinic, who answer routine phone calls.
- **Current workflow and problem:** Many calls are routine: rescheduling an appointment or asking logistical questions, such as where to check in or what to bring. Callers often prefer to speak Swiss German rather than use a phone menu. Call volume and the share of routine calls are assumptions that need validation with hospital reception teams.
- **Expected benefit:** Handle routine organizational calls and pass everything else to staff with a short summary. No measured call deflection is claimed.

### Insurer

- **Audience and setting:** Customer service teams at a health insurer who answer routine calls from insured persons.
- **Current workflow and problem:** Many calls are status questions, such as how much of the deductible is left, whether a bill has been paid, or a request for a travel insurance certificate. Volume and the share of routine calls are assumptions that need validation with insurer service teams.
- **Expected benefit:** Answer routine status questions from fictional account data, prepare requested documents for staff approval, and pass everything else to staff with a summary.

## Demo scope

- **Scenario:** The presenter plays pre-recorded calls generated from synthetic scripts with synthetic voices. Live microphone input is out of scope.
  - Hospital: The caller asks in Swiss German to move an appointment and where to check in. The agent identifies the fictional patient, offers free slots from a synthetic calendar, answers the check-in question from an approved, fictional information sheet, and proposes the new booking. Reception staff approve the proposed booking before the simulated calendar changes. A second call mentions chest pain, and the agent immediately starts a simulated transfer to staff. A third call asks whether to fast before a scan, and the agent hands it to clinical staff without answering.
  - Insurer: The presenter switches to the insurer view. The caller asks about the remaining deductible and requests a travel insurance certificate. The agent identifies the fictional insured person, reads the status from synthetic data, and prepares a fictional certificate. Insurer service staff approve it before the simulated release. The certificate is visibly marked as not valid and creates no coverage commitment.
  - After each call, the demo shows the transcript and the handover summary for staff.
- **AI contribution:**
  - Speech recognition for Swiss German, Standard German, French, Italian, and English, and speech synthesis in the selected UI language. Swiss German input is answered in Standard German when German is selected. Unrecognized or low-confidence speech triggers one clarification question, then a simulated handover with no action taken.
  - Intent recognition, limited to a defined list of organizational intents.
  - Answers only from approved, non-diagnostic information sheets and FAQs, with the source shown in the transcript.
  - Lookups against synthetic calendar or account data, and proposed actions that staff approve.
  - A short handover summary for staff when a call is transferred.
- **Human oversight and limitations:**
  - The agent gives no medical advice, diagnosis, or treatment recommendation. Questions about fasting, medicines, or patient-specific preparation go to qualified clinical staff; the agent gives no individualized instructions. If a caller mentions warning symptoms, such as shortness of breath or chest pain, or asks a medical question, the agent stops and transfers to staff at once.
  - Anything outside the defined intents goes to staff with a summary.
  - Reception staff approve every proposed booking, and insurer service staff approve every certificate, before the simulated action happens. Staff also review transcripts and handover summaries. In the insurer view, the agent reports status only and makes no coverage decisions.
  - All transfers are simulated. The demo is not an emergency service and must say so on screen.
  - Audio and transcripts are not retained in application telemetry.
  - Out of scope: live microphone input, connecting to a real phone system, real calendars or customer systems, and sending real messages.
  - How well speech recognition handles different Swiss German dialects must be tested with synthetic recordings before the demo is shown.
- **Demo acceptance criteria:**
  - The agent completes a rescheduling call and a deductible status call with synthetic data, and the transcript shows the sources used. The booking and the certificate change state only after the staff approval step.
  - Any call that mentions a configured warning symptom or asks for medical advice is transferred immediately, with a handover summary.
  - Questions outside the defined intents, including the fasting question, are transferred rather than answered.
  - A low-confidence recording leads to a clarification question and then a handover, with no booking or certificate proposed.
  - The demo shows the transcript and handover summary after each call.
  - Switching perspectives keeps the language and changes the content, data, and reviewer role.
  - Every screen shows the active perspective, the synthetic-data notice, and the reviewing role on AI output.
  - The UI and agent responses follow the selected language (German, French, Italian, or English). Spoken input can be Swiss German or any of the four languages.

## Implementation links

- Workshop: [2026-12-18-swiss-healthcare-ai-use-cases](../workshops/2026-12-18-swiss-healthcare-ai-use-cases/README.md), idea 6 (PDF section 4)

### Process and rules

- Federal Data Protection and Information Commissioner: [AI and data protection](https://www.edoeb.admin.ch/en/ai-and-data-protection). Swiss data protection law applies to AI, and people have a right to know whether they are talking to a machine.
- Federal Data Protection and Information Commissioner: [When recording conversations is allowed](https://www.edoeb.admin.ch/en/recording-conversations). Data protection and criminal law limit call recording. That's why the demo keeps no audio or transcripts.
- Federal Data Protection and Information Commissioner: [Patient data disclosure](https://www.edoeb.admin.ch/en/patient-data-disclosure). Patient data are sensitive, and only the data needed for a task may be shared.
- Swissmedic: [Medical device software (2024, PDF)](https://www.swissmedic.ch/dam/jcr:ab0d9a51-294e-4711-bb6c-32bd3437754b/bw630-30-007d-mb-medizinprodukte-software_en.3505f9e1961c3652e327cfc5a1a783c8.pdf). Whether software is a medical device depends on its intended purpose. Managing appointments is listed as not a medical device, but clinical triage could be one. That's why the demo hands clinical questions to staff.
- ch.ch: [Emergencies and danger](https://www.ch.ch/en/safety-and-justice/emergencies-and-danger/). The official emergency numbers, including 144 for an ambulance. Use this as the reference if the "not an emergency service" notice names an emergency number.

### Challenge and evidence

- VarDial 2020 (ACL Anthology): [ASR for non-standardised languages with dialectal variation: the case of Swiss German](https://aclanthology.org/2020.vardial-1.2/). Regional variation and the lack of a standard spelling make Swiss German speech recognition particularly difficult. Not a benchmark for current systems.
- ACL 2023: [STT4SG-350, a speech corpus for all Swiss German dialect regions](https://aclanthology.org/2023.acl-short.150/). A research corpus with per-dialect test sets that could be used to check recognition quality. It doesn't measure performance on healthcare calls.

## Critique

- Voice demos impress audiences, but a live speech recognition failure in front of Swiss customers would hurt credibility. Keep the pre-recorded synthetic audio and don't promise live Swiss German recognition.
- Swiss German dialects vary widely. Don't claim any recognition quality until it has been tested with representative synthetic recordings.
- Clinical triage could make the software a medical device. Keep clinical questions with staff, as the spec says, and don't let the title or the presenter suggest otherwise.
- Telephone triage and telemedicine services already exist in Switzerland. The demo shouldn't look like a replacement for them.
