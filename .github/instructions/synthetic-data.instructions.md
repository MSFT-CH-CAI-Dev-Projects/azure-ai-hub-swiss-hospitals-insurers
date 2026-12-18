---
applyTo: "data/**"
---

# Synthetic data

- All data must be fabricated. Don't use real names, patient IDs, insured-person or policy numbers, AHV numbers, addresses, clinical records, or claims, even as a starting point.
- Use fictitious names for hospitals and insurers, never real organizations.
- Put fixtures in `data/synthetic/uc-NNN/` for a single use case or `data/synthetic/shared/` when several demos use them.
- Each dataset folder needs a README that explains how the data was generated, what it contains, which perspective it belongs to (hospital, insurer, or shared), and which code consumes it.
- If data is produced by a script, commit the script alongside the data so it can be regenerated.
