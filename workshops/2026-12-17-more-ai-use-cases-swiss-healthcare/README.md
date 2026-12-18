# Workshop: Weitere KI-Anwendungsfälle im Schweizer Gesundheitswesen

**17. Dezember 2026 · Ideensammlung**

Die [Workshopnotizen](workshop.md) nennen sechs Ideen. Diese Zusammenfassung skizziert, wer davon profitieren könnte, wie ein möglicher Ablauf aussieht und was eine Demo zeigen könnte. Die Abläufe, Beispiele und Abgrenzungen sind Vorschläge, keine im Workshop bestätigten Anforderungen.

Für alle Demos gilt: ausschliesslich synthetische Daten, keine Anbindung an Produktivsysteme. KI-Ergebnisse dienen als Entwürfe oder Hinweise. Fachpersonen prüfen sie; die Verantwortung für klinische Entscheidungen, Kodierung und Leistungsentscheide bleibt beim Menschen.

| # | Idee | Mögliche Perspektive | Bezug zum Katalog |
| --- | --- | --- | --- |
| 1 | Betten- und OP-Kapazitätsplanung | Spital | In [UC-005: Kapazitätsprognose und Schichtplanung](../../use-cases/uc-005-capacity-forecast-shift-replanning.md) ergänzt (Variantenvergleich) |
| 2 | Voice Agents und Workflow-Automatisierung | Spital; später auch Versicherer denkbar | Neu: [UC-009: Diktat zu strukturierten Aufgaben](../../use-cases/uc-009-staff-dictation-structured-tasks.md); abgegrenzt von [UC-006](../../use-cases/uc-006-voice-triage-agent.md) |
| 3 | Dokumenten- und Leistungsprüfung | Spital und Versicherer | In [UC-004: Dokumenten- und Falleingang](../../use-cases/uc-004-document-claim-intake.md) ergänzt (Abgleich zwischen Dokumenten, Rückfrage-Entwurf); Tarifprüfung in [UC-003](../../use-cases/uc-003-invoice-tariff-check.md) |
| 4 | Medizinische Kodierung | Spital | Bereits abgedeckt: [UC-002: Kodierprüfung](../../use-cases/uc-002-clinical-coding-audit.md) für stationäre Fälle; [UC-003](../../use-cases/uc-003-invoice-tariff-check.md) für die ambulante Tarifprüfung |
| 5 | Wissensassistent für interne Richtlinien | Spital; auf Versicherer übertragbar | In [UC-008: Fallakten- und Richtlinienassistent](../../use-cases/uc-008-case-file-policy-agent.md) ergänzt (HR-Themen, Leseberechtigung, Standortbezug) |
| 6 | Onboarding und Schulung mit Avataren | Spital und Versicherer | Neu: [UC-010: Onboarding und Rollenspiel mit Avatar](../../use-cases/uc-010-avatar-onboarding-roleplay.md) |

## 1. KI-gestützte Betten- und OP-Kapazitätsplanung

**Ausgangslage:** Bettenmanagement und OP-Koordination müssen geplante Eingriffe, erwartete Austritte und ungeplante Aufnahmen aufeinander abstimmen. Wenn sich ein Austritt verschiebt, kann das auch die Planung für den nächsten OP-Tag beeinflussen.

**Möglicher Ablauf:** Eine Prognose zeigt die erwartete Belegung pro Station für die nächsten Tage, einschliesslich Unsicherheit und der wichtigsten Annahmen. Die Planung kann Varianten vergleichen, etwa wie sich eine verzögerte Entlassung auf den Bettenbedarf nach geplanten OPs auswirkt. Das Planungsteam beurteilt die Varianten; die KI weist keine Betten zu und verschiebt keine Eingriffe.

**Demo-Beispiel:** Ein fiktiver OP-Plan und synthetische Belegungsdaten deuten auf einen Engpass am Folgetag hin. Das Team vergleicht die Ausgangsprognose mit einem Szenario, in dem zwei Austritte später stattfinden. Zu klären ist, ob der Schwerpunkt auf der Prognose, dem Variantenvergleich oder wie in UC-005 auch auf der Schichtplanung liegen soll.

## 2. Voice Agents und intelligente Workflow-Automatisierung

**Ausgangslage:** Mitarbeitende erfassen Übergaben oder Rückrufaufträge oft zunächst mündlich und übertragen sie danach in Formulare oder Aufgabenlisten. Anders als beim Telefonassistenten aus UC-006 beginnt diese Idee mit einem Diktat durch Mitarbeitende.

**Möglicher Ablauf:** Der Assistent überträgt das Diktat in einen strukturierten Entwurf und markiert unklare Angaben, statt sie zu ergänzen. Nach Sichtung und Bestätigung kann ein administrativer Folgeschritt ausgelöst werden, etwa das Anlegen einer Rückrufaufgabe in einer Demo-Warteschlange.

**Demo-Beispiel:** Eine Person diktiert auf Schweizerdeutsch einen fiktiven Rückrufauftrag. Der Entwurf zeigt Grund, zuständiges Team und Terminfenster; eine unklar verstandene Zeitangabe muss vor dem Anlegen der Aufgabe bestätigt werden. Zu klären ist, welche Arbeitsabläufe und Sprachvarianten sich für einen ersten Test eignen.

## 3. Intelligente Dokumenten- und Leistungsprüfung

**Ausgangslage:** Spitäler stellen Unterlagen für die Abrechnung zusammen; Versicherer prüfen eingehende Unterlagen auf Vollständigkeit und gleichen Angaben ab. Rückfragen entstehen zum Beispiel, wenn eine Beilage fehlt oder Angaben zwischen Formular und Rechnung abweichen.

