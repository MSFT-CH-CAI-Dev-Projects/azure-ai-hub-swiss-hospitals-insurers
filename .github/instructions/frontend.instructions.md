---
applyTo: "src/frontends/**"
---

# Demo frontends

These rules put the hub requirements in `docs/hub-requirements.md` into practice, mainly HUB-002 to HUB-010, HUB-016 to HUB-018 and HUB-020 to HUB-021. If a rule here and a requirement disagree, ask the user and fix the one that is wrong.

- **Design quality is a requirement.** The hub must look deliberately designed, inspired by premium product websites with a Swiss, Azure, and healthcare character, not like a generic AI-generated UI. Before creating or restyling a page, screen, or component, use the `frontend-design` skill. Use only the shared design tokens and components; don't add one-off colors, font sizes, or spacing.
- **Languages:** Every user-facing string must be available in German, French, Italian, and English. Keep strings in translation resources rather than in components, and let the presenter switch language at runtime. Use German as the default unless the use case spec says otherwise. Send the selected language to the backend so AI output matches it.
- **Always show the perspective.** Every demo screen shows whether it is the hospital view or the insurer view.
  - Use the perspective indicator from the `frontend-design` skill: a label, an icon, and the perspective accent color. Never rely on color alone.
  - Place it in the header so it stays visible while scrolling and at every screen width.
  - When the use case supports both perspectives, use the perspective switch instead of the indicator so the presenter can switch at runtime. Its selected segment is the indicator, so there is only one perspective control in the header. Switching changes the selected segment, content, and reviewer role together and keeps the open case and language.
  - Translate the labels like any other string: DE "Spitalansicht" / "Versicherungsansicht", FR "Vue hôpital" / "Vue assureur", IT "Vista ospedale" / "Vista assicuratore", EN "Hospital view" / "Insurer view".
  - Send the selected perspective to the backend with the language, so AI output matches the perspective shown.
  - Shared pages, such as the hub landing page, label each use case with the perspectives it supports instead of showing a current view.
- **Mark AI output clearly (HUB-003, HUB-004).** Mark each AI-assisted value, not just the panel. Pair a compact symbol with a translated label, never colour or hover alone. Let the audience trace extraction, prediction or generation to its inputs. Show rule checks and human corrections separately. Keep the original proposal and source inspectable after review without revealing private work. Name the reviewing role and offer only the actions allowed by the spec. Never present AI output as a final clinical, coding, or coverage decision.
- **Show that data is synthetic.** Display a visible "Synthetic demo data" notice on every demo screen.
- **Disclose AI-made content.** When a demo shows fictional documents that were made with AI and not reviewed by a domain expert, show a short statement saying so, in the selected language, as the fixture's README describes (HUB-018).
- **No tracking.** Don't add analytics, tracking scripts, or user-level telemetry (HUB-017). Keep demo state in the browser session unless the spec says otherwise.
- **Demo modes (HUB-020).** Choose "Run live" or "Explore a completed run" on the introduction. Distinguish the scenario from the run. Show the example list before its steps and keep "Completed run · not live" visible. Preserve the step across language and role changes. In-app and browser Back within the hub preserve isolated live work in tab memory, never in URLs or history entries. Reset clears the current demo. Global sign-out clears all demos. Never switch modes on failure or mix live work with read-only examples.
- **Presenter guidance (HUB-010, HUB-021).** Use labelled service diagrams in the catalog, processing and recap. Contrast the business processes and separately diagram real components and data flows. Preserve context, notices and recovery without invented progress. End with a dedicated business and technical recap, remaining human decisions and clear exits. A handoff or a stop for missing evidence is not completion. Never expose another perspective's private work.
- **Presenting screens.** Every screen works at 1920 × 1080 on a projector and on laptop screens from 1366 × 768, without horizontal scrolling or cut-off content (HUB-016). Tablets and phones don't need to be supported.
- **Clinical clarity:** Use calm, uncluttered layouts with readable type, sufficient contrast, and status shown by more than color alone. Follow Swiss conventions for dates (`dd.mm.yyyy`), times (24-hour), and units. Target WCAG 2.2 AA.
- When the Playwright MCP server is available, use it to check the UI in a browser after visible changes, including at least one non-default language and both screen sizes.
