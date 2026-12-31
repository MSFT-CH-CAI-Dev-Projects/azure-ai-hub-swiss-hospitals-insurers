# Presenter feedback, 31 December 2026

[Original observations and eight screenshots](feedbackv2.md) · [Previous workshop](../2026-12-30-demo-feedback/README.md) · [Visual preview](vorschau.png) · [Clickable German concept](konzept.html)

Open `konzept.html` from the checkout in a browser. This is a design review, not a deployed UI or a new saved example. It uses local synthetic material, makes no service calls and saves nothing. The navigation across the top is for comparing proposed screens, not a way to skip review in a live demo.

## Walkthrough

1. **Business story and architecture** ([screens 1–3](konzept.html#prozess)). Compare the missing-study loop with checking a request before submission. In [Technische Lösung](konzept.html#technik), follow the document and model calls from the hub. Explain why the extra study takes a different path. The technical view stays separate from the business explanation.
2. **Service visibility** ([catalog](konzept.html#katalog) and [processing](konzept.html#analyse), screenshots 0, 4 and 5). Use service names with an explanatory diagram rather than decorative logos. The waiting view explains the flow, not invented progress.
3. **Correction, not a rejection note** ([Korrektur](konzept.html#korrektur), screenshot 6). Compare the simulated misread with the [actual synthetic letter](../../data/synthetic/uc-001/B/physician_letter.pdf). Enter `120` to see the corrected working value. Try the verbal-change option to see the difference between a human statement and evidence. The error is illustrative; it did not occur in the reviewed B run.
4. **Origin of a value** ([Fallübersicht](konzept.html#ergebnis)). Select the small labels next to the medicine, dose, timing and study. They distinguish AI, a person and a rule. The nine-week addition comes from the scripted physician, not the letter. This view illustrates the reviewed case independently of the correction exercise.
5. **Completion** ([Abschluss](konzept.html#abschluss), screenshot 7). The examiner's final action leads to a dedicated business and technical recap. It ends the demonstration, not the coverage process. Case switching belongs at selection and the end, not in the middle of review.

## Approved direction, 31 December

- **Across demos:** [HUB-003 and HUB-004](../../docs/hub-requirements.md#ai-behaviour) cover field-level origin and evidence. [HUB-010](../../docs/hub-requirements.md#hub-010-one-hub-with-a-landing-page) and [HUB-021](../../docs/hub-requirements.md#hub-021-guided-presentations) cover customer-facing diagrams, presentation and completion. The German layout is a proposal; shipping screens still need all four languages and accessible text alternatives.
- **Healthcare:** Preserve the distinction between a physician's correction, an examiner's review and an insurer's decision. Do not transfer these roles or the medical review rules to unrelated industries.
- **UC-001:** The physician can correct an extraction against the original page. Keep the original proposal, recheck affected rules and require fresh confirmation. Separate verbal changes from documented facts. See the [action table](../../use-cases/uc-001-cost-approval.md#output) and [delivery packages](../../docs/implementation/uc-001-cost-approval.md#second-presentation-revision). The illustrative misread is not a change to the real pipeline or completed example. Product acceptance remains separate.
- **Persistence:** [Saving runs](../../backlog/persistent-demo-state.md) is deferred until after version one and all catalogued demos. Keep live work in tab memory only. [Packaged examples](../../docs/decisions/0011-completed-runs.md) remain independent of live reviews.

The architecture diagrams use unmodified [Microsoft Azure architecture icons](https://learn.microsoft.com/azure/architecture/icons/) from the V25 set (Form Recognizers, AI Foundry and Container Apps Environments) for their permitted explanatory purpose only. Microsoft reserves all other rights.