**Möglicher Ablauf:** Die KI erkennt Dokumenttypen, extrahiert relevante Felder und zeigt die Fundstelle dazu. Konfigurierte Prüfregeln markieren fehlende Belege oder Widersprüche. Mitarbeitende prüfen die Hinweise und entscheiden, ob sie eine Rückfrage stellen, den Fall weiterleiten oder eine vertiefte Prüfung starten. Ein Prüfhinweis ist weder eine Leistungszusage noch eine Ablehnung.

**Demo-Beispiel:** Eine synthetische Rechnung und ein Formular enthalten unterschiedliche Leistungsdaten. Die Demo zeigt beide Fundstellen nebeneinander und erstellt einen Entwurf für eine Rückfrage. Zu klären ist, ob der Einstieg die Dokumentenvollständigkeit, die Tarifprüfung oder die Vorbereitung einer fachlichen Leistungsprüfung sein soll.

## 4. KI-gestützte medizinische Kodierung

**Ausgangslage:** Kodierfachpersonen müssen relevante Angaben in Berichten finden und mit der erfassten Kodierung abgleichen. Die Workshopnotizen nennen TARDOC, CHOP und ICD-10-GM. Für die Demo sollten zwei Abläufe getrennt bleiben: die stationäre Diagnose- und Prozedurenkodierung (ICD-10-GM und CHOP) und die ambulante Tarifierung und Abrechnungsprüfung (TARDOC).

**Möglicher Ablauf:** Die KI zeigt zu einer bereits erfassten Position die passende Textstelle und erklärt, welche Angabe fehlt oder nicht eindeutig ist. Fehlt eine Grundlage, kann sie eine Rückfrage entwerfen, statt eine Diagnose zu unterstellen oder einen Code zu übernehmen. Kodier- oder Abrechnungsfachpersonen prüfen den Vorschlag anhand der für den Fall geltenden Regeln und Versionen.

**Demo-Beispiel:** Bei einem fiktiven stationären Aufenthalt ist eine erfasste Prozedur im OP-Bericht nicht hinreichend beschrieben. Die Demo markiert die Lücke und legt der Kodierfachperson eine Rückfrage vor. Vor einer Umsetzung ist zu klären, ob der Schwerpunkt auf der stationären Kodierprüfung oder einem separaten ambulanten Tarifbeispiel liegt.

## 5. Wissensassistent für interne Richtlinien

**Ausgangslage:** Mitarbeitende suchen Antworten zu HR, Hygiene oder internen medizinischen Arbeitsanweisungen. Eine schnelle Antwort hilft wenig, wenn unklar bleibt, welche Version gilt oder für welchen Standort oder Bereich sie gedacht ist.

**Möglicher Ablauf:** Der Assistent sucht in den freigegebenen Dokumenten, für die die Person eine Leseberechtigung hat. Er nennt Titel, Abschnitt und Version der Quelle und weist auf widersprüchliche oder fehlende Vorgaben hin. Ohne belastbare Quelle verweist er an die zuständige Stelle. Er gibt keine patientenbezogenen Empfehlungen.

**Demo-Beispiel:** Eine neue Mitarbeiterin fragt, wie sie eine lokale Hygieneschulung nachweisen soll. Der Assistent zeigt die einschlägige Passage aus einer fiktiven, freigegebenen Richtlinie und nennt die zuständige Stelle für Sonderfälle. Zu klären ist, wer Dokumente freigibt, aktualisiert und bei widersprüchlichen Vorgaben entscheidet.

## 6. KI-gestütztes Onboarding und Training mit Avataren

**Ausgangslage:** Neue Mitarbeitende sollen nicht nur Richtlinien lesen, sondern auch typische Abläufe üben können. Anders als der Wissensassistent, der eine konkrete Frage beantwortet, führt der Avatar durch ein Rollenspiel mit Lernziel, Entscheidung und anschliessendem Feedback.

**Möglicher Ablauf:** Ein Avatar spielt eine festgelegte Rolle und passt den Dialog an die Antworten der lernenden Person an. Das Feedback bezieht sich auf vorab definierte Lernziele und verweist auf freigegebenes Schulungsmaterial. Die zuständige Fachstelle prüft Inhalte und Feedback. Die Übung dient weder der Leistungsbeurteilung noch der Zertifizierung.

**Demo-Beispiel:** Ein neuer Mitarbeiter übt, wie er auf eine Anfrage zur Herausgabe eines fiktiven Dokuments reagiert. Der Avatar spielt die anfragende Person. Danach zeigt die Demo, welche Prüfschritte genannt wurden und wann die Anfrage an eine zuständige Stelle weitergeleitet werden sollte. Zu klären ist, ob ein Avatar gegenüber einem einfacheren Text- oder Sprachrollenspiel zusätzlichen Lernwert bietet.

## Nächster Schritt

Die Ideen sind in den [Katalog](../../use-cases/README.md) übernommen: Ideen 2 und 6 als neue Entwürfe UC-009 und UC-010, Ideen 1, 3 und 5 als Ergänzungen von UC-005, UC-004 und UC-008. Idee 4 ist durch UC-002 und UC-003 bereits abgedeckt. Als Nächstes mit den jeweiligen Fachteams prüfen, welche Arbeitsabläufe die Notizen tatsächlich meinen und ob die Demo-Beispiele in den Spezifikationen den Nutzen am besten zeigen.
