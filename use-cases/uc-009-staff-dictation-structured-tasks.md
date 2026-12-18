# UC-009: Staff dictation into structured tasks

**Status:** Draft

**Perspectives:** Hospital

**Priority:** 7/10. Swiss physicians report spending a large share of their day on documentation, and turning spoken notes into structured follow-up tasks addresses part of that burden. Evidence for this specific task type is still thin.

## Workflow and value

- **Audience and setting:** Nurses, physicians, and ward secretaries in a Swiss hospital who record handovers or callback requests by speaking first and then type them into forms or task lists.
- **Current workflow and problem:** Staff often note a follow-up step out loud or on paper, for example "call the patient's daughter tomorrow morning about the discharge date", and later re-enter it into the hospital information system or a task list. This double entry takes time, and details such as the time window or the responsible team can get lost. The FMH survey shows the general documentation burden for physicians. How often this applies to task dictation is an assumption that needs validation with ward teams.
- **Expected benefit:** Turn a short dictation in Swiss German or a national language into a structured task draft that staff check and confirm with one step, with unclear details flagged instead of guessed. No measured time saving is claimed.

## Demo scope

- **Scenario:** The presenter plays a pre-recorded, synthetic Swiss German dictation by a fictional nurse: a callback request to a fictional relative about a discharge. The demo shows the transcript and a task draft with reason, responsible team, contact, and time window. The time was spoken unclearly ("Donnschtig oder Fritig am Morge"), so the time-window field is marked as unclear and must be confirmed before the task can be created. After the nurse confirms, the task appears in a demo queue. A second dictation contains no actionable follow-up step. The demo says so and creates no task.
- **AI contribution:**
  - Speech recognition turns the dictation into text, including Swiss German speech rendered as Standard German.
  - A language model maps the text to the fields of a configured task template and links each field to the transcript passage it came from.
  - Unclear or missing details are marked as open. AI doesn't fill them in, invent contacts or times, or add clinical content that wasn't dictated.
  - AI doesn't create, assign, or send a task by itself.
- **Human oversight and limitations:**
  - The dictating staff member reviews every field, corrects it, and confirms before the demo task is created.
  - The demo handles administrative follow-up steps only. Clinical orders, medication, and diagnoses are out of scope.
  - Out of scope: live recording on the ward, ambient recording of patient conversations, integration with real hospital information systems, and real persons' names or phone numbers.
- **Demo acceptance criteria:**
  - Each task field links to the transcript passage it came from, and the unclear time window is marked rather than invented.
  - The task can't be created until the marked field is confirmed or corrected.
  - The dictation without a follow-up step produces no task and a clear message.
  - Every demo screen shows the hospital perspective, that the data and audio are synthetic, and that AI output needs review.
  - Task drafts and messages follow the selected language (German, French, Italian, or English), regardless of the dictation language.

## Implementation links

- Workshop: [2026-12-17-more-ai-use-cases-swiss-healthcare](../workshops/2026-12-17-more-ai-use-cases-swiss-healthcare/README.md), idea 2 (voice agents and workflow automation)

### Process and rules

- FDPIC: [AI and data protection](https://www.edoeb.admin.ch/en/ai-and-data-protection). The Swiss Data Protection Act applies directly to AI processing, and high-risk processing needs a data protection impact assessment.
- FDPIC: [Patient data disclosure](https://www.edoeb.admin.ch/en/patient-data-disclosure). Health data are sensitive and covered by professional secrecy, so only the data a recipient needs may be disclosed. The guidance also advises care with cloud providers.
- FDPIC: [Einsicht, Aufbewahrung und Löschung von Patientendaten](https://www.edoeb.admin.ch/de/einsicht-aufbewahrung-und-loeschung-von-patientendaten). Cantonal law sets retention duties for patient records, which matters for how long dictations and transcripts may be kept.

### Challenge and evidence

- FMH and gfs.bern: [Umfrage bei Ärztinnen und Ärzten (2025)](https://www.fmh.ch/files/pdf32/2025-11-12_mm_begleitforschung_gfs_fmh12.pdf). In a survey of 1,532 physicians, acute-care doctors report about 114 minutes per day on patient-record documentation, and residents more. It covers documentation overall, not task dictation.
- Dolev, Lutz, and Aepli (arXiv): [Does Whisper understand Swiss German?](https://arxiv.org/abs/2404.19310v2). Evaluates Swiss German speech recognition, including short mock clinical interviews. It's a preprint, and mock interviews don't prove accuracy on real wards.
- JAMIA: [Ambient AI scribes: utilization and impact on documentation time](https://pmc.ncbi.nlm.nih.gov/articles/PMC11756633/). A US pilot with 45 physicians found a small, significant drop in time per note. It's a single-centre, non-randomized study of ambient scribes, not of task dictation.

## Critique

- This differs from [UC-006](uc-006-voice-triage-agent.md): UC-006 handles inbound calls from patients or insured persons, while UC-009 starts with a staff member's own dictation. Keep the two demos visibly different, or a presenter will show the same speech-to-text step twice.
- Ambient scribes and dictation tools for clinical notes already exist on the market. The demo's angle is the structured, confirmed follow-up task, not the transcript, so lead with that.
- Swiss German recognition quality varies by dialect and recording conditions. Pre-recorded audio makes the demo reliable but hides this risk, so say so when presenting.
- Insurer case managers dictating call notes and follow-up tasks would fit the same pattern. Add the insurer perspective only if workshop participants ask for it.
