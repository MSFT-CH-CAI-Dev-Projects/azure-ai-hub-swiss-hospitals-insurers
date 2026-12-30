# UC-001 feedback - Individual-medicine cost approval

[Use case spec](../../use-cases/uc-001-cost-approval.md) · [Feedback for all demos](README.md)

## Feedback for this demo

The [Scoped spec](../../use-cases/uc-001-cost-approval.md#demo-scope) defines the demo. Items 1–14, including the original questions about persistence, navigation and switching roles, are in the [hub-wide notes](README.md#feedback-for-all-demos).

| # | Idea | Classification and closest reference | Why |
| --- | --- | --- | --- |
| 15 | Explain Cases A–D, the documents and ECOG | UC-001 extension of 7 · [worked example](../../use-cases/uc-001-cost-approval.md#worked-example) | The presenter needs specific clues, definitions and page references before checking a request. |
| 16 | Explain "Gesuch prüfen" and simplify processing and results | UC-001 application of 6 and 8 · [pipeline](../../docs/implementation/uc-001-cost-approval.md#architecture) | The common loading and review pattern needs accurate step names and data destinations for this case. |
| 17 | "Alle annehmen" | UC-001 extension · [physician review](../../docs/implementation/uc-001-cost-approval.md#present-the-same-evidence-in-either-view) | Which findings can be grouped depends on the checklist. This is not a universal approval action. |
| 18 | Correct rather than just reject | Partly covered; UC-001 extension · [review contract](../../docs/implementation/uc-001-cost-approval.md#api) | Timing, study and conflicting scores have special controls. Other fields do not have a general correction path. |
| 19 | Make "Als bereit markieren" a clear milestone | UC-001 extension of 14 · [output](../../use-cases/uc-001-cost-approval.md#output) | The current state is intentional, not a submission. The missing piece is a visible outcome and next action. |
| 20 | Explain the hospital-to-insurer handoff and what each side sees | UC-001 application of 11–13 · [actors and data](../../use-cases/uc-001-cost-approval.md#actors-and-data) | This scenario shares one package. The specific reviewer actions, preview and notes differ by role. |

## Direction and delivery

| Topics | Agreed direction | Approved plan |
| --- | --- | --- |
| 15–16 | Start with short case cues and direct page links, not altered PDFs. Explain real operations and keep loading and review focused. | [P4](../../docs/implementation/uc-001-cost-approval.md#p4) |
| 17–18 | Preview only eligible findings. Keep the three existing correction paths. Allow private disagreement reasons, never arbitrary medical edits or automatic confirmation. | [P5](../../docs/implementation/uc-001-cost-approval.md#p5) |
| 19–20 | Show the actual outcome and optional switch, distinguish the preview from submission and keep private work separate. | [P6](../../docs/implementation/uc-001-cost-approval.md#p6) |

## Answers and design rationale

### Case selection and evidence

**15.** Start with a short explanation and a direct link to each relevant page. Keep the original PDFs unchanged and distinguish the cue from an actual extracted finding.

| Case | Presenter cue |
| --- | --- |
| A | Complete request. Compare the medicine and dose in the request with the course sheet and study. Show why each attachment matters. |
| B | French physician letter. Find the study citation, then ask where the study and time to first assessment are. The dosing interval is not an assessment time. |
| C | ECOG describes how well a person manages daily activities. Compare **Gesuch, p. 1** (ECOG 1) with **Verlaufsblatt, p. 1** (ECOG 2), both dated 30.11.2026. The study does not resolve this discrepancy. The physician chooses, not the AI. |
| D | The scanned attachment is a delivery slip. Distinguish a readable page with no therapy history from a failed scan. Neither is a completed clinical history. |

### Processing and review

**16.** The hub sends the packaged synthetic PDFs to Azure Document Intelligence for text and layout. The regional GPT-5.1 deployment in Microsoft Foundry proposes facts from numbered passages. Backend rules verify the sources and apply the checklist. A separate model call helps present verified findings in the selected language and role. The added study PDF is read in backend memory, not sent to the model or Document Intelligence. The browser retains the original for viewing. Examiner notes stay in the tab.

Show this flow before processing and in an optional technical panel. While waiting, show the active case and the real operation rather than the selector, old results or a fictional progress percentage. The current API groups reading and extraction into one request; do not imply separately measured progress. Afterward lead with exceptions and keep source access.

**17.** Suggested wording: "Alle unauffälligen Angaben annehmen (N)". Show the eligible items before confirmation. Only include unreviewed, supported findings present from the start and still unchanged. Leave exceptions, including B's newly matched study, for individual review. Never mark the package ready automatically. A physician must still explicitly confirm review.

**18.** "Ablehnen" dismisses a suggestion, not the insurance request. It leaves an unresolved item, so it blocks readiness. Keep "Korrigieren" separate: enter the time to first assessment in weeks, add B's matching study or choose a cited score in C. Keep the original quote visible and label the person's change. For any other disagreement, explain the reason privately. The reason is not evidence and does not resolve the item.

### Completion and perspectives

**19.** "Geprüft · bereit, nicht versendet" is the intended end of hospital preparation. Nothing is sent. Show what the physician checked or changed, what Azure and the rules did, and a primary "Zur Versicherungsansicht" action. End with the examiner's review, not an approval, rejection or benefit judgement. If evidence is missing, explain what remains to be resolved instead.

**20.** The two perspectives are simulated by one signed-in presenter, not separate access permissions. The following describes the demo, not what real organisations may disclose.

| Stage | Hospital | Insurer |
| --- | --- | --- |
| Original package | Select documents and inspect the checklist. | Optional, explicitly hypothetical preview: what would be missing if received now? |
| Review | Attach B's study, review findings, correct or dismiss, confirm readiness or finish with open points. | Preview the same supporting documents, original quotes, physician changes and open points. No hospital review trail or editing actions. |
| Ready, not sent | See the review summary and a cue to switch views. | Inspect the draft and evidence, mark the sheet reviewed and enter private notes. Notes are not visible in the hospital view or replay. |

Suggested step names: **Gesuch vorbereiten → Unterlagen prüfen → Angaben klären → Bereit, nicht versendet → Fallübersicht prüfen**. For B, show the insurer preview before correction, then compare after correction. For C, resolve the conflict first. For D, stop for missing evidence. In replay use shared steps and clearly attributed scripted actions, not actual private work.

## Original observations and screenshots

### Improving "Live starten"

#### Step one - user clicks on "Live starten"

![Live view with four case choices and the initial document list](image-2.png)

Currently a user sees the 4 types (Fall A, Fall B, ...) and the Unterlagen. But it is hard to understand why the specific Unterlagen belong to this Fall. For example "Fall C - Abweichende ECOG-Werte" (we as Solution Engineers at Microsoft don't even know what ECOG-Werte are) -> where in the Unterlagen can I find these "Abweichende Werte"?

![Case C selected without an explanation of ECOG or which pages to compare](image-3.png)

Is it in Gesuch, Verlaufsblatt or Studie? I know that this might be obvious to you, but not to us (Solution Engineers, Solution Sales Specialists who have to showcase this demo).

So I thought:
- Either we highlight the important sections for the specific case (Fall) in the PDFs directly (e.g. with yellow markings in the PDFs)
- Or, we provide a short and concise description of what is important for that Fall, when selecting the Fall in the UI.
What do you think is better? Or do you have a better idea?

See also [the shared feedback on Azure storytelling and controls](README.md#original-observations-grouped-by-topic).

#### Step two - user clicks on "Gesuch prüfen"

- Loading screen says "Dokumente werden gelesen und Angaben extrahiert and other loading text", while still displaying all the old UI elements that at this stage, are not necessary to be displayed anymore
![Document processing with the previous controls and document links still visible](image-4.png)
so please remove all the unnecessary UI elements and have a more well-designed loading screen instead.

#### Step three - "Gesuch prüfen" is done

![Completed analysis with the case selector, checklist and source passages](image-5.png)

We still display many of the old UI elements from previous steps that are not relevant anymore I think - remove them!
- we need a button to auto-approve ("Alle annehmen") all suggested suggestions.
- Currently, it is a binary decision: "Annehmen" or "Ablehnen" - But if I decide to reject, why is there no option to manually provide the correct answer (maybe this was intended, I am not very deep into the requirements of this use case, just checking with you what the idea was)?

![All eleven findings reviewed with the confirmation and mark-ready controls](image-6.png)

When accepting all, checking "Ich habe alle Angaben geprüft" and clicking on "Als bereit markieren", nothing happens, there is just a text saying "Geprüft · bereit, nicht versendet" - is this intended? Is this the end of the demo? Or should something happen and the demo is stuck / bugged? If this is the end, something more than just displaying a small text like "Geprüft · bereit, nicht versendet" should happen I think. Maybe a congratulations screen that quickly summarizes what has just happened from a business use case perspective + what has happened on the Azure techincal side should be displayed.

The original "Spitalansicht" vs. "Versicherungsansicht" discussion is in the [shared feedback](README.md#original-observations-grouped-by-topic). The UC-001 role guide is [above](#completion-and-perspectives).