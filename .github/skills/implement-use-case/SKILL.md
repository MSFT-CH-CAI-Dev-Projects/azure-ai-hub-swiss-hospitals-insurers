---
name: implement-use-case
description: Take a finished use case spec of the Swiss Healthcare Azure AI Demo Hub through the readiness check, implementation plan, GitHub issues, build, and verification, and set up the shared hub foundation before the first demo. Use when the user asks what comes after a spec, or wants to scope, plan, start, continue, verify, or finish the implementation of a use case or the hub foundation.
---

# Implement a use case

A use case goes through five stages, each ending in something concrete. Stages marked ✋ end with the user's sign-off: stop, show what you have, and wait. Never skip a stage or a sign-off. The rule behind it is in decision 0002 (`docs/decisions/0002-specs-in-repo-work-in-github-issues.md`): files in the repository record what is true, issues track the work, and we link instead of copying.

```mermaid
flowchart LR
    S0["0. Hub foundation<br/>(first time only)"] --> S1["1. Readiness check ✋<br/>spec Draft → Scoped"]
    S1 --> S2["2. Plan ✋<br/>docs/implementation/"]
    S2 --> S3["3. Issues<br/>Feature + Tasks"]
    S3 --> S4["4. Build<br/>one PR per Task"]
    S4 --> S5["5. Verify and close ✋<br/>spec Implemented"]
```

## Find the current stage

Read the spec, `docs/hub-requirements.md`, the decision log in `docs/decisions/README.md`, and the plan in `docs/implementation/` if one exists. The plan's Parent issue line names the parent issue, and its sub-issues are the work still to do (`gh api repos/{owner}/{repo}/issues/<parent>/sub_issues --jq '.[] | [.number, .state, .title]'`), together with open Bug issues linked from it. Ignore other issues with the same scope label, such as change requests. Then continue at the first stage that isn't finished:

| What you find | Continue at |
| --- | --- |
| Spec status Implemented | Nothing to implement. Behaviour changes go through the `change-request` skill. |
| Spec status Retired | Stop and tell the user. |
| `docs/implementation/hub-foundation.md` is missing or isn't Implemented | Stage 0. The readiness check and plan for the first use case can run in parallel, but its build needs the foundation. |
| Spec status Draft | Stage 1 |
| Spec Scoped, no Approved plan | Stage 2 |
| Plan Approved, no parent issue | Stage 3 |
| Open sub-issues or linked bugs | Stage 4 |
| All sub-issues and linked bugs closed | Stage 5 |

Tell the user which stage you're at and what it involves before you start.

## Stage 0: Hub foundation (once, before the first demo)

Every demo needs the same shared base: the hub app, sign-in, and infrastructure. Build it once, as its own piece of work with the `hub` label.

1. **Settle open hub questions.** Go through the Open questions in `docs/hub-requirements.md` with the user, at least region and hosting. Turn the answers into requirements with the `hub-requirement` skill.
2. **Decide the foundations.** Write decision records in `docs/decisions/` for the frontend and backend stack, hosting, Azure region, sign-in (meeting HUB-011), and continuous integration. Check current Azure options on Microsoft Learn. Propose each to the user and set it to Accepted once agreed.
3. **Plan.** Write `docs/implementation/hub-foundation.md` from the plan template, with the hub requirements in place of a spec. Typical work packages:
   - the app shell, built with the `frontend-design` skill: landing page (HUB-010), language switch (HUB-005), perspective indicator and switch (HUB-006), synthetic data notice (HUB-002), and design tokens and components (HUB-007, HUB-008, HUB-009, HUB-016);
   - sign-in (HUB-011);
   - the infrastructure baseline and Azure-side container builds without Docker Desktop (HUB-012 to HUB-015, HUB-019);
   - continuous integration that builds, tests, and lints every pull request.

   Get the user's approval, as in stage 2.
4. **Issues, build, verify.** Follow stages 3 to 5 with these differences:
   - The parent issue is "Hub foundation", and every issue gets the `hub` label. Branches are named `hub/short-task-name`.
   - There is no spec and no catalog row. Link the parent issue from the plan only.
   - In stage 5, check the "How we check" of each hub requirement in the plan instead of a spec's acceptance criteria. Then set the plan and those requirements to Implemented, with a link to the evidence in the parent issue.
5. **Record the commands.** Add the verified build, run, and test commands to the Stack line of `.github/copilot-instructions.md`. Update the instructions in `.github/instructions/` with any new convention.

