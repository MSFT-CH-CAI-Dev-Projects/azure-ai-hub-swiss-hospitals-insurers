import type { Language } from "./messages";

const labels = {
  de: { read: "KI · Texterkennung", ai: "KI · extrahiert", rule: "Regelprüfung", human: "Ärztliche Angabe", source: "Originalquelle", script: "Beispiel · ärztliche Angabe" },
  fr: { read: "IA · lecture", ai: "IA · extraction", rule: "Contrôle des règles", human: "Saisie du médecin", source: "Source originale", script: "Exemple · saisie du médecin" },
  it: { read: "IA · lettura", ai: "IA · estrazione", rule: "Verifica delle regole", human: "Dato del medico", source: "Fonte originale", script: "Esempio · dato del medico" },
  en: { read: "AI · text recognition", ai: "AI · extracted", rule: "Rule check", human: "Physician entry", source: "Original source", script: "Scripted physician entry" },
};

export function Origin({ kind, language, explanation }: {
  kind: keyof typeof labels.en; language: Language; explanation?: string;
}) {
  const badge = <span className={`origin ${kind}`}>{labels[language][kind]}</span>;
  return explanation ? (
    <details className="origin-detail">
      <summary>{badge}</summary>
      <p>{explanation}</p>
    </details>
  ) : badge;
}
