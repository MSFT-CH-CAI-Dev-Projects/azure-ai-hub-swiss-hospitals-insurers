# Hub design system

The [H3 brief](implementation/hub-foundation.md#h3-design-brief) separates the showcase from the workspace. Both use the [shared tokens](../src/frontends/hub/src/tokens.css) and [components](../src/frontends/hub/src/components.tsx). Keep demo copy in translation resources, not in CSS or components.

## Showcase

Use the Swiss cross as the home mark, one red eyebrow, a two-line headline and the repository's alpine hospital photograph. The catalog is a list, not a grid of promotional tiles. Each row names the demo, describes the task and shows its supported perspectives. A valid empty list, a loading request, a failure and denied access are different states. Do not show unreleased demos.

Set `services` on each registration to the actual Azure service names from its plan. The catalog diagram pairs names and icons from the translated architecture. Reveal additional services separately from the button that opens a demo.

## Workspace

- Supply a translated `guide` per demo. Pair the current process with the proposed one and use the technical diagram for components and labelled connections. The unmodified SVGs in `src/frontends/hub/src/architecture/` come from [Microsoft's Azure architecture icons](https://learn.microsoft.com/azure/architecture/icons/) (V25, Form Recognizers, AI Foundry, Azure OpenAI and Container Apps Environments). Use them only in diagrams, training and documentation, never as branding. All other rights reserved.
- `Origin` uses text and shape as well as colour. The `--origin-*` and matching surface tokens distinguish extraction, fixed checks and human contributions without using perspective colours. `--surface-technical` marks the orchestrating app in the diagram.
- The sticky header carries the case-independent controls: return to the catalog, synthetic-data notice, perspective and language. Hospital uses a building and teal; insurer uses a shield and violet. Show one indicator for a single perspective, or one segmented switch for two. The active segment supplies the indicator. Keep the icon and a short label on narrow screens.
- Keep case state in the mounted demo, not in translated text or a component keyed by language or perspective. Use the [Swiss formatters](../src/frontends/hub/src/format.ts) for dates, times, amounts and other numbers.
- `ReviewPanel` requires the reviewing role, a timestamp, at least one source or input and an action handler. The demo owns the review state. Accepting a draft does not authorise a clinical or insurance decision. Mark unreviewed AI-made documents in the demo registration.
- [RunModes](../src/frontends/hub/src/RunModes.tsx) starts at a choice, not an analysis. Back preserves live work in tab memory, including via the catalog. Hidden views cancel requests. Choose a reviewed example from the list before inspecting its numbered steps. Keep the not-live label, reviewing role and sources visible. Reset clears the active demo; global sign-out clears all demos.

## Tokens and checks

Use Segoe UI where installed, otherwise locally bundled Microsoft Selawik Regular and Semibold. Only the display heading uses the large scale. The header allows extra height for wrapped controls; the showcase heading scales below the reference minimum on small screens so long German and French words fit. Reserve Azure for actions and focus. Keep type, spacing, surfaces, radii and motion in the token file.

On short laptop screens use a compact hero and smaller section gaps to keep the first demos in view. Filled controls use the darker Azure text tone for more contrast with white labels. The production build includes the Selawik licence under `assets/selawik-license.txt`.

## Adding a demo

Register its ID, translated title and summary, disclosure flag and React view in [the entry point](../src/frontends/hub/src/main.tsx). Publish the matching ID and supported perspectives in the [catalog API](../src/backends/hub-api/src/hub_api/main.py) only when the demo is ready. The URL is `/demos/uc-NNN`. The view receives `language` and `perspective` as props; pass both to AI requests. A mismatched catalog and bundle show a retryable error rather than a broken link.

The `completed` registration supplies translated scenario names, ordered step IDs, a result step and an optional read-only `Detail` component. The presenter-only `GET /api/uc-NNN/completed` lists reviewed `runs` by `runId`, `caseId`, `generatedOn` and optional `generatedAt`. Fetch the selected `/completed/{runId}` only and check its identity before mapping to `schemaVersion: 1`, `caseId` and `variants[language][perspective][stepId]`. Each [step](../src/frontends/hub/src/completed.ts) has a title, kind, text and source links. Every non-input step links to earlier steps, so following sources always reaches an input. AI steps require a reviewer. Check the demo-specific data, release versions and provenance before serving it. The viewer rejects incomplete variants rather than running live processing.

For runs that share large source material across views, `completed.project` can map a compact, validated response to that same format in memory. It must not fetch data or generate new findings. See the [Case B adapter](../src/frontends/hub/src/uc001/CompletedCase.tsx).

Check the four languages at 1366 × 768 and 1920 × 1080, and review 1440 px and 390 px layouts. Check keyboard focus, contrast, reduced motion and status text without colour. The test-only workspace is not a shipped route.