## Stage 1: Readiness check ✋ (spec Draft → Scoped)

Check the spec against this list and show the user a table with one row per check: passed, or the gap and a proposed fix.

| Check | Passes when |
| --- | --- |
| Open questions | Each is answered in the spec, or the user accepts a stated assumption for the demo. None of them could change what the demo shows. |
| Acceptance criteria | Each can be observed with synthetic inputs. Include source links, visible perspective, synthetic data notice, selected language, "Run live" and "Explore a completed run" (HUB-020). |
| Synthetic cases | "Synthetic data to prepare" lists every case, including a handover or no finding, and names a completed example with inputs, processing steps, sources and results. |
| Presenter walkthrough | The process comparison, technical diagram and sample end screen let a newcomer explain the problem, responsible roles, origin of each value, actual processing and remaining decisions. An unresolved stop looks different from completion (HUB-003, HUB-004, HUB-021). |
| Azure | A quick Microsoft Learn check finds no blocker for the candidate building blocks, or the user accepts the gap. The detailed check happens in stage 2. |
| Hub dependencies | The hub requirements the demo depends on are Agreed or Implemented, and the decisions are Accepted, for example sign-in and region. |
| Critique | No point makes the demo misleading. Each point is handled in the spec or noted as a risk for the plan. |

Fix the gaps in the spec directly, together with the user. Once the user agrees, set the status to Scoped and update the catalog row in `use-cases/README.md`.

## Stage 2: Implementation plan ✋

1. Copy `docs/implementation/_template.md` to `docs/implementation/uc-NNN-short-name.md`, using the spec's file name. Link the spec instead of repeating it.
2. Fill in each section. Check every Azure service, model, SDK, and Bicep resource against current Microsoft Learn documentation, using the Microsoft Learn MCP server or the Azure skills, and record what you checked and when. Confirm that each service is available in the hub's region.
3. Write a decision record for any choice that affects more than this use case. Keep choices that only affect this demo in the plan.
4. Cut the work into packages that each fit in one pull request, usually in this order: fixtures, AI pipeline and backend, frontend, infrastructure and deployment, verification. Each package has a "Done when" that someone can check. Separate shared presentation patterns from the services, steps, review rules and outputs supplied by the demo. Include a short completed-run walkthrough, a live walkthrough and an exception path.
5. Ask a rubber-duck agent to review the plan against the spec, the hub requirements, and the decisions. Apply its valid feedback.
6. Show the plan to the user. Once they approve it, set the plan to Approved, add it to the table in `docs/implementation/README.md`, and link it from the spec's Implementation links.

## Stage 3: Issues

The repository is public. Issues must not contain customer names, internal information, or real data.

1. Make sure the scope label exists (`gh label list`). If it doesn't, create it with `gh label create uc-NNN --color 1D76DB --description "UC-NNN: Title"`.
2. Create the parent issue:
   - Command: `gh issue create --type Feature --label uc-NNN --title "Implement UC-NNN: Title" --body-file <file>`.
   - Body: links to the spec and the plan, and a note that the verification evidence will be posted as a comment.
3. Create one Task sub-issue per work package:
   - Command: `gh issue create --type Task --parent <parent number> --label uc-NNN --title "UC-NNN: Work package" --body-file <file>`.
   - Body: a link to the package's row in the plan. The plan's "Done when" stays the only version; don't copy it into the issue.
4. Write the issue numbers into the plan's Parent issue line and Work packages table, and add the parent issue to the spec's Implementation links.

## Stage 4: Build

Work through the Task issues in the plan's order, one at a time:

