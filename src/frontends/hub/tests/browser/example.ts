import { readFileSync } from "node:fs";
import { messages, type Language } from "../../src/messages";

const letter = JSON.parse(readFileSync(
  "../../../data/synthetic/uc-001/layout-samples/B/physician_letter.json", "utf8",
)).content as string;
const quote = letter.split("\n").find((line) => line.startsWith("Je me réfère"));

function views(lang: Language, source: string, finding: string, checklist: string, sheet: string,
  physician: string, examiner: string) {
  const t = messages[lang];
  function view(title: string, reviewer: string) {
    return {
      letter: { title: source, kind: "input", text: quote, sources: [] },
      check: {
        title: t.run.rule, kind: "rule", text: finding, sources: [{ label: source, step: "letter" }],
      },
      draft: {
        title, reviewer, kind: "ai", text: finding, sources: [{ label: source, step: "letter" }],
      },
    };
  }
  return { hospital: view(checklist, physician), insurer: view(sheet, examiner) };
}

// Test-only navigation sample, not a generated or publishable Case B run.
export const descriptor = { caseId: "B", runId: "UC-001-B-2026-12-23", generatedOn: "2026-12-23" };
export const example = {
  schemaVersion: 1, ...descriptor,
  variants: {
    de: views("de", "Arztbrief, Seite 1", "Die im Brief erwähnte Studie fehlt.",
      "Checkliste", "Fallübersicht", "Behandelnde Ärztin", "Vertrauensarzt"),
    fr: views("fr", "Lettre médicale, page 1", "L’étude citée dans la lettre est manquante.",
      "Liste de contrôle", "Fiche du cas", "Médecin traitant", "Médecin-conseil"),
    it: views("it", "Lettera medica, pagina 1", "Manca lo studio citato nella lettera.",
      "Lista di controllo", "Scheda del caso", "Medico curante", "Medico di fiducia"),
    en: views("en", "Physician letter, page 1", "The study cited in the letter is missing.",
      "Checklist", "Case sheet", "Treating physician", "Medical examiner"),
  },
};
