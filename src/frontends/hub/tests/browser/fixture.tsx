import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Hub } from "../../src/Hub";
import type { DemoProps, Registration } from "../../src/catalog";
import { ReviewPanel, type ReviewAction } from "../../src/components";
import { messages } from "../../src/messages";
import { Workspace } from "../../src/uc001/Workspace";
import { copy as caseCopy } from "../../src/uc001/copy";

const copy = {
  de: {
    title: "Kostengutsprache für Arzneimittel",
    summary: "Ein Gesuch mit seinen Beilagen abgleichen und offene Punkte prüfen.",
    hospital: "Behandelnde Ärztin", insurer: "Vertrauensarzt", case: "Fall",
    checklist: "Checkliste", sheet: "Fallübersicht", source: "Arztbrief, Seite 1",
    finding: "Die im Brief erwähnte Studie fehlt.",
  },
  fr: {
    title: "Garantie de prise en charge d’un médicament",
    summary: "Comparer une demande à ses annexes et vérifier les points en suspens.",
    hospital: "Médecin traitant", insurer: "Médecin-conseil", case: "Cas",
    checklist: "Liste de contrôle", sheet: "Fiche du cas", source: "Lettre médicale, page 1",
    finding: "L’étude citée dans la lettre est manquante.",
  },
  it: {
    title: "Garanzia di assunzione dei costi di un medicamento",
    summary: "Confrontare una richiesta con gli allegati e verificare i punti aperti.",
    hospital: "Medico curante", insurer: "Medico di fiducia", case: "Caso",
    checklist: "Lista di controllo", sheet: "Scheda del caso", source: "Lettera medica, pagina 1",
    finding: "Manca lo studio citato nella lettera.",
  },
  en: {
    title: "Individual-medicine cost approval",
    summary: "Compare a request with its attachments and review open points.",
    hospital: "Treating physician", insurer: "Medical examiner", case: "Case",
    checklist: "Checklist", sheet: "Case sheet", source: "Physician letter, page 1",
    finding: "The study cited in the letter is missing.",
  },
};

function Fixture({ language, perspective }: DemoProps) {
  const [caseId, setCaseId] = useState("A");
  const [review, setReview] = useState<ReviewAction>();
  const [source, showSource] = useState(false);
  const [failed, fail] = useState(false);
  const t = copy[language];
  return (
    <>
      <label>{t.case} <select value={caseId} onChange={(event) => setCaseId(event.target.value)}>
        <option>A</option><option>B</option>
      </select></label>
      <ReviewPanel language={language} reviewer={t[perspective]}
        created={new Date("2026-12-01T10:30:00Z")}
        sources={[{ label: t.source, open: () => showSource(true) }]} onReview={setReview}>
        <p>{perspective === "hospital" ? t.checklist : t.sheet}: {t.finding}</p>
        {source && <blockquote lang="fr">Voir l’étude en annexe.</blockquote>}
      </ReviewPanel>
      {review && <output>{messages[language][review]}</output>}
      <button type="button" onClick={async () => {
        const response = await fetch(`/api/uc-001/cases/${caseId}/analyse`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language, perspective }),
        });
        fail(!response.ok);
      }}>{messages[language].run.ai}</button>
      {failed && <p role="alert">{messages[language].unavailable}</p>}
    </>
  );
}

const completed = {
  caseId: "B", steps: ["letter", "check", "draft"], resultStep: "draft",
} as const;

const registry: Registration[] = [
  { id: "uc-001", view: Fixture, copy, completed, unreviewedDocuments: true },
  {
    id: "uc-002", view: Fixture, completed, unreviewedDocuments: false,
    copy: {
      de: { title: "Kodierrevision", summary: "Diagnosen und Prozeduren mit der Akte vergleichen." },
      fr: { title: "Audit du codage", summary: "Comparer diagnostics et procédures au dossier." },
      it: { title: "Revisione della codifica", summary: "Confrontare diagnosi e procedure con la cartella." },
      en: { title: "Clinical coding audit", summary: "Compare diagnoses and procedures with the record." },
    },
  },
];

if (window.location.search === "?uc001") {
  registry[0] = { ...registry[0]!, view: Workspace, copy: caseCopy };
}
window.history.replaceState(null, "", "/");
const root = document.getElementById("root");
if (!root) throw new Error("Missing test mount point");
createRoot(root).render(<Hub registry={registry} />);