1. Create a branch `uc-NNN/short-task-name` from `main`.
2. Implement the package. Follow the instructions in `.github/instructions/`, use the `frontend-design` skill for any UI, and check Azure SDK usage on Microsoft Learn.
3. Add tests or an evaluation for what the package introduces, and run them.
4. Open a pull request using the pull request template, with `Closes #<task number>`. For UI changes, add screenshots, taken with Playwright when it is available, in German and one other language, from each perspective.
5. Follow [pull request review](#pull-request-review) before moving to the next task.

While building:

- **The spec turns out to be wrong or incomplete.** Stop and discuss it with the user. With their agreement, edit the spec directly. It is still Scoped, so no change request is needed. Never quietly build something different from the spec.
- **The spec changes after the readiness check**, during the build or for any other reason, such as a workshop extension. Repeat the readiness checks the change affects, update the affected plan sections, and ask the user to approve them again. Then add, change, or close the affected Task issues. Do this in the same pull request as the spec change where possible.
- **A presenter provides feedback during verification.** Use `triage-demo-feedback`. Keep final verification open, identify affected evidence and repeat those checks on the revised build. Do not treat agreement on feedback as acceptance of the product.
- **A new need applies to the whole hub.** Add it with the `hub-requirement` skill.
- **Something should wait.** Note it in the parent issue, or in `backlog/` if it's for much later.

### Pull request review

If the product owner has delegated routine merges for the current work, continue without asking for approval on each PR within the approved plan. Otherwise ask the owner to review and merge. This procedure is not itself permission to merge.

1. Have a separate review agent or human review the PR diff against the linked task, spec and plan. Address findings, rerun affected checks and get material revisions reviewed again. Record the review outcome and evidence on the PR.
2. Stop for an important decision or unresolved risk, such as a scope or architecture change, new access or data handling, unexpected cost, or a destructive operation. Explain the trade-off and recommend a course of action. Delegation does not replace readiness, plan or final verification sign-off.
3. Before merging, verify the final commit, target branch, passing CI, resolved feedback and all required GitHub approvals. An AI assessment is not a formal GitHub approval. Never self-approve, impersonate a reviewer or bypass protections. If the commit changes, recheck it.
4. Merge through the repository's normal process, confirm the change landed and the linked task closed, then continue in plan order. Merge permission alone does not authorise deployment or access changes. For a user-facing review milestone, follow the separate owner instruction below.

### Azure review handoff

The owner reviews working software in the existing protected Azure hub. This applies to complete demo changes, shared UI and fixes after feedback. Unless the owner asks to wait or work locally only, perform the routine code-only rollout without asking for another deployment confirmation. Do not deploy a partial package, planning-only work or each intermediate merge.

1. Verify a clean, approved `main` revision, passing CI, the applicable release checks and the intended existing environment. Use the owner's normal deployment context, not GitHub Actions. Keep [decision 0007](../../../docs/decisions/0007-ci-in-github-actions-manual-deployment.md) and the [protected rollout](../../../docs/azure-setup.md#deploy-the-protected-website). Stop for unexpected cost, provisioning, access changes, a target mismatch or a destructive action.
2. Run `azd deploy hub --preview --no-prompt` and inspect the preview. If it matches, run `azd deploy hub --no-prompt`. Let the hooks build remotely, verify internal staging and promote. Never bypass a failed gate or manually open ingress.
3. Verify the ready revision, deployed image digest, traffic, HTTPS and [sign-in challenge](../../../docs/azure-setup.md#verify-access-after-deployment). If blocked, report what is actually running and the blocker; do not present a local build or the previous revision as ready.
4. Give the owner the verified external Container Apps URL or direct demo link in private chat and a short list of what to try. Do not publish the host or sign-in details in the repository or on GitHub. Local checks and screenshots support engineering review; the owner should not need a local server or an SSH tunnel. Deployment and signed-out checks do not establish signed-in acceptance.

## Stage 5: Verify and close ✋

1. Run the applicable checks, then complete the [Azure review handoff](#azure-review-handoff) before requesting presenter testing. Reuse an already verified deployment of the same build.
2. Walk through the spec's scenario. Check each acceptance criterion and the hub requirements that apply, in German and one other language and from each perspective the spec supports. Before publication, verify both modes (HUB-020): navigate the completed example in all four languages with processing calls blocked, and confirm a live failure never substitutes the example.
3. Check the presenter can explain who acts next, which service or rule ran, what remains unresolved and what was not submitted. Check architecture, example selection, session boundaries and perspective-specific visibility. Post a verification comment in the parent issue: a table of criterion, result and evidence (screenshots or test output). Distinguish offline, live and signed-in results.
4. If a criterion fails, open a Task or Bug issue and fix it first. Don't weaken a criterion without the user's agreement.
5. Ask the user to sign off. Then, in one pull request:
   - Set the spec's status to Implemented and link the frontend, backend, infrastructure, fixtures, plan, and parent issue in its Implementation links.
   - Update the catalog row in `use-cases/README.md`.
   - Set the plan's status to Implemented and update its row in `docs/implementation/README.md`.
   - Set each hub requirement this work fulfils for the first time to Implemented, with a link to the evidence.
   - Update `docs/` and `docs/diagrams/` if the architecture changed.
6. Close the parent issue.

From now on, behaviour changes to this use case need a change request. Use the `change-request` skill.
