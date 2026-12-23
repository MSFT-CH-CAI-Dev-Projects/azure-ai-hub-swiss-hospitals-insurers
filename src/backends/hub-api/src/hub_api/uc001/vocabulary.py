"""Only allow factual wording supported by the supplied document vocabulary."""

import re

from .extraction import ExtractionError, Language

LANGUAGES = ("de", "fr", "it", "en")

TERMS = {
    "no_suitable_listed_drug": (
        "Kein geeignetes Listenpräparat",
        "Aucun médicament adapté sur la liste",
        "Nessun medicamento adatto nell’elenco",
        "No suitable listed medicine",
    ),
    "side_effects": (
        "Nebenwirkungen",
        "Effets indésirables",
        "Effetti indesiderati",
        "Side effects",
    ),
    "rash": ("Hautausschlag", "Éruption cutanée", "Eruzione cutanea", "Rash"),
    "itch": ("Juckreiz", "Démangeaisons", "Prurito", "Itching"),
    "walking": (
        "Geht ohne Hilfe",
        "Marche sans aide",
        "Cammina senza aiuto",
        "Walks unaided",
    ),
    "independent": (
        "Im Alltag selbständig",
        "Autonome au quotidien",
        "Autonomo nella vita quotidiana",
        "Independent in daily life",
    ),
    "limited": (
        "Gehfähig, nicht arbeitsfähig",
        "Peut marcher, ne peut pas travailler",
        "Può camminare, non può lavorare",
        "Can walk, cannot work",
    ),
    "progression": (
        "Progression erwartet",
        "Progression attendue",
        "Progressione prevista",
        "Progression expected",
    ),
    "progression_long": (
        "Fortschreiten der Erkrankung erwartet",
        "Une progression de la maladie est attendue",
        "Si prevede una progressione della malattia",
        "Disease progression is expected",
    ),
    "stable": (
        "Stabilisierung angestrebt",
        "Objectif de stabilisation",
        "Obiettivo di stabilizzazione",
        "Stabilisation sought",
    ),
    "stable_open": (
        "Stabilisierung angestrebt, Verlauf offen",
        "Stabilisation visée, résultat incertain",
        "Si mira alla stabilizzazione, esito incerto",
        "Stabilisation sought, outcome uncertain",
    ),
    "carcinoma": (
        "Fiktives Karzinom, Subtyp",
        "Carcinome fictif de sous-type",
        "Carcinoma fittizio, sottotipo",
        "Fictional carcinoma, subtype",
    ),
    "metastatic": (
        "Metastasiertes Karzinom, fiktiver Subtyp",
        "Carcinome métastatique, sous-type fictif",
        "Carcinoma metastatico, sottotipo fittizio",
        "Metastatic carcinoma, fictional subtype",
    ),
    "lymphoma": (
        "Fiktives Lymphom",
        "Lymphome fictif",
        "Linfoma fittizio",
        "Fictional lymphoma",
    ),
    "sarcoma": (
        "Fiktives Sarkom",
        "Sarcome fictif",
        "Sarcoma fittizio",
        "Fictional sarcoma",
    ),
}


def choices(field: str, value: str, language: Language) -> list[str]:
    """Translate verified phrases; never turn missing evidence into a model prompt."""
    i = LANGUAGES.index(language)
    text = value.casefold()

    def term(name):
        return TERMS[name][i]

    if field == "reason" and value in {"no_suitable_listed_drug", "side_effects"}:
        return [term(value)]
    if field == "dose":
        dose = re.fullmatch(
            r"(\d+) mg (?:alle|toutes les) (\d+) (?:Wochen|semaines)", value
        )
        if dose:
            interval = (
                "alle {} Wochen",
                "toutes les {} semaines",
                "ogni {} settimane",
                "every {} weeks",
            )[i]
            return [f"{dose[1]} mg {interval.format(dose[2])}"]
    if field == "assessmentTime":
        cycles = re.search(r"(\d+) (?:Zyklen|cycles)", value)
        if cycles:
            return [
                (
                    "Nach {} Zyklen",
                    "Après {} cycles",
                    "Dopo {} cicli",
                    "After {} cycles",
                )[i].format(cycles[1])
            ]
    if field == "diagnosis":
        subtype = re.search(r"\bD[ée]mo-[A-Z]\b", value)
        if subtype:
            for keyword, key in (
                ("metastasiert", "metastatic"),
                ("carcinome", "carcinoma"),
                ("lymphom", "lymphoma"),
                ("sarkom", "sarcoma"),
            ):
                if keyword in text:
                    return [f"{term(key)} {subtype[0]}"]
    if field == "withoutDrug" and ("fortschreiten" in text or "progression" in text):
        return [term("progression"), term("progression_long")]
    if field == "withDrug" and "stabilis" in text:
        return (
            [term("stable"), term("stable_open")]
            if "offen" in text or "sans garantie" in text
            else [term("stable")]
        )
    if field == "sideEffects":
        effects = [
            term(key)
            for word, key in (("hautausschlag", "rash"), ("juckreiz", "itch"))
            if word in text
        ]
        if effects:
            return [", ".join(effects)]
    if field == "description":
        if "ohne hilfe" in text:
            return [term("walking")]
        if "selbständig" in text:
            return [term("independent")]
        if "gehfähig" in text and "nicht arbeiten" in text:
            return [term("limited")]
    raise ExtractionError("PRESENTATION_INVALID")
