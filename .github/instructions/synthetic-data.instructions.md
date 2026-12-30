---
applyTo: "data/**"
---

# Synthetic data

- All data must be fabricated. Don't use real names, patient IDs, insured-person or policy numbers, AHV numbers, addresses, clinical records, or claims, even as a starting point.
- Supply every input needed to run the scenario, including fictional PDFs and attachments. Provide documents that the presenter adds during the demo separately from the initial case (HUB-001).
- Use fictitious names for hospitals and insurers, never real organizations.
- Put fixtures in `data/synthetic/uc-NNN/` for a single use case or `data/synthetic/shared/` when several demos use them.
- Each dataset folder needs a README that explains how the data was generated, what it contains, which perspective it belongs to (hospital, insurer, or shared), and which code consumes it.
- If content was created with AI, the README says so and states whether a domain expert, such as a clinician or a medical examiner, reviewed it. If nobody did, it says that too, and the demo shows a short statement to the audience (HUB-018). Record a reviewer by role and date, never by name.
- If data is produced by a script, commit the script alongside the data so it can be regenerated.
- For each demo, prepare a completed example using the actual pipeline with packaged synthetic inputs (HUB-020). Record versions, step results, source references, scripted review steps and all supported language and perspective variants. Check the example before publication and regenerate it when incompatible. Exclude test answers, live session state, raw traces, uploads and identities.
- Keep the scenario ID separate from the completed run ID. Record the actual generation timestamp with its timezone for new examples, disambiguate collisions and never invent a time for a date-only example.
