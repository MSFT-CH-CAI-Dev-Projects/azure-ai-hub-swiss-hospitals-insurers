import type { Guide } from "../Guide";
import type { Language } from "../messages";
import layout from "../architecture/00819-icon-service-Form-Recognizers.svg";
import model from "../architecture/03438-icon-service-Azure-OpenAI.svg";

export const services = ["Azure AI Document Intelligence", "Azure OpenAI in Microsoft Foundry"] as const;

function architecture(read: string, extract: string, rules: string, present: string) {
  return [
    { label: services[0], icon: layout, text: read },
    { label: "GPT-5.1 · Microsoft Foundry", icon: model, text: extract },
    { label: "Hub · Azure Container Apps", text: rules },
    { label: services[1], icon: model, text: present },
  ];
}

export const guide: Record<Language, Guide> = {
  de: {
    need: "Eine fehlende Studie oder widersprüchliche Angaben führen zu Rückfragen. Das Spital kann Lücken vor dem Versand erkennen.",
    process: [
      { label: "Spital", text: "Gesuch und Beilagen zusammenstellen." },
      { label: "Ärztliche Prüfung", text: "Hinweise mit den Quellen abgleichen und Lücken klären." },
      { label: "Versicherung", text: "Der vertrauensärztliche Dienst prüft den Entwurf. Kein Versand, kein Entscheid." },
    ],
    architecture: architecture("Der Hub übermittelt die vorbereiteten PDFs. Der Dienst liest Text, Seiten und Markierungen.",
      "Das Modell schlägt Angaben aus nummerierten Textstellen vor.",
      "Regeln prüfen Quellen, fehlende Belege und Widersprüche.",
      "Das Modell formuliert geprüfte Angaben für Sprache und Rolle. Der Hub ergänzt Quellen und offene Punkte."),
    recorded: ["Der Dienst las den vorbereiteten Arztbrief.", "Das Modell schlug Angaben aus Textstellen vor.",
      "Die Regeln erkannten zwei Lücken. Der Hub prüfte die ergänzte Studie im Speicher.",
      "Das Modell bereitete die Angaben für beide Rollen und vier Sprachen auf."],
    boundary: "Verarbeitung in der Schweiz. Nachgereichte Studie: nur im Arbeitsspeicher des Hubs, ohne KI. Notizen bleiben im Tab.",
  },
  fr: {
    need: "Une étude manquante ou une contradiction peut entraîner des questions. L’hôpital repère les lacunes avant l’envoi.",
    process: [
      { label: "Hôpital", text: "Réunir la demande et les pièces jointes." },
      { label: "Médecin traitant", text: "Comparer les indications aux sources et clarifier les lacunes." },
      { label: "Assureur", text: "Le médecin-conseil vérifie le brouillon. Aucun envoi ni décision." },
    ],
    architecture: architecture("Le hub transmet les PDF préparés. Le service lit le texte, les pages et les cases cochées.",
      "Le modèle propose des données à partir de passages numérotés.",
      "Des règles vérifient les sources et signalent les lacunes et les contradictions.",
      "Le modèle adapte les données vérifiées à la langue et au rôle. Le hub ajoute les sources et les points en suspens."),
    recorded: ["Le service a lu la lettre médicale.", "Le modèle a proposé des données à partir des passages.",
      "Les règles ont signalé deux lacunes. Le hub a vérifié l’étude ajoutée en mémoire.",
      "Le modèle a préparé les données pour les deux rôles dans quatre langues."],
    boundary: "Traitement en Suisse. Étude ajoutée : en mémoire dans le hub, sans IA. Les notes restent dans cet onglet.",
  },
  it: {
    need: "Uno studio mancante o dati discordanti possono richiedere chiarimenti. L’ospedale individua le lacune prima dell’invio.",
    process: [
      { label: "Ospedale", text: "Riunire la richiesta e gli allegati." },
      { label: "Medico curante", text: "Confrontare i dati con le fonti e chiarire le lacune." },
      { label: "Assicuratore", text: "Il medico di fiducia verifica la bozza. Nessun invio o decisione." },
    ],
    architecture: architecture("L’hub invia i PDF preparati. Il servizio legge il testo, le pagine e le caselle selezionate.",
      "Il modello propone i dati dai passaggi numerati.",
      "Le regole verificano le fonti e segnalano lacune e contraddizioni.",
      "Il modello adatta i dati verificati alla lingua e al ruolo. L’hub aggiunge fonti e punti aperti."),
    recorded: ["Il servizio ha letto la lettera medica.", "Il modello ha proposto i dati dai passaggi.",
      "Le regole hanno segnalato due lacune. L’hub ha verificato lo studio aggiunto in memoria.",
      "Il modello ha preparato i dati per i due ruoli in quattro lingue."],
    boundary: "Elaborazione in Svizzera. Studio aggiunto: solo in memoria nell’hub, senza IA. Le note restano nella scheda.",
  },
  en: {
    need: "A missing study or conflicting information can prompt a query. The hospital can spot gaps before sending the request.",
    process: [
      { label: "Hospital", text: "Gather the request and attachments." },
      { label: "Treating physician", text: "Check findings against sources and resolve gaps." },
      { label: "Insurer", text: "The medical examiner reviews the draft. Nothing is sent or decided." },
    ],
    architecture: architecture("The hub sends the prepared PDFs. The service reads text, pages and selection marks.",
      "The model proposes facts from numbered passages.",
      "Rules check sources and flag missing evidence and conflicts.",
      "The model adapts verified facts to the language and role. The hub adds sources and open points."),
    recorded: ["The service read the prepared physician letter.", "The model proposed facts from the passages.",
      "Rules flagged two gaps. The hub checked the added study in memory.",
      "The model prepared the facts for both roles in four languages."],
    boundary: "Processing in Switzerland. Added study: in hub memory only, without AI. Notes stay in this tab.",
  },
};
