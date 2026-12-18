---
applyTo: "src/frontends/**"
---

# Demo frontends

- **Languages:** Every user-facing string must be available in German, French, Italian, and English. Keep strings in translation resources rather than in components, and let the presenter switch language at runtime. Use German as the default unless the use case spec says otherwise. Send the selected language to the backend so AI output matches it.
- **Mark AI output clearly.** Label generated content as AI-generated, show the sources or inputs it is based on when available, and give the user an explicit step to review, edit, accept, or reject it. Never present AI output as a final clinical decision.
- **Show that data is synthetic.** Display a visible "Synthetic demo data" notice on every demo screen.
- **Clinical clarity:** Use calm, uncluttered layouts with readable type, sufficient contrast, and status shown by more than color alone. Follow Swiss conventions for dates (`dd.mm.yyyy`), times (24-hour), and units. Target WCAG 2.2 AA.
- When the Playwright MCP server is available, use it to check the UI in a browser after visible changes, including at least one non-default language.
