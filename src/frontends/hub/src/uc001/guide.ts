import type { Guide } from "../Guide";
import type { Language } from "../messages";
import layout from "../architecture/00819-icon-service-Form-Recognizers.svg";
import model from "../architecture/03438-icon-service-Azure-OpenAI.svg";
import foundry from "../architecture/035746832-icon-service-AI-Foundry.svg";
import app from "../architecture/02989-icon-service-Container-Apps-Environments.svg";

export const services = ["Azure AI Document Intelligence", "Azure Container Apps", "Microsoft Foundry"] as const;

function connections(pages: string, passages: string, result: string) {
  return [
    { label: services[0], icon: layout, text: "Layout · OCR", sent: "PDF", received: pages },
    { label: services[2], icon: foundry, text: "Azure OpenAI · GPT-5.1", sent: passages, received: result },
  ];
}

function architecture(read: string, extract: string, rules: string, present: string) {
  return [
    { label: services[0], icon: layout, text: read },
    { label: services[2], icon: foundry, text: extract },
    { label: services[1], icon: app, text: rules },
    { label: "Azure OpenAI · GPT-5.1", icon: model, text: present },
  ];
}

export const guide: Record<Language, Guide> = {
  de: {
    headline: "Die Studie ist zitiert. Aber ist sie auch dabei?",
    need: "Für ein Arzneimittel ausserhalb der üblichen Vergütungsregeln braucht das Spital vor der Behandlung eine Kostengutsprache. Fall B zeigt, wie zwei Lücken im französischen Arztbrief zu einer Rückfrage führen können.",
    technical: "Der Hub ruft die Dienste über eine verwaltete Identität auf. Er prüft die Fundstellen, vergleicht Angaben und erstellt einen Entwurf für die gewählte Rolle.",
    connections: connections("Text, Seiten und Markierungen", "Textstellen oder geprüfte Werte", "Vorschläge oder Formulierungen"),
    process: [
      { label: "Spital", today: "Die Ärztin verweist im Brief auf eine Studie. Anders als ein Formular prüft der Brief keine Pflichtfelder.", text: "Die Ärztin prüft den Brief vorab. Die Checkliste zeigt die Fundstellen und fehlende Belege." },
      { label: "Unterlagen prüfen", today: "Beim Eingang fehlen die Studie und der Zeitpunkt der ersten Erfolgskontrolle.", text: "Die Ärztin ergänzt die Studie und den Zeitpunkt. Das Dosisintervall ist keine Erfolgskontrolle." },
      { label: "Versicherung", today: "Rückfrage ans Spital: Belege nachfordern, auf die Antwort warten und erneut prüfen.", text: "Der vertrauensärztliche Dienst vergleicht den Entwurf mit den Quellen. Kein Versand, kein Entscheid." },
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
    headline: "L’étude est citée. Mais est-elle jointe ?",
    need: "Hors des règles habituelles de remboursement, l’hôpital demande une garantie avant le traitement. Le cas B illustre deux lacunes dans une lettre médicale en français.",
    technical: "Le hub utilise une identité managée pour appeler les services. Il vérifie les références, compare les données et prépare un brouillon adapté au rôle.",
    connections: connections("Texte, pages et cases cochées", "Passages ou valeurs vérifiées", "Propositions ou formulations"),
    process: [
      { label: "Hôpital", today: "La médecin cite une étude dans la lettre. Aucun formulaire ne vérifie les champs requis.", text: "La médecin vérifie la lettre avant l’envoi. La liste signale les sources et les pièces manquantes." },
      { label: "Vérification", today: "À réception, il manque l’étude et le délai de première évaluation.", text: "La médecin joint l’étude et précise le délai. L’intervalle entre les doses est distinct." },
      { label: "Assureur", today: "Recontacter l’hôpital, attendre le complément et vérifier à nouveau.", text: "Le médecin-conseil compare le brouillon aux sources. Aucun envoi ni décision." },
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
    headline: "Lo studio è citato. Ma è allegato?",
    need: "Al di fuori delle normali regole di rimborso, l’ospedale chiede una garanzia prima della terapia. Il caso B illustra due lacune in una lettera medica in francese.",
    technical: "L’hub accede ai servizi con un’identità gestita. Verifica le fonti, confronta i dati e prepara una bozza in base al ruolo.",
    connections: connections("Testo, pagine e caselle", "Passaggi o valori verificati", "Proposte o formulazioni"),
    process: [
      { label: "Ospedale", today: "La medica cita uno studio nella lettera. Non c’è un modulo che controlli i campi obbligatori.", text: "La medica verifica la lettera prima dell’invio. La lista indica le fonti e le lacune." },
      { label: "Verifica", today: "All’arrivo mancano lo studio e il tempo alla prima valutazione.", text: "La medica allega lo studio e precisa il termine, distinto dall’intervallo fra le dosi." },
      { label: "Assicuratore", today: "Ricontattare l’ospedale, attendere gli allegati e ripetere la verifica.", text: "Il medico di fiducia confronta la bozza con le fonti. Nessun invio o decisione." },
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
    headline: "The study is cited. Is it attached?",
    need: "For a medicine outside the usual reimbursement rules, the hospital needs cost approval before treatment. Case B shows how two gaps in a French physician letter can prompt a query.",
    technical: "The hub uses a managed identity to call both services. It verifies the cited passages, compares facts and prepares a draft for the selected role.",
    connections: connections("Text, pages and marks", "Passages or verified values", "Proposals or wording"),
    process: [
      { label: "Hospital", today: "The physician cites a study in the letter. Unlike a form, the letter has no required fields.", text: "The physician checks the letter before sending it. The checklist points to sources and missing evidence." },
      { label: "Document check", today: "On receipt, both the study and the time to first assessment are missing.", text: "The physician adds the study and the assessment time, distinct from the dosing interval." },
      { label: "Insurer", today: "Ask the hospital for the missing information, wait for a reply and check again.", text: "The examiner compares the draft with the evidence. Nothing is sent or decided." },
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
