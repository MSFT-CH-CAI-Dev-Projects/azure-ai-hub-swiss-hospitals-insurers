# UC-NNN: Use case title

**Status:** Draft / Scoped / Implemented / Retired

**Perspectives:** Hospital / Insurer / Hospital and insurer

**Priority:** N/10. One sentence on how strongly Swiss hospitals or insurers need this today, based on the sources below.

## Workflow and value

If the use case supports both perspectives, repeat these bullets under a "### Hospital" and an "### Insurer" subheading. For one perspective, use the bullets without a subheading.

- **Audience and setting:** Who uses this, in which Swiss process, and at which point in their work?
- **Current workflow and problem:** What happens today, and where is the friction? Mark anything not backed by a source as an assumption that needs validation with users.
- **Expected benefit:** What should improve, and how would we tell? Don't claim measured time, cost, or accuracy gains.

## Demo scope

- **Scenario:** What synthetic input does the presenter use, and what steps do they show? For both perspectives, describe what each side shows and how the presenter switches between them. Include at least one case where the AI finds nothing, can't answer, or must hand over to a person.
- **AI contribution:** What does AI do, and what output does the audience see? State what AI must not do, for example decide, diagnose, or fill gaps by guessing.
- **Human oversight and limitations:** Who must verify or decide in each perspective (for example, clinical coder or medical examiner)? What is out of scope?
- **Demo acceptance criteria:** Observable behavior with synthetic inputs that makes the demo ready to show. Always include:
  - AI findings link to their source, and missing information is marked rather than invented.
  - Every demo screen shows the active perspective, that the data is synthetic, and that AI output needs review.
  - AI output follows the selected language (German, French, Italian, or English).

## Implementation links

- Workshop: link to the workshop folder and idea number this use case came from. Add each later workshop that raised the same idea.
- Add links to the frontend, backend, Azure design, synthetic fixtures, and related requests as they exist. Record technical details in the relevant documentation rather than duplicating them here.

### Process and rules

- Publisher: [Title](https://example.org). One sentence on the Swiss process, law, or official guidance it explains.

### Challenge and evidence

- Publisher: [Title](https://example.org). One sentence on what it shows about the problem or the value of AI, and its limits, for example international, a preprint, or draft law.

## Critique

- Known weaknesses and risks to watch for during implementation, such as existing products, credibility with domain experts, overlap with other use cases, or parts that add little beyond a generic demo.
