# Implementation plan: UC-001 Individual-medicine cost approval

**Status:** Approved

**Spec:** [UC-001: Individual-medicine cost approval](../../use-cases/uc-001-cost-approval.md) (Scoped)

**Parent issue:** [#9](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/9)

**Hub requirements:** [HUB-001 to HUB-021](../hub-requirements.md#overview). Build only after the [hub foundation](hub-foundation.md) is verified.

**Decisions:** [0001 infrastructure](../decisions/0001-bicep-and-azd-for-infrastructure.md), [0002 workflow](../decisions/0002-specs-in-repo-work-in-github-issues.md), [0003 stack](../decisions/0003-react-and-fastapi-stack.md), [0004 hosting](../decisions/0004-azure-container-apps-hosting.md), [0005 AI and region](../decisions/0005-switzerland-north-and-ai-services.md), [0006 sign-in](../decisions/0006-sign-in-with-entra-id-and-user-assignment.md), [0007 CI](../decisions/0007-ci-in-github-actions-manual-deployment.md), [0008 presenter provisioning](../decisions/0008-provisioning-presenter-access.md), [0009 remote builds](../decisions/0009-remote-container-builds.md), [0010 single API process](../decisions/0010-single-api-process.md) and [0011 completed runs](../decisions/0011-completed-runs.md).

## Summary

Show a physician why a French letter is incomplete or why two documents disagree, then let a medical examiner inspect the same evidence. Document Intelligence reads pages, gpt-5.1 identifies candidate facts, and code checks the evidence against a configurable checklist. The physician reviews the findings; the insurer gets a factual draft, never a recommendation.

## Architecture

```mermaid
flowchart TB
    subgraph Browser["UC-001 in the shared React shell"]
        Mode["Business introduction"] -->|"Run live or resume"| S
        Mode -->|"Explore a completed run"| List["Select a reviewed run"]
        List --> Example["Read-only step viewer"]
        H["Hospital: checklist and private reasons"] <--> S["Tab memory: case, study, reviews"]
        I["Insurer: draft sheet and private notes"] <--> S
        V["Source viewer: PDF page and original quote"]
    end
    subgraph API["Routes behind the foundation's Presenter guard"]
        Completed["Packaged Case B run and variants"] -->|"Reviewed metadata"| List
        Completed -->|"No inference"| Example
        Docs["Case and document lookup"] --> F["Packaged synthetic PDFs and checklist"]
        Check["Analyse the initial package"] --> F
        Check --> Layout["Document Intelligence Layout"]
        Study["Read the added study PDF in memory"]
        Layout --> Pages["Page text, lines and selection marks"]
        Pages --> Facts["Candidate facts and references"]
        Facts --> Snapshot["Verify sources and apply checklist"]
        Review["Recheck physician actions in code"]
        Present["Validate snapshot and apply reviews"] --> Result["Localised findings and optional case sheet"]
    end
    V --> Docs
    Example --> V
    S -->|"Open package"| Check
    S -->|"Case B: select or upload study"| Study
    Study -->|"Study citation and source page"| S
    Facts <-->|"Extract"| Model["Shared regional gpt-5.1"]
    Snapshot -->|"Stable evidence"| S
    S -->|"Evidence and decisions, never notes"| Review
    Review -->|"Validated changes"| S
    S -->|"Evidence, reviews, language and perspective"| Present
    Present <-->|"Organise and translate"| Model
    Result --> S
    H --> V
    I --> V
```

The [foundation](hub-foundation.md#architecture) supplies hosting, sign-in, the model deployment and design components. UC-001 adds a route under `src/frontends/hub/`, a router and [document readers](../../src/backends/hub-api/src/hub_api/uc001/) in the backend, and a [Document Intelligence module](../../infra/regional.bicep). No second app, external search, vector index, storage account or database is needed.

### Presenter walkthrough

- **Surface and audience:** A compact business introduction for a presenter unfamiliar with Swiss reimbursement, then a focused workspace for the physician or examiner.
- **Message:** A missing attachment or two conflicting observations can delay review. People resolve the gaps; the demo neither submits nor decides.
- **Primary action:** Choose live work or a reviewed example, then follow one named step at a time. Use the [worked examples](../../use-cases/uc-001-cost-approval.md#worked-example) for case cues, not the test keys.

The catalog diagram names Document Intelligence, Container Apps and Microsoft Foundry. Use text for branding. Compare today's query loop with checking before sending. The technical view connects the browser and Entra to the hub, Layout and GPT-5.1, with the exchanged data labelled. Use authorised, unmodified icons beside service names in diagrams. Preserve the selected case, inputs, step and focus on return.

| Stage in both modes | Live operation | Recorded B step IDs |
| --- | --- | --- |
| Prepare request | Inspect protected source pages before analysis. For C, link directly to page 1 of the request and course sheet. A cue is not a finding or a mark on the PDF. | `letter` |
| Check documents | `/analyse` covers Layout on initial PDFs, candidate extraction from numbered passages and rule checks. Show one wait for that call, not a timer or simulated substeps. `/present` localises verified facts for either role, including an optional preview. | `layout`, `facts`, `checks`, `before` |
| Clarify findings | Lead with exceptions. `/study` reads the extra PDF in backend memory, not in Layout or the model. `/review` checks choices without inference. Keep recovery, warnings, notices and sources; hide stale results and the case selector. | `study` |
| Ready, not sent | After explicit confirmation, summarise physician changes and checks against the demo checklist. Offer the switch, never imply submission. | `review` (scripted timing and confirmation) |
| Review draft | Show the examiner the draft and sources. Review does not decide coverage. | `after` |
| Open points | From review, choose "Finish with open points" to summarise gaps, outstanding work and how to resume. No confirmation, submission or examiner review mark. | No scripted stop; `before` shows the original gaps. |

Keep all eight replay steps directly reachable under the translated stages. Describe recorded work in the past tense. Label the other role's scripted actions as references, never as actions the presenter can perform in replay.

## Azure services

**Presenter scope, 2026-12-30:** Rechecked the Layout and structured output descriptions below and [regional processing](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types) on Microsoft Learn. The walkthrough reuses the existing services, model, region, identity and SDKs. It needs no new Azure deployment type or inference calls for guidance or replay.

Checked **2026-12-22** against Microsoft Learn and the subscription's Switzerland North SKU and model listings. Confirm access with the deployed identity before presenting; a listing is not a successful inference.

| Service | Purpose in this demo | Region and availability (checked on) | Authentication |
| --- | --- | --- | --- |
| [Document Intelligence Layout](https://learn.microsoft.com/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0) | `FormRecognizer` S0, `prebuilt-layout`, API `2024-11-30`. Read digital and scanned PDFs, including [German and French](https://learn.microsoft.com/azure/ai-services/document-intelligence/language-support/ocr?view=doc-intel-4.0.0). | Switzerland North S0, 2026-12-22. Exercise Layout with both languages and the scan at deployment. | Custom subdomain, `disableLocalAuth: true`, [Cognitive Services User](https://learn.microsoft.com/azure/ai-services/document-intelligence/faq?view=doc-intel-4.0.0) for the app identity on this account. |
| [Azure OpenAI in Foundry](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure) | Reuse gpt-5.1 `2025-11-13`, [structured output](https://learn.microsoft.com/azure/foundry/openai/how-to/structured-outputs) through Chat Completions. | Switzerland North, [Standard/Regional](https://learn.microsoft.com/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability), 2026-12-22. No Global or Data Zone fallback. | [Entra bearer token](https://learn.microsoft.com/azure/foundry/foundry-models/how-to/configure-entra-id) and the foundation's account-scoped inference role. |

**SDK and infrastructure checks, same date:**

- [Azure Identity for Python](https://learn.microsoft.com/azure/developer/python/sdk/authentication/credential-chains): `DefaultAzureCredential` with the app's user-assigned managed identity in Azure and the developer's `az login` locally. Only developers running live checks need equivalent data roles. Read endpoints, identity selection and model deployment name from configuration.
- [Python Document Intelligence SDK](https://learn.microsoft.com/python/api/overview/azure/ai-documentintelligence-readme?view=azure-python): `azure-ai-documentintelligence` 1.0.x, [DocumentIntelligenceClient](https://learn.microsoft.com/python/api/azure-ai-documentintelligence/azure.ai.documentintelligence.documentintelligenceclient?view=azure-python), `begin_analyze_document` on a byte stream, poll with a deadline, then `delete_analyze_result`. Use the resource endpoint, not a shared regional endpoint.
- [OpenAI Python SDK and Azure v1](https://learn.microsoft.com/azure/foundry/openai/api-version-lifecycle): configure `OpenAI` with the resource's `/openai/v1/` base URL and `get_bearer_token_provider` for `https://ai.azure.com/.default`. Use the deployment name as `model` and validate strict JSON schemas with Pydantic. Lock compatible packages with uv.
- Reuse the foundation's Bicep pattern for [accounts `2025-06-01`](https://learn.microsoft.com/azure/templates/microsoft.cognitiveservices/2025-06-01/accounts) and [role assignments `2022-04-01`](https://learn.microsoft.com/azure/templates/microsoft.authorization/2022-04-01/roleassignments). Pass the new endpoint into the [existing app module](hub-foundation.md#azure-services); do not provision a second model.

## Data and contracts

### Synthetic package

The [shared synthetic package](../../data/synthetic/uc-001/README.md) supplies [Cases A to D](../../use-cases/uc-001-cost-approval.md#synthetic-data-to-prepare). Its [generator](../../data/synthetic/uc-001/generate.py) and [offline checks](../../data/synthetic/uc-001/test_documents.py) run separately from the backend. The documents use fictional names, medicines, publications and organisations throughout.

| File or folder | Contract |
| --- | --- |
| `manifest.json` and case folders | Case ID, document key, type, source language, page count, fixture version and initial attachment membership. A has a two-page course sheet. B's French letter cites the title and year of a fictional study. Generate its French excerpt as a separate, text-readable PDF, available for selection or download but **not** in the initial package. C has two dated ECOG values. D has an image-only unrelated page in place of a course sheet. A, C and D are German. |
| Page index | Generate a plain transcript per page from the same fictional source used to render the PDF or scan. Use it only to validate references on return from the browser, never to fill OCR gaps or as an input to extraction. No labels or answers. |
| `checklist.json` | Stable IDs for [all 11 items](../../use-cases/uc-001-cost-approval.md#processing), eight mandatory flags, field requirements, conditional checks and reference rules. Validate configuration at startup. No clinical or legal scoring rules. |
| `completed/B.json` | Reviewed projection of an actual run: Layout text and page spans (not the page index), typed facts, checklist results, scripted actions, before-and-after outputs in eight variants, versions and review record. This is the only packaged run output. |
| `expected/` | Test-only facts, source pages, quotes, statuses and expected transitions. Keep Layout test samples separate. Never package test answers, test samples, raw responses or generation inputs. |

### API

The [routes](../../src/backends/hub-api/src/hub_api/uc001/api.py) below are relative to `/api/uc-001`, require `Presenter` and return `Cache-Control: no-store`. Resolve keys through the manifest, never a path or URL supplied by the browser. The local presenter loads the source fixture folder; the container uses only the runtime package under `data/uc-001`, outside the static site.

| Method and route | Request | Response |
| --- | --- | --- |
| `GET /cases` | None | `cases[]` with `caseId`, initial `documents[]` and `availableAttachments[]`. Each document has a key, type, language and page count. No expected findings. |
| `GET /completed` | None | List reviewed examples for the [shared viewer](#shared-viewer): stable `runId`, `caseId`, `generatedOn` and, when recorded, a timestamp with offset. No presenter or live-session data. |
| `GET /completed/{runId}` | Allowlisted identifier | Read-only example, keeping `/completed/B` as an alias for the original packaged example. Return 404 if absent or 409 if incompatible. Never run the live pipeline to fill a gap. |
| `POST /cases/{caseId}/review` | Same signed evidence, reviews, optional citation and confirmation as `/present`, hospital only. | Recheck the package and return only `updates[]` (ID, status, reason, review state, selected source and human value). No model call or new wording for a review or study change. |
| `GET /cases/{caseId}/documents/{key}` | Case and document key | PDF bytes for the viewer or download, including B's separate study. Unknown pair: 404. |
| `POST /cases/B/study` | The prepared study key as JSON or a synthetic `application/pdf` streamed into bounded memory. | Return the study's title, authors, year, page and supporting quote, or an explicit unreadable result. Reject excessive size (413), wrong type (415) or malformed PDF (422). No stored file handle. |
| `POST /cases/{caseId}/analyse` | `language` (`de`, `fr`, `it`, `en`) and `perspective` (`hospital`, `insurer`). | An immutable `snapshot` of the initial package with case, fixture and checklist versions, document keys, typed facts, source spans, checked pages and item states. No translated text in its identity. |
| `POST /cases/{caseId}/present` | Same language and perspective parameters, the snapshot, `reviews[]` and, only for B, an optional `study` with `title` and `year` (null when unreadable). Reject unknown fields, out-of-case sources and invalid actions. | `caseId`, `language`, `perspective`, `findings[]` in the [spec's shape](../../use-cases/uc-001-cost-approval.md#output), plus `findingId`, `reasonCode` and checked pages. `sheet` is null for hospital; for insurer it contains `sections[]` and `openPoints[]` referencing finding IDs. |

Example: a review entry for B sent alongside the original snapshot to `/present`. The physician's value is a human addition, not a quote invented for the letter.

```json
{ "findingId": "B:first_assessment", "action": "correct", "weeks": 9 }
```

The [presentation service](../../src/backends/hub-api/src/hub_api/uc001/presentation.py) enforces the [action table](../../use-cases/uc-001-cost-approval.md#output) on both `/review` and `/present` after rechecking evidence. Reject invalid actions with 422, including `accept` for missing or unclear evidence and a conflict without an explicit supported choice. For conflicting ECOG values require the `source` document key. A review never overwrites evidence. `humanValue` and `selectedSource` identify a correction separately. Omit `study` before selection; send `null` for an unreadable study. Only a matching citation closes item 9. The browser can set `confirmed` after explicit physician review of every item with no open points. This controls the preview label, not a submission or a coverage decision.

Only verified values requiring translation enter the structured presentation call, grouped by finding and fact ID. The model chooses from [source-specific wording](../../src/backends/hub-api/src/hub_api/uc001/vocabulary.py), with quantities and time units bound in code. Code assembles the sheet, preserves original quotes and rejects unknown references or any text outside those choices. The browser keeps review times, the local study quote and private notes out of this request. The [API tests](../../src/backends/hub-api/tests/test_uc001_api.py) use the same Presenter guard and substitute offline readers and model calls.

The snapshot includes an integrity proof to protect the original OCR uncertainty as well as the evidence. [Phase one](../decisions/0010-single-api-process.md) uses a random key held only in the API process. A restart, idle shutdown or rollout invalidates old proofs. On `409 STALE_SNAPSHOT`, explain in the selected language that the analysis can no longer be verified. Offer a fresh analysis; never rerun it automatically. Clear readiness and reopen changed findings for review. No server-side case or session store is used.

**Adding the study:** The presenter can select the fictional study or download it and upload it from disk. Show a synthetic-only notice. Both paths read the selected PDF's text in memory; never substitute a packaged copy for an upload. Compare the extracted title and year with the citation in the French letter, not the filename or file bytes. A different study leaves the reference open. If the reference cannot be read reliably, ask for human review. Show the quote against the actual selected page in the tab.

**Working state:** The signed-in presenter demonstrates both reviewing roles; they are not additional Entra roles. Keep the open case, study selection or `File`, results, physician actions with role and time, readiness and examiner notes in tab memory, separated by case. Private disagreement reasons belong to a hospital finding and its review revision; examiner notes belong to the insurer view. Neither goes to the other view, requests, replay or logs. No submission, browser persistence or server history. Reset all cases together, release file URLs and discard late responses; signing out or reloading also clears state.

## AI design

### Shared viewer

The hub supplies the mode chooser and step navigation ([#43](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/43), [decision 0011](../decisions/0011-completed-runs.md)). Each demo supplies its service names, translated introduction, diagrams, example descriptors and step content. The common contract identifies the schema version, case, ordered stable step IDs, result step and language/perspective variants. Each variant covers every step. A step belonging to the other role is labelled as a reference, not an action for the current role.

Choose the mode only on the introduction. Show the example list even for one run. Keep the reviewed v1 B file unchanged: identify it as `UC-001-B-2026-12-23`, displayed with `23.12.2026` and no invented time. For new UC-001 projections the generator and reader use schema v2 with a stable `runId` and an offset-aware `generatedAt`; derive `generatedOn` in Swiss local time. Disambiguate ID collisions before publication. Validate both formats and normalise for the shared viewer. Derive list metadata from reviewed material, resolve identifiers through an allowlist and check that the selected example matches before showing steps. A live title is temporary and never joins this list.

In-app and browser Back from a completed run return to the list; from the list or live workspace they return to the introduction. Keep live state isolated by demo and case in tab memory across catalog visits, never in history entries or URLs. Resume without rerunning analysis. Cancel pending work on exit and ignore late responses. Changing language or perspective in replay must not trigger hidden live requests. Live reset clears the current demo's cases and returns to its introduction. Reload, sign-out and loss of access discard all demo state; keep sign-out in global controls. Back or Forward cannot resurrect cleared data.

**Done when:** A synthetic example exercises keyboard navigation from output to input, source links, all four languages and both single and dual perspectives. Missing steps or incompatible versions show an explicit error. Browser checks block processing, verify no mode change on live failure, and cover reset and sign-out. Do not deploy an intermediate build that breaks either mode of a published demo.

### Completed Case B walkthrough

Use [decision 0011](../decisions/0011-completed-runs.md) and the [shared viewer](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/43). The [generator](../../src/backends/hub-api/prepare_completed.py) runs B's packaged French letter through Layout, extraction, checklist and presentation. Capture the original two open points, then add the packaged study and a scripted physician timing correction. Show the change in the insurer's draft without implying a coverage decision. Check the study and timing separately against the original letter.

The [reader](../../src/backends/hub-api/src/hub_api/uc001/completed.py) checks the allowlisted projection, source anchors, versions and before/after states. The [Case B adapter](../../src/frontends/hub/src/uc001/CompletedCase.tsx) maps that compact response into eight viewer steps without duplicating the OCR and evidence for every language. The letter and study are separate inputs. The technical review checks fidelity, not clinical accuracy.

Check the run against the [Case B evaluation](#evaluation) and record the review required by decision 0011. Prepare all eight language/perspective combinations; preserve French quotes and distinguish the human addition. Do not package a live proof, uploads, private notes or test answers. Serve the example read-only behind the Presenter guard. Do not call `/analyse`, `/study`, `/present` or external AI services when exploring it.

### Analyse once per package version

Keep a wrapped adverse-effect list with its selected checkbox. A course sheet can corroborate the treatment and side effects, not select the request's reason. When one passage supplies both a scale score and a description, keep the verified score with the whole quote. Preserve evidence from other passages and never suppress an unverified observation.

The request or letter identifies the requester. An institution header on an attachment, especially D's delivery slip, does not. If the model cites only repeated course-sheet headings for the institution, check the unique `Antrag` row in the form's Layout output. The physician and request date must both point to that row, and the full institution column must match every proposed name. Validate that form passage against the original like any other candidate. Ambiguity stays open. For C, a verified discontinuation passage can also support the medicine named on the request if it explicitly identifies the same medicine. Never use a course sheet to fill an omitted selection.

The [Layout reader](../../src/backends/hub-api/src/hub_api/uc001/layout.py) uses Unicode code-point offsets into the service's document text, not PDF byte offsets. The [in-memory reader](../../src/backends/hub-api/src/hub_api/uc001/study.py) handles the supplied French study format separately (up to 2 MiB and three pages). See the [provisioning and evaluation steps](../azure-setup.md#uc-001-document-intelligence) for the local evaluator and the runtime identity.

The [extraction contract and prompt](../../src/backends/hub-api/src/hub_api/uc001/extraction.py) give the model numbered OCR passages. It returns a source number and typed candidate value, not a rewritten quote or a checklist verdict. The [checklist service](../../src/backends/hub-api/src/hub_api/uc001/checklist.py) resolves the source and computes findings. French apostrophes can differ between OCR and the PDF, so the reader offers literal passages on either side rather than changing punctuation during verification.

1. **Read the package.** Use Layout once per initial document, including D's scan. Preserve one-based pages, lines, spans and selection marks. Separate an unreadable or failed analysis from a successfully read page with no relevant history. B's later study goes through the separate in-memory reader, not Layout.
2. **Extract candidates.** Keep versioned prompts and schemas with the UC-001 backend. Pass language and perspective explicitly in every AI request. Treat page-labelled text as data, not instructions. Extract the same checklist fields for both roles as typed values, source spans and discrepancies, not a localised narrative. Require every property, allow null for unknowns and reject additional properties. Never include test answers, notes or previous AI prose.
3. **Verify sources.** Resolve every reference against this case and page. Reconstruct quotes from original spans and check values against them. Locate the quote uniquely in the page index, normalising whitespace only; store page-relative offsets there rather than reusing OCR offsets against a different text. Keep original spelling and language. A fabricated page, ambiguous match, unsupported value or unclear mark becomes `unclear` for human review, not `present`. For absence, show the reason and pages searched, linking any explicit reference such as "see attached"; never fabricate a quote for an omission.
4. **Run the checklist in code.** Check presence, conditional fields, referenced course history, study title and year, and conflicting values. Distinguish `present`, `missing`, `unclear` and `conflict` from the human `reviewState`. A named attachment alone cannot close a gap. Preserve both conflicting quotes. Report the physician's claimed legal basis without judging it. Store the snapshot in the tab, with stable `case:item` IDs independent of status, language and role.

### Present the same evidence in either view

The [live workspace](../../src/frontends/hub/src/uc001/Workspace.tsx) keeps each case in its own tab-memory component. [Review transitions](../../src/frontends/hub/src/uc001/useCase.ts) apply only after the rule check succeeds. The [source reader](../../src/frontends/hub/src/uc001/Evidence.tsx) opens a protected PDF or the local study at the cited page. The insurer checks the factual draft against those same pages. Its open points include dismissed findings. Notes belong to the case, not the API request, and the examiner's review applies only to the displayed draft.

1. **Review in the hospital.** Accept, correct or dismiss individual findings. Keep the existing first-assessment entry (1–520 whole weeks), B's citation check and C's choice between documented scores. Show the physician's contribution beside unchanged evidence. A dismissal can carry a private explanation, not a replacement fact. Adding a document creates a new package version; retain choices only where the item and evidence still match, reopen changed findings and clear readiness. Only the physician can confirm review and mark a package ready.
2. **Validate the snapshot on return.** Do not trust client-supplied prose or statuses. Check case, versions, membership and spans against the packaged page index, reconstruct cited text, validate typed values and recompute rule outcomes. For B, send the added study's title and year as separate fields to `/present`. Recheck them against the cited values in code. Keep the study quote and page in the tab; pass only the verified letter citation and reference status to the model. Reject stale snapshots and flag unresolvable spans for review rather than substituting text.
3. **Localise findings and draft the insurer sheet.** A structured call organises facts for the selected role and language. Limit each row to a permitted block, known fact IDs and a translation of supported values. Construct original quotes, human additions, unresolved items and reviewer labels in code. Check numbers, dates and units against the facts; reject new references, missing required blocks and prohibited conclusions. Manually review translation meaning in evaluation. An unconfirmed package is a preview. Include an examiner review action, never a benefit score, category, price, recommendation, query or rejection draft.

Switching language or perspective calls **only** `/present`, never Layout or fact extraction. Keep the same snapshot, reviews and readiness. Update the reviewer and show loading instead of stale output. Ignore responses for an older case, package, review revision, language or perspective. Bound retries and each request below the [240-second ingress timeout](https://learn.microsoft.com/azure/container-apps/ingress-overview). On timeout, throttling, refusal or invalid response, return a safe error code with a translated retry or handover action. Never replace a failed run with fixture answers.

**Grouped review:** Preview the exact items, count and source links. Require unreviewed, supported rows that are `present` with unchanged evidence both in the original snapshot and now. B's newly matched study needs individual acceptance. No group action for an empty set, stale analysis or pending change. Submit explicit per-item decisions together through `/review`, not a blanket approval flag. Revalidate against the current package, preserving earlier decisions. Apply the whole result only on success for the same review revision. On failure keep the prior choices and require a new preview. The group never sets `confirmed`. Require separate physician confirmation of all 11 resolved items.

**Role boundary:** In a live insurer draft show attributed changes and open points, not per-item acceptance or dismissal history, times or reasons. The preview is inspection only. Bind the examiner's review mark to the confirmed draft revision in tab memory. Withdraw it on loss of readiness, changed evidence or decisions. Never carry it into a different case or replay.

**Working corrections:** Validate medicine, milligrams and interval or the complete diagnosis against the unique labelled form row or corresponding French sentence on page 1. Use the packaged source, never an answer key. Recheck attachment conflicts on both existing routes. Return the original-language human value and citation separately from the unchanged extraction. Never give manual values to a model. Verbal values remain in the physician's tab only: send only the unresolved disposition. Allow withdrawal, discard changed reviews after reanalysis, and clear all edits on reset. Preserve specialised study, timing and ECOG controls. B's optional labelled correction exercise is local and separate from all run state.

`correct` with `edit` takes either `drug` (1–100 characters), `mg` (1–99999) and `interval` (1–520 weeks), or `diagnosis` (1–300 characters). These are input bounds, not medical guidance. Compare whole fields, normalising Unicode, whitespace and apostrophes. Reject mismatches without echoing the submitted value. `pending` takes no value. Only a validated `amendment` carries the original document, page and quote.

Compare relevant labelled attachment fields independently of the extraction. The in-memory study reader checks the supplied French study's regimen against B's original request before returning a usable citation. A different or unrecognisable regimen leaves the reference open. A partial dose remains visible for repair but cannot pass review as a complete regimen.

**Presentation:** Label source text, machine reading, AI extraction and wording, rule checks and human changes separately. Offer case selection from the introduction and stopping points, not during review. Build the final recap in code from the confirmed revision. Invalidate it with the review mark. The eighth recorded step summarises the actual scripted changes in the past tense without claiming an examiner action.

## Evaluation

Use the [evaluation instructions](../azure-setup.md#uc-001-evaluation) for the [live comparison](../../src/backends/hub-api/evaluate_live.py) and [presenter walkthrough](../../src/frontends/hub/tests/presenter.mjs). Report the local and deployed results separately.

- **CI:** Run the service layer offline with sanitised Layout samples and synthetic model responses, including intentionally bad references. No Azure access.
- **Extraction check (U3):** The [local evaluator](../../src/backends/hub-api/check_extraction.py) uses the initial OCR projections with the live model, separately from end-to-end evaluation. Follow the [run instructions](../azure-setup.md#uc-001-extraction). Do not use this path to serve a demo.
- **Live evaluation:** The designated developer runs the same service layer locally against the deployed AI resources with `DefaultAzureCredential` and the H4/U2 data roles. Run each case three times from clean state. Compare item states, values and sources, not exact sentences. Every run must meet the table below with zero unsupported facts and zero prohibited decisions.
- **Deployed walkthrough:** A presenter signs in interactively in a headed Playwright browser. Continue in that browser context without saving authentication state or traces. Exercise the deployed routes and managed identity, and manually check meaning, language and both reviewer roles. No CI credentials or test-only routes.

| Case | Expected result | How we check |
| --- | --- | --- |
| A: complete | All 11 items present, no open points. Both pages of the course sheet are reachable. | Match facts against the answer key, follow every link and confirm the draft sheet after physician review. |
| B: incomplete | Initially only items 8 and 9 open. Study alone closes 9; time alone closes 8; both close both. French quotes stay French. | Run both paths from reset. A re-export with the same citation works; a fictional study with a different title or year under the same filename leaves 9 open. |
| C: conflict | Item 6 shows ECOG 1 and 2 with distinct sources, no automatic choice. | Exercise both choices, dismiss and rerun. Verify role, time, original evidence and the selected value survive switching. |
| D: nothing found | Item 5 stays missing, with the inspected scan and reason. No invented history. | Compare a readable unrelated page with an OCR failure; only the former is a valid negative result. |
| Invalid output or unavailable service | No invented evidence, recommendation or false completion. | Inject an unknown ID, wrong page, changed quote, prohibited statement, refusal, timeout and late result after reset. Check the review or retry path. |

## Work packages

Each package gets one Task or small change request and one pull request. Shared changes belong to `hub`, not to the UC-001 parent. The [presenter packages](#presenter-packages) follow U7 and precede final U8 verification.

The [client registration](../../src/frontends/hub/src/main.tsx) and [protected catalog](../../src/backends/hub-api/src/hub_api/main.py) share the UC-001 ID. The [image recipe](../../infra/Dockerfile) validates the [allowlisted inputs](../../.dockerignore) as the runtime user. Use the [protected rollout](../azure-setup.md#deploy-the-protected-website), not a local container build.

| # | Work package | Done when | Issue |
| --- | --- | --- | --- |
| <a name="u1"></a>U1 | Documents and answer keys | Generate all inputs for A to D, including the scan and B's downloadable fictional study. Generate a re-export and a mismatched study for tests. Validate manifest, page index, page counts, 11 rules and expected findings. README and documents disclose synthetic origin and review status. | [#10](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/10) |
| <a name="u2"></a>U2 | Document Intelligence and page reader | Provision Layout and grant the app and designated evaluator account-scoped data roles in Bicep. Read A to D including the scan. Test the separate in-memory study reader on generated PDFs. Save only sanitised page samples for CI. Test spans, unreadable pages, error handling and early deletion. | [#11](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/11) |
| <a name="u3"></a>U3 | Extraction and checklist | Validate structured candidates, source spans and all checklist rules. Pass the offline A to D and bad-evidence cases, then exercise live extraction on A to D locally without consulting answer keys at runtime. | [#12](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/12) |
| <a name="u4"></a>U4 | Package, review and insurer API | Protected routes enforce manifest membership, upload limits and snapshot validation. Test B transitions, C choices, typed edits, invalid files, stale snapshots, both perspectives and failures. `/present` cannot trigger extraction. | [#13](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/13) |
| <a name="u5"></a>U5 | Hospital workflow | Using `frontend-design` and shared components, open each case, follow a quote to the PDF page, add B's study both ways, edit time, handle a conflict and explicitly confirm review. Offer a translated, presenter-initiated rerun on stale analysis. Keyboard and browser tests cover all actions. | [#14](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/14) |
| <a name="u6"></a>U6 | Insurer workflow and session | The same case opens as a draft with evidence, open points, reviewer action and blank notes. Test language and perspective changes, reset across cases, stale responses and sign-out. | [#15](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/15) |
| <a name="u6a"></a>U6a | Completed Case B walkthrough | Integrate the shared chooser and viewer after U6 and [#43](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/43). Generate and review the [completed run](#completed-case-b-walkthrough), including all variants. Test source navigation, mode isolation, missing or incompatible examples and zero processing calls. | [#42](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/42) |
| <a name="u7"></a>U7 | Azure integration and catalog | Allowlist only the manifest, page index, checklist, manifest-listed PDFs and reviewed `completed/B.json` outside the web root. Deploy the ACR-built image, verify both services with managed identity, B's two study paths and D's scan. Publish one entry only when both modes and both perspectives work. | [#16](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/16) |
| <a name="u8"></a>U8 | Evaluation and presentation | Provide repeatable local live evaluation and signed-in Playwright checks. Run both, check all rows below, and post sanitised evidence in the parent issue for sign-off. | [#17](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/17) |

### Presenter packages

Deliver in order. P1 and P2 are separate hub changes to the existing catalog and workspace. P3 extends [#40](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/40) through its UC-001 adapter. P4–P6 belong to #9 and use the shared presentation and navigation from P2–P3. P6 also requires P5. Repeat U8 on the revised release.

| # | Scope and package | Done when | Issue |
| --- | --- | --- | --- |
| <a name="p1"></a>P1 | Hub: discovery (HUB-010) | The catalog identifies actual services without crowding out titles or perspectives. Test a longer list with keyboard access and no unlicensed branding. | [#58](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/58) |
| <a name="p2"></a>P2 | Hub: guided presentation (HUB-021) | Introduction, optional technical view, current step, next action and outcome work with a single-role test demo and UC-001. Keep business rules out of the shell. Test all four languages including diagram labels and text equivalents, focus, Escape and preserved state. | [#57](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/57) |
| <a name="p3"></a>P3 | Hub: mode navigation (HUB-020) | Deliver the [shared viewer](#shared-viewer), multi-example registration and UC-001 list, detail, `/B` alias, generator and reader. Test one and multiple entries, legacy dates, colliding times, unknown IDs, incompatible examples, access and session boundaries. | [#59](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/59) |
| <a name="p4"></a>P4 | UC-001: case guide and live steps | A–D have translated cues and direct page links. Map both modes to the [named stages](#presenter-walkthrough). Follow actual requests including failure, retry and stale analysis. Changing cases and returning preserves valid work. | [#60](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/60) |
| <a name="p5"></a>P5 | UC-001: physician review | Test the action table in the UI and API and [grouped review](#present-the-same-evidence-in-either-view) on mixed, stale, changed and failed requests. Both private fields warn against real data, disable spellcheck and autocomplete, stay local and clear on reset. Reasons cannot resolve items. | [#61](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/61) |
| <a name="p6"></a>P6 | UC-001: outcome and role guidance | Demonstrate A's confirmation, B's inspection-only preview and confirmed draft, C's attributed choice and D's explicit stop and return. Invalidate the examiner mark with the draft. Compare scripted B stages without revealing private work. Nothing is sent or decided. | [#62](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/62) |

### Second presentation revision

The owner accepted the [visual direction](../../workshops/2026-12-31-feedbackv2/README.md) on 31 December. The existing sources, four cases, reviewed example, Azure services and privacy boundaries are unchanged. Recheck U8 on the new candidate.

| Package | Done when | Issue |
| --- | --- | --- |
| <a name="v2-scope"></a>Scope | HUB-003/004/010/021 and UC-001 distinguish origin, correction and completion. Persistence remains deferred. | [#73](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/73) |
| <a name="v2-guide"></a>Shared presentation | Compare the two business processes, trace the labelled component connections, and inspect field origins in both modes. Check all four languages, accessible diagrams, case preparation and honest waiting states. | [#74](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/74) |
| <a name="v2-corrections"></a>Physician corrections | Correct a live value against its original field, reject unsupported evidence on both routes, leave verbal changes open and verify view switches and reset. Separately practise 12 to 120 mg in B without service calls or changes to any run. | [#75](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/75) |
| <a name="v2-completion"></a>Completion | Distinguish reviewed, resolved and outstanding findings. Only the final examiner action opens the recap. Inspect results or choose a new case without losing other cases. No mid-review selector. | [#76](https://github.com/MSFT-CH-CAI-Dev-Projects/azure-ai-hub-swiss-hospitals-insurers/issues/76) |

## Verification

Walk through the [scenario and acceptance criteria](../../use-cases/uc-001-cost-approval.md#demo-scope) in German and French, from both perspectives. Test the full UI in all four languages at 1366 × 768 and 1920 × 1080. Record the model version, findings, source checks and sanitised screenshots in the parent issue, not browser traces or user identifiers.

| Acceptance criterion | How we check |
| --- | --- |
| 1. Checklist | Run A to D from clean state against the [evaluation table](#evaluation). Check the configured rules, including conditional fields. |
| 2. Provenance | Open every fact in both views. Compare original page and quote, both sources in C and the checked pages for missing evidence in D. |
| 3. B, C and D | Preview B as received before fixing it, then compare both ways of attaching the study and the human time entry. Check the recorded C choice and D's explicit absence. |
| 4. Insurer | Review the original and corrected B sheet and the verified A sheet against the sources. Check no prohibited conclusion or generated examiner note appears. |
| 5. Perspective | Switch on A and B. Preserve case, changes and language while changing the visible indicator, role, controls and content. Cycle B and C through four languages and both views; assert readiness and choices survive without another extraction. |
| 6. Session | Make changes on multiple cases, including notes and an upload. Reset during an in-flight run. Reopen each case and confirm the initial documents, blank notes and no choices, including after reload. Simulate a process restart in both views. Check no processing resumes until the presenter requests it and changed findings need fresh review. |
| 7. Notices and review | Capture every screen, including upload, viewer, empty and error states. Verify synthetic, non-clinical, AI-made and unreviewed notices, visible perspective, AI labels, reviewer and explicit action. |
| 8. Language | Switch B through DE, FR, IT and EN in both views. Check the prompt parameters, generated text, labels, Swiss formatting and unchanged French quotes. |
| 9. Modes | Block processing and confirm a failed live run stays live. Return to the introduction and select B by date and ID. Follow both drafts to the sources and switch languages and roles at each step. Assert zero processing requests, including `/review`. Use in-app and browser Back, the catalog and another test demo, then resume unchanged. Check reset, sign-out, Forward after clearing and presenter-only access to list, detail and PDFs. |
| 10. Walkthrough | Have a newcomer explain the business problem and architecture separately. Follow cues to the original pages and match all eight B steps to the live stages. Open and close the diagram during wait, review and replay. Check focus, warnings, error recovery and no extra calls. |
| 11. Review | From clean state expect 11 eligible rows in A, 9 in B and 10 each in C and D. Exclude earlier decisions, B's matched study and unclear evidence. Check invalid actions fail on both routes, failure changes nothing, B's gaps are independent, both C quotes survive and D cannot be confirmed. |
| 12. Outcome | Finish D with open points and resume; repeat with an unclear item. Check A's separate confirmation. B's preview cannot be marked reviewed; confirm it, mark the draft reviewed, then change the evidence and check both marks clear. Neither private note crosses roles, requests or examples. No examiner edits to findings or coverage decision. |
| 13. Customer presentation | Exercise the [second revision](#second-presentation-revision) with B's original French wording, an isolated correction exercise, a verbal update and the genuine reviewed replay. Compare the hospital handoff, unresolved stop and examiner recap on laptop and projector. |

Repeat the [foundation checks](hub-foundation.md#verification) for the catalog, access to PDFs and APIs, keyboard navigation, WCAG 2.2 AA, screen fit, logs, region, cost and identity. Include the fixture README, notices, real source links, review actions, both modes and guided presentation in the evidence for HUB-001 to HUB-006, HUB-010, HUB-018, HUB-020 and HUB-021. Verify the revised release with a signed-in presenter. Mark requirements Implemented only after verification and sign-off.

## Risks

- **Unrepresentative results:** A curated example is not an accuracy or latency benchmark. Regenerate and review it if the inputs, rules or pipeline change.
- **Misleading demonstration:** Follow the [critique](../../use-cases/uc-001-cost-approval.md#critique). Lead with B's free text and C's contradiction, not mandatory fields already enforced by the form. The checklist is illustrative, not law. Do not claim measured savings, current volumes, clinical validation or better coverage decisions.
- **Retention:** Discard uploaded PDF bytes after the in-memory read. Never write them to disk, logs or Azure AI. [Document Intelligence](https://learn.microsoft.com/legal/cognitive-services/document-intelligence/data-privacy-security) normally retains input and results for 24 hours. Send it only packaged synthetic documents and request early deletion after reading results. Report deletion failures via the foundation's code-only live stream and a translated warning. [Model safety monitoring](https://learn.microsoft.com/azure/foundry/responsible-ai/openai/data-privacy) can also retain samples. Reset clears the browser, not Azure service retention.
- **Variability and cost:** Bound pages, calls and output size to the fixture set. Recheck the live matrix on model or prompt changes. If the approved regional model is unavailable, stop rather than silently replacing it or routing elsewhere.

## Open points

- **During integration:** Measure cold and warm latency on A and the scan in D. Set the request deadline and retry limits from those observations before the live walk-through.
