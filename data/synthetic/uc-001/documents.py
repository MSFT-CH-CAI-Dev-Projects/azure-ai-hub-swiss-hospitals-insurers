"""Fictional source text only. No checklist outcomes or model answers."""

from typing import NamedTuple


class Page(NamedTuple):
    title: str
    sections: list[tuple[str, str]]


class Document(NamedTuple):
    case: str
    kind: str
    pages: list[Page]
    available: bool = False
    scan: bool = False


class Request(NamedTuple):
    patient: str
    medicine: str
    diagnosis: str
    rationale: str
    condition: str
    assessment: str
    publication: str
    physician: str


A = Request(
    "Anna Muster, 12.04.1961, Demo Krankenkasse AG, DEMO-0001",
    "Examplimab, 200 mg alle 3 Wochen",
    "Metastasiertes Karzinom, fiktiver Subtyp Demo-A",
    "Für den Subtyp Demo-A ist kein gelistetes Präparat geeignet.",
    "ECOG 1 am 30.11.2026, geht ohne Hilfe.",
    "Nach 3 Zyklen (9 Wochen).",
    "Examplimab beim Subtyp Demo-A",
    "Dr. med. Beat Beispiel",
)
C = Request(
    "Carla Testfall, 03.08.1974, Demo Krankenkasse AG, DEMO-0003",
    "Musterlin C, 80 mg alle 2 Wochen",
    "Fiktives Lymphom Demo-C",
    "Nebenwirkungen unter dem gelisteten Präparat Listenmuster C: Hautausschlag und Juckreiz.",
    "ECOG 1 am 30.11.2026.",
    "Nach 4 Zyklen (8 Wochen).",
    "Musterlin C beim Lymphom Demo-C",
    "Dr. med. Cora Beispiel",
)
D = Request(
    "Dario Demofall, 21.02.1968, Demo Krankenkasse AG, DEMO-0004",
    "Beispirol D, 60 mg alle 4 Wochen",
    "Fiktives Sarkom Demo-D",
    "Für das Sarkom Demo-D ist kein gelistetes Präparat geeignet.",
    "ECOG 1 am 30.11.2026, im Alltag selbständig.",
    "Nach 2 Zyklen (8 Wochen).",
    "Beispirol D beim Sarkom Demo-D",
    "Dr. med. Dana Beispiel",
)


def form(request: Request) -> Page:
    return Page(
        "Gesuch um Kostengutsprache",
        [
            ("Personalien und Police", request.patient),
            ("Arzneimittel und Dosis", request.medicine),
            (
                "Rechtsgrundlage",
                "[x] Art. 71a KVV     [ ] Art. 71b KVV     [ ] Art. 71c KVV",
            ),
            (
                "Geltungsbereich",
                "Auf der Spezialitätenliste, ausserhalb der Limitation.",
            ),
            ("Therapiedauer", "Zunächst bis zur ersten Verlaufskontrolle."),
            ("Begründung", "[x] " + request.rationale),
            ("Diagnose", request.diagnosis),
            ("Vorbehandlung", "Siehe beiliegendes Verlaufsblatt."),
            ("Klinischer Zustand", request.condition),
            (
                "Prognose ohne Therapie",
                "Weiteres Fortschreiten der Erkrankung erwartet.",
            ),
            ("Prognose mit Therapie", "Stabilisierung angestrebt, Verlauf offen."),
            ("Erste Beurteilung", request.assessment),
            (
                "Publikation",
                f"«{request.publication}», Beispiel et al., 2025 (Beilage).",
            ),
            ("Bemerkungen", "Gesuch vor Therapiebeginn."),
            (
                "Antrag",
                f"{request.physician}, Demo Spital Nordstadt, Onkologie, 01.12.2026",
            ),
        ],
    )


def study(request: Request) -> Page:
    return Page(
        "Fiktive Studie / Auszug",
        [
            ("Titel", request.publication),
            ("Autorenschaft", "Beat Beispiel, Ida Mustertext und Leo Demowert"),
            ("Publikation", "Demo Journal für Onkologie, 2025"),
            (
                "Fragestellung",
                f"Wie lässt sich der Verlauf im folgenden Modell beschreiben? {request.diagnosis}.",
            ),
            ("Prüfschema", request.medicine),
            (
                "Methodik",
                "Für das fiktive Studienregister wurden zwei Modellverläufe zu mehreren Zeitpunkten dokumentiert. Eine Vergleichsgruppe gab es nicht.",
            ),
            (
                "Auszug aus dem Protokoll",
                "Für einen Modellverlauf liegen zwei Einträge vor. Beim zweiten fehlt der Folgeeintrag. Die Angaben erlauben keine Aussage zum Nutzen im Einzelfall.",
            ),
        ],
    )


def course(request: Request, entries: list[tuple[str, str]]) -> Page:
    return Page(
        "Verlaufsblatt / Onkologie",
        [
            ("Demo Spital Nordstadt", request.patient),
            ("Diagnose", request.diagnosis),
            *entries,
        ],
    )


