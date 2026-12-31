# Hub requirements

The spec of the hub itself. A [use case spec](../use-cases/README.md) says what one demo does. This file says what the whole hub and every demo in it must do or respect, for example languages, sign-in, design, and data rules. These are often called non-functional or general requirements.

- **IDs.** Each requirement has a stable `HUB-NNN` ID. Reference it in specs, implementation plans, issues, and pull requests. Never reuse an ID. Retire a requirement instead of deleting it.
- **Status.** Proposed (raised, not yet agreed), Agreed (in scope, every demo must meet it), Implemented (built and verified, with a link to the evidence), or Retired (no longer applies, with the reason).
- **Changes.** Until a requirement is Implemented, edit it here directly. After that, a change needs a change request issue with the label `hub`. Copilot handles both with the `hub-requirement` skill.
- **What, not how.** A requirement says what must be true and how we check it. How we build it is a [decision record](decisions/README.md). For example, "only named presenters can sign in" is a requirement, and "use Microsoft Entra ID sign-in with user assignment" would be a decision.
- **Enforced in.** Each requirement names the Copilot instructions that make agents respect it. When a requirement changes, update those files in the same pull request.

## Overview

[foundation]: https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/1#issuecomment-7965815099

| ID | Requirement | Category | Status |
| --- | --- | --- | --- |
| [HUB-001](#hub-001-synthetic-data-only) | Synthetic data only | Data and privacy | Agreed |
| [HUB-002](#hub-002-demo-notice-on-every-screen) | Demo notice on every screen | Data and privacy | Agreed |
| [HUB-003](#hub-003-ai-output-is-decision-support) | AI output is decision support | AI behaviour | Agreed |
| [HUB-004](#hub-004-source-linked-ai-findings) | Source-linked AI findings | AI behaviour | Agreed |
| [HUB-005](#hub-005-four-languages) | Four languages | Languages and perspectives | Agreed |
| [HUB-006](#hub-006-visible-perspective) | Visible perspective | Languages and perspectives | Agreed |
| [HUB-007](#hub-007-deliberately-designed-ui) | Deliberately designed UI | User experience | Implemented |
| [HUB-008](#hub-008-accessibility) | Accessibility | User experience | Implemented |
| [HUB-009](#hub-009-swiss-formats) | Swiss formats | User experience | Implemented |
| [HUB-010](#hub-010-one-hub-with-a-landing-page) | One hub with a landing page | User experience | Agreed |
| [HUB-011](#hub-011-named-presenters-only) | Named presenters only | Access and security | Implemented |
| [HUB-012](#hub-012-no-secrets-identity-based-access-to-azure) | No secrets, identity-based access to Azure | Access and security | Implemented |
| [HUB-013](#hub-013-reproducible-deployment) | Reproducible deployment | Azure and operations | Implemented |
| [HUB-014](#hub-014-switzerland-first) | Switzerland first | Azure and operations | Implemented |
| [HUB-015](#hub-015-always-available-at-low-idle-cost) | Always available at low idle cost | Azure and operations | Implemented |
| [HUB-016](#hub-016-presenting-screens) | Presenting screens | User experience | Implemented |
| [HUB-017](#hub-017-no-usage-tracking) | No usage tracking | Data and privacy | Implemented |
| [HUB-018](#hub-018-disclosed-ai-made-content) | Disclosed AI-made content | Data and privacy | Agreed |
| [HUB-019](#hub-019-container-builds-without-docker-desktop) | Container builds without Docker Desktop | Azure and operations | Implemented |
| [HUB-020](#hub-020-live-and-completed-runs) | Live and completed runs | User experience | Agreed |
| [HUB-021](#hub-021-guided-presentations) | Guided presentations | User experience | Agreed |

## Data and privacy

### HUB-001: Synthetic data only

- **Requirement:** Each demo supplies all the fictional material needed to run its scenarios, including any PDFs and attachments. Presenters do not need to source their own data. The hub uses fabricated data only. It contains no real patient, insured-person, staff, hospital, or insurer data, even if de-identified, and no content copied from production systems. Fixtures use fictional organisation names.
- **Why:** Keeps the demos clear of personal data under the Swiss Federal Act on Data Protection (nDSG/revFADP), and lets presenters show them to any audience.
- **How we check:** Walk through each scenario using only the supplied material, including any files the presenter must add during the demo. Every fixture folder in `data/synthetic/` has a README that explains how its data was made. Pull request reviews check new fixtures.
- **Status:** Agreed
- **Enforced in:** `.github/copilot-instructions.md` (Non-negotiable rules), `.github/instructions/synthetic-data.instructions.md`

### HUB-002: Demo notice on every screen

- **Requirement:** Every demo screen shows a visible "Synthetic demo data" notice. The hub states that the demos are not for clinical or production use.
- **Why:** The audience must never mistake a demo for a real system or real data.
- **How we check:** Screenshots of every demo screen in each language show the notice.
- **Status:** Agreed
- **Enforced in:** `.github/instructions/frontend.instructions.md`

### HUB-017: No usage tracking

- **Requirement:** The hub records nothing about who uses it or what they do in a demo, beyond the operational logs Azure needs to run and troubleshoot it. There are no analytics or tracking scripts and no per-user telemetry.
- **Why:** There is nothing the team needs to analyse, and it keeps personal data out of the hub. Decided by the product owner on 2026-12-21.
- **How we check:** A review of the frontend and the infrastructure finds no analytics, tracking scripts, or user-level telemetry, and no server-side store of demo actions.
- **Status:** Implemented ([foundation evidence][foundation])
- **Notes:** A demo keeps its working state, such as the findings a presenter accepted, in the browser session unless its spec says otherwise. Storing demo state in Azure is parked in the [backlog](../backlog/persistent-demo-state.md).
- **Enforced in:** `.github/instructions/implementation.instructions.md`, `.github/instructions/frontend.instructions.md`

### HUB-018: Disclosed AI-made content

- **Requirement:** Synthetic content that was created with AI and not reviewed by a domain expert, such as fictional medical documents, says so. Each fixture folder README states how the content was made and that no clinician or medical examiner reviewed it, and each demo shows a short statement to the audience in the selected language.
- **Why:** The team has no clinician or medical examiner to review the fictional medical content. Saying so openly keeps the demos credible. Decided by the product owner on 2026-12-21.
- **How we check:** Fixture READMEs state the method and the review status. Screenshots show the statement in each language.
- **Status:** Agreed
- **Notes:** If an expert reviews a fixture later, its README records who reviewed it (by role, not by name) and when, and the demo statement changes accordingly.
- **Enforced in:** `.github/instructions/synthetic-data.instructions.md`, `.github/instructions/frontend.instructions.md`

## AI behaviour

### HUB-003: AI output is decision support

- **Requirement:** The hub presents AI output as decision support that a qualified person reviews. Identify each AI-assisted value where it appears, including extracted text, predictions and generated summaries. Distinguish AI from source material, fixed rules and human entries without relying on colour or hover. Name the reviewing role for the current perspective and offer an explicit review step. AI output is never presented as a final clinical, coding, or coverage decision.
- **Why:** The demos must be credible and safe for Swiss healthcare audiences, and each use case spec names what the AI must never decide.
- **How we check:** In live and completed views, point to any displayed value and identify its origin and the responsible reviewer. Confirming an AI proposal must not erase its origin. Check mixed rows, translated views, summaries and keyboard access to the explanation.
- **Status:** Agreed
- **Enforced in:** `.github/copilot-instructions.md` (Non-negotiable rules), `.github/instructions/frontend.instructions.md`

### HUB-004: Source-linked AI findings

- **Requirement:** Every AI finding links to the place in the input it is based on, such as a page, a field, or a passage. Explain which operation produced the value. Where a reviewer corrects it, distinguish the working value from the original suggestion and the unchanged source. Never represent a human addition as a quote. Missing information is shown as missing and never filled in by guessing.
- **Why:** Reviewers can only trust and check a finding they can trace. Every use case's acceptance criteria require this.
- **How we check:** Open the source of each synthetic finding. For any editable value, follow the correction into the draft, inspect the original and confirm that review of the previous version does not carry over. For absent evidence, show what was checked and what is still needed.
- **Status:** Agreed
- **Enforced in:** `.github/instructions/use-cases.instructions.md`, `.github/instructions/frontend.instructions.md`, `use-cases/_template.md` (Demo acceptance criteria)

## Languages and perspectives

### HUB-005: Four languages

- **Requirement:** Every user-facing text is available in German, French, Italian, and English, and the presenter can switch the language at runtime. German is the default unless a use case spec says otherwise. AI prompts and output follow the selected language.
- **Why:** Switzerland has three official languages that hospitals and insurers work in, and English serves mixed audiences.
- **How we check:** Each screen switches language without losing the open case, and the AI output of at least one synthetic case is checked in German and one other language.
- **Status:** Agreed
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/frontend.instructions.md`, `.github/instructions/implementation.instructions.md`

### HUB-006: Visible perspective

- **Requirement:** Every demo screen shows whether it is the hospital view or the insurer view, with a label, an icon, and the perspective colour, never colour alone. A use case that supports both perspectives has a switch that keeps the open case and language. AI prompts and output follow the selected perspective.
- **Why:** Hospitals and insurers are two sides of the same processes, and the audience must always know whose work the screen shows.
- **How we check:** Screenshots of each screen show the indicator. For use cases with both perspectives, switching changes the content and the reviewer role together.
- **Status:** Agreed
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/frontend.instructions.md`, `.github/instructions/implementation.instructions.md`

## User experience

### HUB-007: Deliberately designed UI

- **Requirement:** The hub looks deliberately designed, like a premium product website with a Swiss, Azure, and healthcare character, not like a generic AI-generated UI. All screens use the shared design tokens and components, with no one-off colours, font sizes, or spacing.
- **Why:** The demos are shown to decision makers, and a polished experience makes the ideas credible.
- **How we check:** UI pull requests include screenshots and follow the `frontend-design` skill.
- **Status:** Implemented ([foundation evidence][foundation])
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/frontend.instructions.md`, `.github/skills/frontend-design/SKILL.md`

### HUB-008: Accessibility

- **Requirement:** The hub meets WCAG 2.2 level AA. It uses calm layouts, readable type, sufficient contrast, and never shows status by colour alone.
- **Why:** Healthcare audiences include people with different abilities, and accessibility is part of a credible design.
- **How we check:** An automated accessibility check and a keyboard-only walk-through of each new screen.
- **Status:** Implemented ([foundation evidence][foundation])
- **Enforced in:** `.github/instructions/frontend.instructions.md`

### HUB-009: Swiss formats

- **Requirement:** Dates use `dd.mm.yyyy`, times use the 24-hour clock, and numbers and units follow Swiss conventions.
- **Why:** The demos must feel native to Swiss users.
- **How we check:** Screenshots of screens with dates, times, and amounts.
- **Status:** Implemented ([foundation evidence][foundation])
- **Enforced in:** `.github/instructions/frontend.instructions.md`

### HUB-010: One hub with a landing page

- **Requirement:** All demos live in one shared hub frontend unless a demo needs a separate app. The catalog shows the supported perspectives and a compact diagram of the services each demo actually uses. Pair official Azure architecture icons with service names where permitted. Show up to three services at first and reveal any others on demand.
- **Why:** Presenters move between demos in one session, and the audience should see the whole range at a glance.
- **How we check:** Open each available demo from the catalog. Compare the named services, icons and connections with the implementation plan. Check a long list with keyboard navigation and confirm that candidate services are not advertised as running.
- **Status:** Agreed ([catalog work](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/58))
- **Enforced in:** `.github/instructions/frontend.instructions.md`, `src/frontends/README.md`

### HUB-016: Presenting screens

- **Requirement:** Every screen works on a laptop connected to a projector at 1920 × 1080 and on laptop screens from 1366 × 768 upwards, without horizontal scrolling or cut-off content. Tablets and phones don't need to be supported.
- **Why:** A presenter shows the demos from a laptop, often on a projector. Decided by the product owner on 2026-12-21.
- **How we check:** Screenshots of each new screen at 1920 × 1080 and at 1366 × 768.
- **Status:** Implemented ([foundation evidence][foundation])
- **Enforced in:** `.github/instructions/frontend.instructions.md`

### HUB-020: Live and completed runs

- **Requirement:** Every demo offers **Run live** and **Explore a completed run**. The first processes the selected synthetic case now. The second opens at least one reviewed, read-only example from an actual completed run without new processing. The presenter can jump to the result, inspect the original inputs and each processing step, and trace findings back to their sources. Show where AI, rules and a person's review contributed. Label the example "Completed run · not live" throughout, including when changing language or perspective. A live failure shows an error in live mode. Only the presenter can choose to switch modes.
- **Navigation:** Choose a mode on the introduction, not inside an active run. Select a completed example by scenario, date and run identifier before opening its steps, even when there is only one. A live title identifies the current run without saving history. Going back within the hub, including to the catalog, preserves the tab's live work separately for each demo. Distinguish this from resetting a demo and signing out of the hub. Sign-out stays accessible outside the workflow actions.
- **Why:** A presenter with only a few minutes can show the outcome and explain how it was reached without waiting for processing.
- **How we check:** Check provenance and review. Run a synthetic case live. Block processing calls, verify a live failure stays live and return to the introduction. Choose a completed example, inspect its steps in either order and follow sources. Switch among all four languages and supported perspectives without losing the run or step. Use in-app and browser Back via the list, introduction and catalog, then resume live work unchanged. Live reset clears all cases of that demo and returns to its introduction. Reload or loss of access clears all demo state. Sign-out also ends the session.
- **Status:** Agreed ([implementation work](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/40))
- **Notes:** The examples are supplied demo material, not saved presenter sessions. No presenter identity, activity history, notes or user uploads are recorded (HUB-017). Presenter access, synthetic-data notices, sources and qualified review still apply. Distinguish scripted review actions from AI output and make live review available separately. See [decision 0011](decisions/0011-completed-runs.md).
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/frontend.instructions.md`, `.github/instructions/implementation.instructions.md`, `.github/instructions/synthetic-data.instructions.md`, `.github/instructions/use-cases.instructions.md`, `.github/skills/implement-use-case/SKILL.md`, `use-cases/_template.md`, `docs/implementation/_template.md`

### HUB-021: Guided presentations

- **Requirement:** A presenter unfamiliar with the domain can explain the problem, people, constraints and proposed workflow. A business section compares the current and proposed processes visually. A separate technical section explains how the solution works, with an architecture diagram that connects components and labels the data exchanged. It is available from the introduction and both modes without changing the run. Use consistent named stages across modes. Show who acts next, what happened and what remains unresolved, including when the workflow stops early.
- **Completion:** The final human step leads to a distinct end screen, not just a status change. Recap the business outcome, the actual AI and rule contributions and what people still decide. Use labelled service diagrams during processing and in the recap, with authorised Azure icons. Offer a way to inspect the result or start another scenario. Never mistake an unresolved stop or an intermediate handoff for completion.
- **Why:** A short customer meeting should not require specialist knowledge or a second slide deck. A business audience needs the process first; a technical audience can inspect how it works.
- **How we check:** Have a first-time presenter explain the process change and trace one input through the architecture. At each step identify the role, the operation and the next action without obsolete controls or invented progress. Contrast the final screen with an unresolved stop. Verify the recap matches the run, and inspect the result before starting another case. Test keyboard access, text alternatives, focus return and unchanged state after using the architecture view. Check single- and dual-role flows.
- **Notes:** Guide a role switch only when the scenario connects the roles. The presenter decides when to switch. A comparison may show shared evidence and labelled scripted references, never private work, unrelated records or restricted sources. Describe completed processing in the past tense; do not imply live activity.
- **Status:** Agreed ([shared presentation work](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/57))
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/frontend.instructions.md`, `.github/instructions/use-cases.instructions.md`, `.github/skills/frontend-design/SKILL.md`, `.github/skills/implement-use-case/SKILL.md`, `use-cases/_template.md`, `docs/implementation/_template.md`

## Access and security

### HUB-011: Named presenters only

- **Requirement:** Only people the hub owner has explicitly granted access can open the hub and call its APIs. They sign in with an account of the Microsoft Entra tenant the hub is deployed to, the demo tenant. At first, that is only the hub owner. Everyone else is refused, including accounts of the demo tenant without access, personal Microsoft accounts, and accounts of other organisations. There is no anonymous access and no shared account.
- **Why:** The hub is a Microsoft demo that a presenter shows to customers. It runs in a Microsoft-managed demo tenant, and registering an app in the Microsoft corporate tenant isn't possible. Decided by the product owner on 2026-12-21. It replaces the earlier wording "Microsoft employees only".
- **How we check:** The hub owner can sign in. An account of the demo tenant without access is refused. A request to the API without a valid sign-in, or from an account without access, is rejected.
- **Status:** Implemented ([foundation evidence][foundation])
- **Notes:** Customers see the demos through a presenter. To let a colleague present, the hub owner grants them access, for example by adding them as a user of the demo tenant. In the current demo tenant, adding users or inviting guests needs a tenant administrator or the Guest Inviter role. Letting customers use a demo themselves would need a change to this requirement. How sign-in is built is decided in [decision 0006](decisions/0006-sign-in-with-entra-id-and-user-assignment.md).
- **Enforced in:** `.github/copilot-instructions.md` (Non-negotiable rules), `.github/instructions/implementation.instructions.md`

### HUB-012: No secrets, identity-based access to Azure

- **Requirement:** No keys, connection strings, or other secrets appear in code, configuration, or infrastructure parameters. Services authenticate to Azure with Microsoft Entra ID: managed identities in Azure and the developer's own sign-in locally. Local key-based authentication is disabled on services that support it.
- **Why:** Keys leak, and the repository is public.
- **How we check:** GitHub secret scanning, and a review of the Bicep files for disabled local authentication and role assignments.
- **Status:** Implemented ([foundation evidence][foundation])
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/implementation.instructions.md`, `.github/instructions/infra.instructions.md`

## Azure and operations

### HUB-013: Reproducible deployment

- **Requirement:** All Azure resources are defined as code and can be deployed to a new, empty environment from configuration alone. The generated resource group name identifies the healthcare hub and distinguishes its environments. No Azure region or complete resource name is hard-coded.
- **Why:** Anyone on the team must be able to stand up their own copy of the hub for a presentation or for development.
- **How we check:** A deployment into a new environment succeeds without manual steps in the Azure portal. The group, regional deployment target and `azd` output agree on `rg-healthcare-hub-<suffix>`. Entra admin consent for sign-in is a separate tenant prerequisite, not an Azure resource deployment.
- **Status:** Implemented ([foundation evidence][foundation])
- **Notes:** Identifiers of the target environment, such as the subscription ID, the tenant ID, and the object IDs of presenters, are configuration too. They live in the local `azd` environment (`.azure/<environment>/.env`), which git ignores, and never in the repository.
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/infra.instructions.md`. Decision: [0001](decisions/0001-bicep-and-azd-for-infrastructure.md).

### HUB-014: Switzerland first

- **Requirement:** The hub's Azure resources run in the Switzerland North region, and requests to language models are processed in Switzerland. A service that isn't available in a Swiss region may run elsewhere only if the product owner agrees. The use case's implementation plan then names the service, the region, the data that leaves Switzerland, and why.
- **Why:** Where data is processed is one of the first questions Swiss hospitals and insurers ask. Even with synthetic data, the demos should show that the AI can run in Switzerland. Decided by the product owner on 2026-12-21.
- **How we check:** The deployed resources are in Switzerland North, and every model deployment uses a deployment type that processes data in its region. Any exception is listed in an implementation plan with the product owner's agreement.
- **Status:** Implemented ([foundation evidence][foundation])
- **Notes:** AI in the hub doesn't only mean language models. Where a use case needs classification, regression, or prediction, classical machine learning is welcome. Which models and services we use is decided in [decision 0005](decisions/0005-switzerland-north-and-ai-services.md).
- **Enforced in:** `.github/copilot-instructions.md` (Technical conventions), `.github/instructions/infra.instructions.md`

### HUB-015: Always available at low idle cost

- **Requirement:** The hub stays deployed, so a presenter can open it at any time without preparing a deployment. Its compute scales to zero when nobody uses it. The hub's Azure costs stay below CHF 1,000 per month, and a budget alert warns before that limit is reached.
- **Why:** Presenters need the demos at short notice, but most of the time nobody uses them. Decided by the product owner on 2026-12-21. The limit is a ceiling, and lower costs are better.
- **How we check:** The apps run with zero replicas when idle. A budget with an alert exists for the hub's resource group. The monthly costs in Microsoft Cost Management stay below the limit.
- **Status:** Implemented ([foundation evidence][foundation])
- **Notes:** The first request after an idle period takes a few seconds longer while the app starts, so open the hub shortly before a meeting.
- **Enforced in:** `.github/instructions/infra.instructions.md`

### HUB-019: Container builds without Docker Desktop

- **Requirement:** No hub workflow uses or requires Docker Desktop. Build deployment images in Azure whenever possible. Developers can build and test the frontend and backend without a local container runtime.
- **Why:** The development workflow must work on machines where Docker Desktop is not licensed for use.
- **How we check:** Build and deploy from a machine without a container runtime. Confirm the remote build and deployed image digest match. If the remote build is unavailable, report the failure without starting a local build. Pull request checks run on hosted runners without Azure access.
- **Status:** Implemented ([foundation evidence][foundation])
- **Notes:** [Decision 0009](decisions/0009-remote-container-builds.md) distinguishes deployment images from disposable CI images.
- **Enforced in:** `.github/copilot-instructions.md`, `.github/instructions/implementation.instructions.md`, `.github/instructions/infra.instructions.md`

## Open questions

Questions that may become requirements. Settle them with the product owner, at the latest during the hub foundation.

None at the moment. The questions on region, availability and cost, presenting devices, and usage data were answered on 2026-12-21 and became HUB-014 to HUB-017.
