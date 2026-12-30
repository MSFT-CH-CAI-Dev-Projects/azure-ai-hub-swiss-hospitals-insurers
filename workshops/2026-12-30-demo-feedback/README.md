# Demo feedback - 30 December 2026

Testing [UC-001](../../use-cases/uc-001-cost-approval.md) showed where presenters need help explaining the business problem, following a run and showing what Azure does. The notes capture observations, not requirements or product sign-off.

## Direction and delivery

The owner agreed to the direction below. The [revised implementation plan](../../docs/implementation/uc-001-cost-approval.md#presenter-packages) is for review. The original questions and suggestions follow the classification tables.

| Topics | Direction | Where it belongs |
| --- | --- | --- |
| 1–2 | Use names for branding and discovery. Reserve authorised service icons for architecture diagrams. | [HUB-010](../../docs/hub-requirements.md#hub-010-one-hub-with-a-landing-page) · [P1](../../docs/implementation/uc-001-cost-approval.md#p1) |
| 3–8, 12–14 | Separate the business story from optional architecture. Guide the current step, any role change and the outcome. Compare only shared or explicitly scripted evidence. | [HUB-021](../../docs/hub-requirements.md#hub-021-guided-presentations) · [P2](../../docs/implementation/uc-001-cost-approval.md#p2) |
| 9–11 | Choose a mode on entry. Choose a reviewed example before its steps. Back, reset and sign-out have different effects. No presenter history. | [HUB-020](../../docs/hub-requirements.md#hub-020-live-and-completed-runs) · [P3](../../docs/implementation/uc-001-cost-approval.md#p3) · [unchanged privacy rule](../../docs/hub-requirements.md#hub-017-no-usage-tracking) |
| 15–20 | Apply those patterns to the hospital and examiner walkthrough, with case-specific evidence and review rules. | [UC-001 decisions](uc-001-feedback.md#direction-and-delivery) · [P4–P6](../../docs/implementation/uc-001-cost-approval.md#p4) |

**Reuse boundary:** The walkthrough, navigation and feedback procedure are candidates for other hubs. Healthcare vocabulary, perspective labels and clinical disclosures stay here. Document access, handoffs and review shortcuts depend on each scenario. Test the common parts in this pilot before extracting them; changing a template does not update existing hubs.

### UC-001 scope review

These checks concern the proposed scope, not whether the deployed demo passes it.

| Readiness check | Result |
| --- | --- |
| Open questions | Pass. Keep the three correction paths. A disagreement does not supply a fact. |
| Acceptance criteria | Pass. The [verification table](../../docs/implementation/uc-001-cost-approval.md#verification) covers all 12 criteria, including failure, review and the unresolved ending. |
| Synthetic cases | Pass. Reuse live A–D and the reviewed B run. Multiple-list-entry tests do not require another published run. |
| Presenter walkthrough | Pass. [Named stages](../../docs/implementation/uc-001-cost-approval.md#presenter-walkthrough) connect live actions with the eight recorded steps. |
| Azure | Pass. [No new service or model](../../docs/implementation/uc-001-cost-approval.md#azure-services) is required. |
| Hub dependencies | Pass for planning. HUB-010, HUB-020 and HUB-021 are Agreed. Decisions [0010](../../docs/decisions/0010-single-api-process.md) and [0011](../../docs/decisions/0011-completed-runs.md) still apply. |
| Critique | Pass. The [review rules](../../use-cases/uc-001-cost-approval.md#output) exclude changed evidence from group acceptance and distinguish a preview, an unresolved stop and a reviewed draft. |

## Feedback for all demos

The hub provides the common controls and guidance. Each demo supplies its own story, documents, review rules and examples. [UC-001 items 15–20](uc-001-feedback.md) cover the first application of these ideas. No new use case is proposed.

| # | Idea | Classification and closest reference | Why |
| --- | --- | --- | --- |
| 1 | Microsoft, Azure and Foundry branding | Hub-wide · [HUB-007](../../docs/hub-requirements.md#user-experience) | The header is shared. Brand marks and architecture icons have different usage terms. |
| 2 | Show services used by each demo in the catalog | Hub-wide · [HUB-010](../../docs/hub-requirements.md#user-experience) | Presenters need to find a demo by service without crowding its title or perspectives. |
| 3 | Short introduction for business audiences | Hub-wide · [spec template](../../use-cases/_template.md#at-a-glance) | Reuse the need, people, pain points, goal and solution in each spec. |
| 4 | Business process diagram | Hub-wide · [process flow](../../use-cases/_template.md#process-flow) | Explain who does what, independently of Azure. |
| 5 | Technical explanation and optional architecture diagram | Hub-wide · [implementation template](../../docs/implementation/_template.md#architecture) | Show inputs, services, processing and outputs on demand, including during live and completed runs. |
| 6 | Explain what is processed where | Hub-wide · [HUB-003/004](../../docs/hub-requirements.md#ai-behaviour) | Separate model work, fixed rules and human actions. Each demo names the services it actually uses. |
| 7 | Explain the scenario and specialist terms before starting | Hub-wide · [UC-001 example](uc-001-feedback.md#case-selection-and-evidence) | A presenter may not know the domain. The specific clues belong to each case. |
| 8 | Focus the screen on the current step | Hub-wide · [design system](../../docs/design-system.md#workspace) | During loading and review, hide obsolete choices but retain context, notices, progress and recovery. |
| 9 | Choose a mode once; distinguish reset, back and sign-out | Hub-wide · [HUB-020](../../docs/hub-requirements.md#hub-020-live-and-completed-runs) | The same controls currently appear in different modes. Live reset already returns to the chooser. |
| 10 | Clarify whether runs are saved | Existing policy · [HUB-017](../../docs/hub-requirements.md#hub-017-no-usage-tracking), [decision 0011](../../docs/decisions/0011-completed-runs.md) | The question applies to both modes. [Saving presenter work](../../backlog/persistent-demo-state.md) is a separate, deferred idea, not inferred from this question. |
| 11 | Distinguish case, specific run and named steps | Hub-wide extension · [HUB-020](../../docs/hub-requirements.md#hub-020-live-and-completed-runs) | Live and completed views need stable orientation. Pick a completed example before showing its steps. |
| 12 | Guide presenters through perspectives and data visibility | Hub-wide where applicable · [HUB-006](../../docs/hub-requirements.md#languages-and-perspectives) | A cue to change roles only makes sense where the scenario connects them. A switch is not an access grant. |
| 13 | Compare perspectives in a completed run | Hub-wide where applicable · [decision 0011](../../docs/decisions/0011-completed-runs.md) | A shared timeline can show responsibility without exposing private notes or merging unrelated cases. |
| 14 | Give each workflow a clear ending | Hub-wide · [UC-001 example](uc-001-feedback.md#completion-and-perspectives) | Summarise the business outcome, technical steps and what remains for a person, including when work stops unresolved. |

## Answers and design rationale

- **What was saved during testing (10–11):** No live run was added to a history, at intermediate steps or at completion. Working state was in the current tab. Leaving the demo for the catalog discarded it, as did reset, reload or sign-out. Service-side processing and [temporary retention](../../docs/implementation/uc-001-cost-approval.md#risks) are distinct from a saved run. A completed example is generated separately, reviewed and packaged. UC-001 had [one Case B example](../../data/synthetic/uc-001/completed/B.json), dated 23.12.2026. It has no recorded hour or minute.
- **Navigation (8–11):** Put both mode buttons on the introduction only. In live mode, show the case, run title, current step and next action. Use "Demo zurücksetzen" to clear that demo's cases and return to its introduction. In replay, use "Zurück zur Auswahl" rather than a destructive reset. Keep "Abmelden" in a global menu because it ends the signed-in session, not the run. Preserve live work in tab memory when navigating back within the hub, including to the catalog.
- **Run list (11):** Show the scenario name, generation date and an identifier. For new examples capture the actual time, e.g. `UC-001-B-YYYY-MM-DD-HH-MM` in Swiss local time, with a suffix for collisions. Never invent a timestamp for older material. A live run can have a temporary title without being saved.
- **Introduction (1–7):** Start with a few bullets and a business swimlane. Offer a separate "Azure architecture" panel in the introduction and both modes. Use a short list of named services in the catalog with a “+N” disclosure. Use [official Azure icons](https://learn.microsoft.com/azure/architecture/icons/) in diagrams; [brand permissions](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks) are separate. Use text in the header and catalog.
- **Role guidance (12–14):** Give each step an owner, visible inputs, output and suggested next action. Keep the current perspective visible. In a completed example, offer a read-only comparison of shared or explicitly scripted data, not a combined unrestricted view. Single-perspective demos need no handoff. [UC-004](../../use-cases/uc-004-document-claim-intake.md) separates queues and [UC-008](../../use-cases/uc-008-case-file-policy-agent.md) restricts sources.

## Original observations, grouped by topic

### Branding and discovery (1–2)

So the attempt is to provide feedback for all (future) demos, while so far just having implemented the first one "Kostengutsprache für Arzneimittel"

- Try to include the official icons of Microsoft, Azure and Microsoft Foundry into the UI. Best would be right next to the header "Azure AI Demo Hub", but if you have a better idea, let me know. If you cannot find the official icons on the official Microsoft download page, fetch them from the internet
- After "Verfügbare Demos", you list all the demos that are available, with a title, short description, and icons + names of the perspectives (Spital and/or Versicherung). Could we also somehwere include the icons of all Microsoft Azure components that are being used within that demo? E.g. that right at a glance, a user can see that "ah, this demo is about Doc. Intell." or "ah, this Demo is about Azure ML" and so on. Not sure how to best manage this from a UI/UX perspective, like if there are too many icons, that this UI element does not feel over-filled. Maybe you have some ideas?

### Opening and explaining a demo (3–6)

Then, when opening a demo (clicking on the UI element of a demo), we need some improvements. Currently, for example for "Kostengutsprache für Arzneimittel", it looks like this:

![UC-001 introduction with mode selection](image.png)

What we need:

- Short and Concise description of the use case, using bullet points (What is the business need, who are the personas, what is the goal, what are current pain points, what are the challenges, how could a solution look like ...). Goal is to not have bloated text, but write as much as necessary, but not more.
    - Also, we should have one use case diagram, depicting the use case in a process oriented way (personas, entities, tasks) - goal is that this diagram depicts/summarizes the use case. So we are not too technical here in this diagram (e.g. talking about Azure components), but more about the (buisness) operating mode. This diagram can use stickmans, arrows, boxes with descriptions, icons, swimlane, whatever makes sense.
- Techncial description of Solution Engineering and Architecture: What is the Azure architecture, what components are used and what is their interplay, what is input, processing, output....
    - One architecture diagram (with official Azure logos) that depict the solution architecture. If possible, there should be an option to display or remove this architecture diagram also while performing the demo or going through a "Abgeschlossener Durchlauf" - maybe through a side menu that is optionally visible on the right side?

We also should work more with Azure icons and "environmental storytelling" - E.g. when a user presses "Gesuch prüfen", it is not clear to the user, what happens, where will be data go, what is the entity that will perform the analysis? So this should be more clear, e.g. via short descriptions or depicting Azure icons where they make sense.

### Run selection, persistence and controls (9–11)

![Completed Case B with steps, both mode buttons, reset and sign-out](image-1.png)

- All runs of the use case are persisted, right? If yes, where?
- Why do we display "Demo zurücksetzen", I think this makes no sense
- Why do we have "Abmelden"? I think this makes no sense
- We currently see "Fall B", then a numerated list of steps
    - This looks like that the only "Abgeschlossener Durchlauf" is Fall B. But isn't "Fall B" more a type of use case flow than a specific use case run? I understand that this was a specific run of this use case, but I think it should be summarized with the title following the structure "USECASETYPE-YEAR-MONTH-DAY-HOUR-MINUTE. And so when a user clicks on "Abgeschlossenen Durchlauf ansehen", we see a list of runs (without their enumared list of steps yet), and only when clicking on a specific run, should the internals of the run be displayed.

From live mode:

- is a demo run persisted? If yes, when? at which point? Only after finishing all steps? Or also after immediate steps?
- "Abmelden" - I don't think this is a necessary button?
- "Live starten" and "Abgeschlossenen Durchlauf ansehen" are not necessary, when we already started the process of going through a demo run - so instead, when clicking on "Demo zurücksetzen", we should come back to the Use case main page, where we could again perform "Live starten" and "Abgeschlossenen Durchlauf ansehen".

### Perspective and storytelling (11–14)

In general, it is totally unclear when to switch to which view. What also does not help is that a specific demo use case run has no identifier or title.
I mean a user will be very confused - there is not storytelling guideline in terms of that a user will clearly know when to switch to "Spitalansicht" and when to "Versicherungsansicht"

It is also not clear which view can see which data. Can both parties see all data and see the same entries / data? Is some data only visible inside the Spitalansicht, while other data just inside Versicherungsansicht?

It should be the goal, that while demonstrating the use case (Live starten), we really try to have a tailored view, so that the hospital only sees the data is can see and not data that is only visible to the Versicherung.

If this is a good idea: When we switch to "Abgeschlossenen Durchlauf ansehen", we display all data (so that we as solution engineers / sales specialists can summarize the use case in one UI element for both perspectives), but this past data is highlighted according to the current view selected
- If you think this is a bad idea or not possible from a data perspective, then pls suggest something else so that "Abgeschlossenen Durchlauf ansehen" displays data that makes sense.

Maybe we need to make this steps more explicit and name them (e.g. eingereichtes Gesuch, geprüftes Gesuch, ...), so that also in "Abgeschlossenen Durchlauf ansehen", for each run, the data that gets displayed is grouped by step