LETTER = Page(
    "Demande de garantie de prise en charge",
    [
        ("", "Hôpital fictif des Rives-Démo, service d’oncologie, le 01.12.2026"),
        ("", "Madame la Médecin-conseil, Monsieur le Médecin-conseil,"),
        (
            "",
            "Je vous écris au sujet de Béatrice Exemple, née le 14.05.1970, assurée auprès de la Caisse Démo sous le numéro DEMO-0002.",
        ),
        (
            "",
            "Je sollicite, avant le début du traitement, la prise en charge d’Exempline B, 120 mg toutes les 3 semaines. J’invoque l’art. 71a OAMal : le médicament figure sur la liste des spécialités, mais l’emploi envisagé sort de la limitation.",
        ),
        (
            "",
            "Il s’agit d’un carcinome fictif de sous-type Démo-B. Aucun autre médicament de la liste ne convient à ce sous-type.",
        ),
        (
            "",
            "Du 02.03.2026 au 15.09.2026, la patiente a reçu le traitement fictif Modèle B1. Une progression a été constatée le 20.09.2026. Le 30.11.2026, son état général correspondait à un indice ECOG 1.",
        ),
        (
            "",
            "Sans ce traitement, je m’attends à une progression. Avec celui-ci, l’objectif est une stabilisation, sans garantie de résultat.",
        ),
        (
            "",
            "Je me réfère à la publication de Beispiel et al., 2025 : «Exempline B et le sous-type Démo-B».",
        ),
        ("", "Avec mes salutations distinguées,"),
        ("", "Dre Béatrice Démo, service d’oncologie"),
    ],
)


def french_study(title="Exempline B et le sous-type Démo-B", year=2025) -> Page:
    return Page(
        "Étude fictive / Extrait",
        [
            ("Titre", title),
            ("Auteurs", "Beat Beispiel, Lise Exemple et Paul Démo"),
            ("Publication", f"Revue fictive des Rives-Démo, {year}"),
            (
                "Objet",
                "Décrire le suivi de deux parcours simulés dans un registre fictif.",
            ),
            ("Schéma étudié", "Exempline B, 120 mg toutes les 3 semaines."),
            (
                "Méthode",
                "Les observations ont été consignées à l’entrée dans le registre, puis lors des consultations. Aucun groupe témoin n’a été constitué.",
            ),
            (
                "Extrait du registre",
                "Un dossier comporte deux observations et l’autre une seule. Ces données fictives ne permettent pas d’évaluer le bénéfice individuel.",
            ),
        ],
    )


DOCUMENTS = [
    Document("A", "request_form", [form(A)]),
    Document(
        "A",
        "course_sheet",
        [
            course(
                A,
                [
                    (
                        "10.01.2026 / Erstvorstellung",
                        "Die Patientin berichtet über zunehmende Müdigkeit. Der Befund wird im fiktiven Modellregister erfasst.",
                    ),
                    (
                        "15.01.2026 bis 30.04.2026 / Erste Linie",
                        "Therapie mit Demolin A1. Bei der ersten Kontrolle unveränderter Befund.",
                    ),
                    (
                        "12.05.2026 / Verlauf",
                        "Im Vergleich zur Voruntersuchung zeigt sich eine Zunahme der Befunde. Die erste Linie wird nicht fortgesetzt.",
                    ),
                ],
            ),
            course(
                A,
                [
                    (
                        "01.06.2026 bis 15.11.2026 / Zweite Linie",
                        "Therapie mit Demolin A2. Abbruch bei erneuter Progression.",
                    ),
                    ("30.11.2026 / Sprechstunde", A.condition),
                    ("Geplantes Schema", A.medicine),
                    (
                        "Weiteres Vorgehen",
                        "Die Kostengutsprache wird vor Beginn der geplanten Behandlung angefragt.",
                    ),
                ],
            ),
        ],
    ),
    Document("A", "study", [study(A)]),
    Document("B", "physician_letter", [LETTER]),
    Document("B", "study", [french_study()], available=True),
    Document("C", "request_form", [form(C)]),
    Document(
        "C",
        "course_sheet",
        [
            course(
                C,
                [
                    (
                        "01.07.2026 bis 18.11.2026 / Vorbehandlung",
                        "Therapie mit Listenmuster C. Hautausschlag und Juckreiz führten zum Abbruch.",
                    ),
                    (
                        "30.11.2026 / Sprechstunde",
                        "ECOG 2 am 30.11.2026. Die Patientin ist gehfähig, kann aber nicht arbeiten.",
                    ),
                    ("Geplantes Schema", C.medicine),
                ],
            )
        ],
    ),
    Document("C", "study", [study(C)]),
    Document("D", "request_form", [form(D)]),
    Document(
        "D",
        "course_sheet",
        [
            Page(
                "Materialausgabe / Dezember",
                [
                    (
                        "Demo Spital Nordstadt",
                        "Interner Lieferschein für den Seminarraum West",
                    ),
                    ("Lieferdatum", "01.12.2026"),
                    ("Bestellzeichen", "DEMO-PAPIER-04"),
                    (
                        "Schreibmaterial",
                        "Zwei Schachteln Bleistifte und vier Packungen Kopierpapier A4.",
                    ),
                    (
                        "Ablage",
                        "Das Material wurde im Schrank neben dem Projektionstisch deponiert.",
                    ),
                    (
                        "Rückgabe",
                        "Leere Behälter bitte an der Materialausgabe abgeben.",
                    ),
                ],
            )
        ],
        scan=True,
    ),
    Document("D", "study", [study(D)]),
]
