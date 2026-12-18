---
name: frontend-design
description: Design and build distinctive, polished UI for the Swiss Hospitals Azure AI Demo Hub instead of generic AI-generated layouts. Use when creating, redesigning, restyling, or reviewing any page, screen, component, layout, design token, or visual asset in src/frontends/.
---

# Frontend design

The hub must feel deliberately designed: the calm precision of Apple and Tesla product pages, with a Swiss, Microsoft Azure, and hospital character. Generic AI-generated UI undermines the message that AI can be used with care, so treat visual quality as a requirement, not a polish step.

## Design direction

Borrow principles from Apple and Tesla, never their assets, fonts, wording, or layouts one-to-one.

- **One idea per view.** Each section or screen has one clear message and one primary action. Remove anything that doesn't support it.
- **Type does the work.** Large, tightly set headlines, short sentences, and strong size contrast between headline and body. Hierarchy comes from size, weight, and space before color, borders, or boxes.
- **Generous whitespace.** Wide margins, large vertical rhythm between sections, and content aligned to a consistent grid.
- **Imagery carries emotion.** Full-bleed or large, high-quality imagery with minimal text overlay. Match the hub's visual style in `docs/assets/readme-hero.jpg`: bright, calm, Swiss alpine light, modern hospital architecture, subtle AI network motifs.
- **Restraint with color.** A mostly neutral interface with one purposeful accent per role.
- **Quiet, meaningful motion.** Short, eased transitions that explain change (reveal, expand, progress). No decorative animation loops.
- **Swiss character.** Precise grid, clear typography, factual tone, and attention to detail. Use the Swiss red sparingly, as a signature, not a theme.

## Two kinds of surfaces

Apply the direction differently depending on the surface:

| Surface | Examples | Style |
| --- | --- | --- |
| **Showcase** | Hub landing page, use case overview and intro pages | Apple/Tesla-style storytelling: large hero, scroll-paced sections, big statements of value, few words per screen. |
| **Workspace** | The demo tool a clinician or administrator interacts with | Calm, focused, and denser. Crafted details (spacing, alignment, states, transitions) matter more than large imagery. Never sacrifice readability of clinical information for visual effect. |

## Design foundation

Build the foundation once, before the first screen, and reuse it everywhere. Implement tokens as CSS custom properties (or the chosen framework's theme equivalent) and record the decisions in `docs/design-system.md`.

- **Typography:** Use Microsoft fonts on every device, never Apple's, Google's, or other vendors' system fonts. Use Segoe UI where Windows provides it, and bundle Microsoft's open-source [Selawik](https://github.com/microsoft/Selawik) (SIL Open Font License) as the web font everywhere else: `"Segoe UI Variable Text", "Segoe UI", "Selawik", sans-serif`. Don't serve Segoe UI as a web font; its license only covers use on Windows. Selawik lacks Segoe UI's kerning, so check headings on a non-Windows browser and adjust letter spacing in the tokens if needed. Define a small type scale with a large display size for showcase headlines, and use tabular numerals for clinical values.
- **Color roles:**
  - Neutrals carry the interface: white, a soft off-white surface, and a near-black (not pure black) for text.
  - Swiss red (`#DA291C`) is a brand signature for the logo, key moments, and small accents. Don't use it for errors or warnings, which need their own semantic colors.
  - Azure blue (`#0078D4`) marks interactive elements and Azure-related content.
  - A dedicated, subtle style marks AI-generated content, consistent across all demos.
  - Semantic colors for success, warning, and error, always paired with an icon or text.
- **Spacing and shape:** A 4- or 8-point spacing scale, one consistent corner radius family, and soft, minimal shadows used only to show elevation.
- **Components:** Navigation (minimal, sticky, translucent is acceptable), buttons (one primary style per view), language switcher (DE/FR/IT/EN), synthetic-data notice, AI-output panel with review/accept/reject actions, and loading or streaming states for AI responses.
- **Icons:** One consistent line icon set (for example, Fluent UI System Icons). No emojis in the product UI.

## Avoid the generic AI look

Don't produce these unless a spec explicitly asks for them:

- Purple-to-blue or rainbow gradients, gradient text, and glowing blobs.
- Glassmorphism on everything, or heavy drop shadows on every card.
- Rows of identical cards with an icon, title, and two lines of text as the main layout.
- Sparkle (✨) or robot icons to signal AI.
- Dashboards filled with invented KPI tiles and charts that don't serve the scenario.
- Unmodified component-library defaults (for example, default shadcn/ui, Material, or Bootstrap styling) shipped as the final look.
- Everything centered, everything in boxes, or every element with the same weight.
- Placeholder copy such as "Unlock the power of AI" or "Revolutionize healthcare". Write specific, factual copy tied to the hospital workflow in the use case spec.

## Process and effort budget

Most of the effort goes into the foundation once. Each new screen should then cost little extra.

1. **Brief.** Before coding a new screen, write a three-line brief in your plan: its audience and surface type, its one message, and its primary action, all taken from the use case spec.
2. **Foundation first.** If tokens and core components don't exist yet, build them before any screen. Don't introduce one-off colors, sizes, or spacing values in a screen.
3. **Build** the screen with real synthetic content from `data/synthetic/`, not lorem ipsum.
4. **Review visually.** When the Playwright MCP server is available, take screenshots at desktop (1440 px) and mobile (390 px) widths and check them against the checklist below. Fix what fails.
5. **Stop after two review rounds.** If the result still falls short, report what remains and ask the user, rather than iterating at length.

## Review checklist

- [ ] The view has one clear message and one primary action.
- [ ] Hierarchy is readable in a quick glance, from type and space rather than boxes and color.
- [ ] Only tokens are used; there are no one-off values.
- [ ] Nothing from the "Avoid the generic AI look" list is present.
- [ ] The layout works at 390 px and 1440 px, and in German (the longest labels) as well as the other languages.
- [ ] AI output is visibly marked and has review actions; the synthetic-data notice is visible.
- [ ] Contrast meets WCAG 2.2 AA, focus states are visible, and motion respects `prefers-reduced-motion`.
- [ ] Imagery is original or generated for this hub, with no real patients, staff, hospitals, or third-party brand assets.
