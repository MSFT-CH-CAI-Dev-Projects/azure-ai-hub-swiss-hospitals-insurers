import type { Language } from "../messages";

const de = {
  prepare: "Gesuch vorbereiten", check: "Unterlagen prüfen", clarify: "Angaben klären",
  ready: "Bereit, nicht versendet", draft: "Fallübersicht prüfen", change: "Fall wechseln",
  cues: [
    "Vergleichen Sie Arzneimittel und Dosis im Gesuch mit den Beilagen. Das Verlaufsblatt zeigt zwei frühere Therapien auf zwei Seiten. Prüfen Sie das Studienzitat.",
    "Wo steht im französischen Brief die Studie? Ist sie beigelegt? Der Abstand zwischen den Dosen ist nicht der Zeitpunkt der ersten Erfolgskontrolle.",
    "ECOG beschreibt die Selbständigkeit im Alltag. Vergleichen Sie den Wert vom 30.11.2026 auf Seite 1 von Gesuch und Verlaufsblatt. Die Studie enthält keine persönliche Beobachtung.",
    "Öffnen Sie den Scan des Verlaufsblatts. Belegt die Seite eine frühere Therapie? Eine lesbare, aber unpassende Beilage ist kein Lesefehler.",
  ],
  analyse: "Azure Document Intelligence liest die PDFs. GPT-5.1 schlägt Angaben vor. Der Hub prüft die Belege mit festen Regeln.",
  present: "GPT-5.1 bereitet geprüfte Angaben für diese Sprache und Rolle auf. Die Originalzitate bleiben unverändert.",
  study: "Der Hub liest die Studie im Arbeitsspeicher und prüft Titel und Jahr ohne KI.",
  physician: "Prüfen Sie die Quellen und klären Sie offene Punkte einzeln.",
  examiner: "Vergleichen Sie den Entwurf mit den Belegen. Die medizinische Beurteilung bleibt beim vertrauensärztlichen Dienst.",
};

export const stages: Record<Language, typeof de> = {
  de,
  fr: {
    prepare: "Préparer la demande", check: "Vérifier les documents", clarify: "Clarifier les données",
    ready: "Prêt, non envoyé", draft: "Vérifier la fiche du cas", change: "Changer de cas",
    cues: [
      "Comparez le médicament et la dose avec les annexes. Les deux pages du suivi montrent deux traitements antérieurs. Vérifiez la référence de l’étude.",
      "Repérez la référence dans la lettre en français. L’étude est-elle jointe ? L’intervalle entre les doses n’est pas le délai de première évaluation.",
      "L’ECOG décrit l’autonomie au quotidien. Comparez les valeurs du 30.11.2026 en page 1 de la demande et du suivi. L’étude ne décrit pas ce cas individuel.",
      "Ouvrez le suivi numérisé. Décrit-il un traitement antérieur ? Un document lisible mais sans rapport n’est pas une erreur de lecture.",
    ],
    analyse: "Azure Document Intelligence lit les PDF. GPT-5.1 propose des données. Le hub vérifie les sources selon des règles fixes.",
    present: "GPT-5.1 adapte les données vérifiées à la langue et au rôle. Les citations restent inchangées.",
    study: "Le hub lit l’étude en mémoire et vérifie le titre et l’année sans IA.",
    physician: "Vérifiez les sources et clarifiez chaque point en suspens.",
    examiner: "Comparez le brouillon aux pièces. L’évaluation médicale reste du ressort du médecin-conseil.",
  },
  it: {
    prepare: "Preparare la richiesta", check: "Verificare i documenti", clarify: "Chiarire i dati",
    ready: "Pronto, non inviato", draft: "Verificare la scheda", change: "Cambia caso",
    cues: [
      "Confrontare medicamento e dose con gli allegati. Le due pagine del decorso mostrano due terapie precedenti. Verificare il riferimento allo studio.",
      "Individuare il riferimento nella lettera francese. Lo studio è allegato? L’intervallo fra le dosi non è il tempo alla prima valutazione.",
      "L’ECOG descrive l’autonomia quotidiana. Confrontare i valori del 30.11.2026 a pagina 1 della richiesta e del decorso. Lo studio non descrive il singolo caso.",
      "Aprire la scansione del decorso. Documenta una terapia precedente? Un allegato leggibile ma non pertinente non è un errore di lettura.",
    ],
    analyse: "Azure Document Intelligence legge i PDF. GPT-5.1 propone dati. L’hub verifica le fonti con regole fisse.",
    present: "GPT-5.1 adatta i dati verificati alla lingua e al ruolo. Le citazioni restano invariate.",
    study: "L’hub legge lo studio in memoria e verifica titolo e anno senza IA.",
    physician: "Verificare le fonti e chiarire ogni punto aperto.",
    examiner: "Confrontare la bozza con le fonti. La valutazione medica spetta al medico di fiducia.",
  },
  en: {
    prepare: "Prepare request", check: "Check documents", clarify: "Clarify findings",
    ready: "Ready, not sent", draft: "Review draft", change: "Change case",
    cues: [
      "Compare the medicine and dose with the attachments. The two course-sheet pages describe two prior therapies. Check the study citation.",
      "Find the citation in the French letter. Is the study attached? The interval between doses is not the time to first assessment.",
      "ECOG describes everyday functioning. Compare the observations dated 30.11.2026 on page 1 of the request and course sheet. The study is not an observation of this person.",
      "Open the scanned course sheet. Does it document prior therapy? A readable but unrelated attachment is not a failed scan.",
    ],
    analyse: "Azure Document Intelligence reads the PDFs. GPT-5.1 proposes facts. The hub checks evidence against fixed rules.",
    present: "GPT-5.1 adapts verified facts for this language and role. Original quotes stay unchanged.",
    study: "The hub reads the study in memory and checks the title and year without AI.",
    physician: "Check the sources and resolve open points individually.",
    examiner: "Compare the draft with the evidence. Medical assessment remains with the examiner.",
  },
};
