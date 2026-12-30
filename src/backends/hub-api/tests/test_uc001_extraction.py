import asyncio
import json
from unittest.mock import AsyncMock, Mock

import pytest
from pydantic import ValidationError

from check_extraction import FIXTURES, load_samples
from hub_api.uc001.checklist import Checklist, Package, outcome, unique_span
from hub_api.uc001.extraction import (
    Candidate,
    Extraction,
    ExtractionError,
    ExtractionV1,
    extract,
    literal_value,
    model_input,
)


def candidate(field, value, quote, doc="request_form.pdf", page=1):
    return Candidate(field=field, value=value, quote=quote, document=doc, page=page)


def proposed(case):
    # Independent U1 keys are test inputs only. The service never reads them.
    answers = json.loads((FIXTURES / "expected" / f"{case}.json").read_text())
    facts = []
    for finding in answers["findings"].values():
        for ref in finding["evidence"]:
            quote, doc, page = ref["quote"], ref["document"], ref["page"]
            values = finding["values"]
            if "ecog" in ref:
                facts.append(candidate("ecog", ref["ecog"], quote, doc, page))
            for field, value in values.items():
                if field == "date":
                    continue
                for part in value if isinstance(value, list) else [value]:
                    excerpt = quote
                    if field == "courseReferenced" and doc != "request_form.pdf":
                        continue
                    if field == "studyCited" and doc == "study.pdf":
                        continue
                    if field in {"reason", "listedDrug", "sideEffects"} and case == "C":
                        if doc != "request_form.pdf":
                            continue
                        excerpt = (
                            quote.split(":")[0] if field != "sideEffects" else part
                        )
                    if case == "B" and "’" in excerpt:
                        if field == "claimedBasis":
                            excerpt = "art. 71a OAMal"
                        elif field == "withoutDrug":
                            part = excerpt = "attends à une progression"
                        elif field == "withDrug":
                            part = excerpt = "objectif est une stabilisation"
                        elif field == "requestDate" and str(part) in excerpt:
                            excerpt = "oncologie, le 01.12.2026"
                        elif str(part) in excerpt:
                            excerpt = str(part)
                    if (
                        field in {"reason", "studyCited", "courseReferenced"}
                        or str(part) in excerpt
                    ):
                        facts.append(candidate(field, part, excerpt, doc, page))
    return answers, facts


def evaluate(case, facts):
    package = Package(FIXTURES, case)
    return package.evaluate(load_samples(package), Extraction(facts=facts))


@pytest.mark.parametrize("case", list("ABCD"))
def test_all_items_and_exact_original_quotes(case):
    key, facts = proposed(case)
    snapshot = evaluate(case, facts)
    pages = json.loads((FIXTURES / "pages.json").read_text())[case]
    assert len(snapshot.findings) == 11
    for finding in snapshot.findings:
        name = finding.findingId.split(":")[1]
        assert finding.status == key["findings"][name]["status"], finding.findingId
        assert finding.checkedPages
        for fact in finding.evidence:
            text = pages[fact.document][str(fact.page)]
            assert text[fact.offset : fact.offset + len(fact.quote)] == fact.quote
    if case == "A":
        assert {
            fact.page
            for fact in snapshot.findings[4].evidence
            if fact.field == "courseHistory"
        } == {1, 2}
    if case == "B":
        assert not snapshot.findings[7].evidence
        assert "study.pdf" not in snapshot.documents
    if case == "C":
        assert {fact.value for fact in snapshot.findings[5].evidence} == {1, 2}
    if case == "D":
        assert all(f.field != "courseHistory" for f in snapshot.findings[4].evidence)


@pytest.mark.parametrize(
    "change",
    [
        {"document": "unknown.pdf"},
        {"page": 0},
        {"page": 2},
        {"value": 3},
        {"quote": "A fabricated passage"},
        {"value": None},
        {"value": 3, "quote": "200 mg alle 3 Wochen"},
    ],
)
def test_unverified_values_never_become_evidence(change):
    fact = candidate("weeks", 9, "Nach 3 Zyklen (9 Wochen).")
    result = evaluate("A", [fact.model_copy(update=change)])
    assert result.findings[7].status == "unclear"
    assert not result.findings[7].evidence


def test_letter_history_keeps_only_the_explicit_medicine_in_a_longer_proposal():
    source = "Du 02.03.2026 au 15.09.2026, la patiente a reçu le traitement fictif Modèle B1."
    assert (
        literal_value("inlineHistory", "le traitement fictif Modèle B1", source)
        == "Modèle B1"
    )
    assert literal_value("inlineHistory", "Modèle B2", source) == "Modèle B2"
    assert literal_value("inlineHistory", "la patiente", source) == "la patiente"


def test_french_header_uses_only_the_matching_printed_name():
    passage = "Je vous écris au sujet de Béatrice Exemple, née le 14.05.1970."
    assert literal_value("name", "Beatrice Exemple", passage) == "Béatrice Exemple"
    assert literal_value("name", "Béatrice Démo", passage) == "Béatrice Démo"
    assert literal_value("name", "Beatrice Exemple", passage * 2) == "Beatrice Exemple"


def test_ambiguous_or_substituted_quotes_do_not_match():
    assert unique_span("2 mg  2 mg", "2 mg") is None
    assert unique_span("12 mg", "2 mg") is None
    assert unique_span("l’étude", "l'étude") is None
    assert unique_span("Démo A\n  B", "A B") == (5, "A\n  B")


def test_wrapped_adverse_effects_share_their_selected_checkbox_passage():
    package = Package(FIXTURES, "C")
    docs = load_samples(package)
    _, sources = model_input(docs, "de", "hospital")
    (passage,) = [
        text
        for doc, _, text in sources.values()
        if doc == "request_form.pdf" and "Hautausschlag" in text
    ]
    assert passage.startswith("[x] Nebenwirkungen") and "Juckreiz" in passage
    facts = [
        candidate("reason", "side_effects", passage),
        candidate("listedDrug", "Listenmuster C", passage),
        candidate("sideEffects", "Hautausschlag und Juckreiz", passage),
    ]
    assert evaluate("C", facts).findings[2].status == "present"
    assert evaluate("C", facts[1:]).findings[2].status == "missing"
    assert evaluate("C", facts[:2]).findings[2].status == "missing"
    crossed = candidate(
        "listedDrug", "Listenmuster C: Hautausschlag und Juckreiz", passage
    )
    assert evaluate("C", [facts[0], crossed, facts[2]]).findings[2].status == "unclear"
    wrong = candidate(
        "reason", "no_suitable_listed_drug", "Geplantes Schema", "course_sheet.pdf"
    )
    assert evaluate("C", [*facts, wrong]).findings[2].status == "unclear"


def test_redundant_description_does_not_duplicate_or_erase_the_scored_passage():
    _, facts = proposed("A")
    score = next(f for f in facts if f.field == "ecog")
    extra = score.model_copy(
        update={"field": "description", "value": "geht ohne Hilfe"}
    )
    row = evaluate("A", [*facts, extra]).findings[5]
    assert row.status == "present"
    assert {fact.field for fact in row.evidence} == {"ecog"}
    assert any("geht ohne Hilfe" in fact.quote for fact in row.evidence)
    wrong = extra.model_copy(update={"value": "unsupported"})
    assert evaluate("A", [*facts, wrong]).findings[5].status == "unclear"


@pytest.mark.parametrize("case", ["A", "D"])
def test_repeated_institution_uses_the_physician_and_date_row(case, monkeypatch):
    package = Package(FIXTURES, case)
    docs = load_samples(package)
    _, sources = model_input(docs, "fr", "insurer")
    (signature,) = [
        (i, text)
        for i, (key, _, text) in sources.items()
        if key == "request_form.pdf" and text.startswith("Dr. med.")
    ]
    source, quote = signature
    doctor, institution, _, date = quote.split(", ")
    headers = [
        i
        for i, (key, _, text) in sources.items()
        if key == "course_sheet.pdf" and institution in text
    ]
    assert headers
    fields = {key: [] for key in ExtractionV1.model_fields}
    fields.update(
        physician=[{"source": source, "value": doctor}],
        hospital=[{"source": i, "value": institution} for i in headers],
        requestDate=[{"source": source, "value": date}],
    )

    def run():
        monkeypatch.setattr(
            "hub_api.uc001.extraction.structured",
            AsyncMock(return_value=ExtractionV1.model_validate(fields)),
        )
        facts = asyncio.run(extract(Mock(), docs, language="fr", perspective="insurer"))
        return package.evaluate(docs, facts).findings[10]

    row = run()
    assert row.status == "present"
    (hospital,) = [f for f in row.evidence if f.field == "hospital"]
    assert (hospital.document, hospital.page, hospital.quote, hospital.value) == (
        "request_form.pdf",
        1,
        quote,
        institution,
    )
    fields["hospital"][0]["value"] = "Anderes Demo Spital"
    assert run().status == "unclear"
    fields["hospital"][0]["value"] = institution
    fields["hospital"][0]["source"] = source
    assert run().status == "present"
    fields["hospital"][0]["source"] = headers[0]
    fields["hospital"].append({"source": source, "value": None})
    assert run().status == "unclear"
    fields["hospital"].pop()
    fields["physician"].append({"source": source, "value": doctor})
    assert run().status == "present"
    fields["physician"][-1]["value"] = doctor.rsplit(" ", 1)[0]
    assert run().status == "unclear"
    fields["physician"].pop()
    fields["requestDate"] = []
    assert run().status == "unclear"


def test_attachment_heading_cannot_supply_the_requesting_institution():
    _, facts = proposed("D")
    heading = candidate(
        "hospital", "Demo Spital Nordstadt", "Demo Spital Nordstadt", "course_sheet.pdf"
    )
    row = evaluate("D", [*facts, heading]).findings[10]
    assert row.status == "present"
    assert {fact.document for fact in row.evidence} == {"request_form.pdf"}
    missing = [f for f in facts if f.field != "hospital"]
    row = evaluate("D", [*missing, heading]).findings[10]
    assert row.status == "unclear"
    assert not any(f.field == "hospital" for f in row.evidence)


def test_course_discontinuation_corroborates_but_never_supplies_missing_selection():
    _, facts = proposed("C")
    quote = (
        "01.07.2026 bis 18.11.2026 / Vorbehandlung Therapie mit Listenmuster C. "
        "Hautausschlag und Juckreiz führten zum Abbruch."
    )
    corroboration = candidate("sideEffects", "Hautausschlag", quote, "course_sheet.pdf")
    row = evaluate("C", [*facts, corroboration]).findings[2]
    assert [(f.document, f.value) for f in row.evidence if f.field == "listedDrug"] == [
        ("request_form.pdf", "Listenmuster C"),
        ("course_sheet.pdf", "Listenmuster C"),
    ]
    missing = [f for f in facts if f.field != "listedDrug"]
    assert evaluate("C", [*missing, corroboration]).findings[2].status == "missing"


def test_ambiguous_mark_is_not_rescued_by_a_different_selected_mark():
    package = Package(FIXTURES, "A")
    docs = load_samples(package)
    form = docs["request_form.pdf"]
    (page,) = form.pages
    first, *others = page.selection_marks
    weak = first.model_copy(update={"confidence": 0.1})
    docs["request_form.pdf"] = form.model_copy(
        update={
            "pages": (page.model_copy(update={"selection_marks": (weak, *others)}),)
        }
    )
    result = package.evaluate(
        docs, Extraction(facts=[candidate("claimedBasis", "71a", "[x] Art. 71a KVV")])
    )
    assert result.findings[1].status == "unclear"


def test_missing_conditional_detail_and_mismatched_citation():
    _, facts = proposed("C")
    result = evaluate("C", [f for f in facts if f.field != "listedDrug"])
    assert result.findings[2].reasonCode == "conditional_field"
    rule = Package(FIXTURES, "C").rules.items[8]
    evidence = [
        f.model_copy(update={"value": 2024})
        if f.document == "study.pdf" and f.field == "year"
        else f
        for f in result.findings[8].evidence
    ]
    assert outcome(rule, evidence, False) == ("conflict", "citation_mismatch")


def test_case_membership_and_configuration_are_checked():
    package = Package(FIXTURES, "B")
    with pytest.raises(ExtractionError, match="PACKAGE_MISMATCH"):
        package.evaluate(load_samples(Package(FIXTURES, "C")), Extraction(facts=[]))
    rules = package.rules.model_dump()
    rules["items"][1]["id"] = rules["items"][0]["id"]
    with pytest.raises(ValidationError):
        Checklist.model_validate(rules)


def test_model_receives_only_ocr_and_context_and_cannot_add_a_recommendation(
    monkeypatch,
):
    monkeypatch.setenv("AZURE_OPENAI_DEPLOYMENT_NAME", "synthetic-model")
    docs = load_samples(Package(FIXTURES, "B"))
    fields = {key: [] for key in ExtractionV1.model_fields}
    choice = Mock(
        finish_reason="stop", message=Mock(refusal=None, content=json.dumps(fields))
    )
    client = Mock()
    create = client.chat.completions.create = AsyncMock(
        return_value=Mock(choices=[choice])
    )

    def call():
        return asyncio.run(extract(client, docs, language="fr", perspective="insurer"))

    assert call().facts == []
    options = create.await_args.kwargs
    body = json.loads(options["messages"][1]["content"])
    assert set(body) == {"language", "perspective", "pages"}
    assert (body["language"], body["perspective"]) == ("fr", "insurer")
    assert [p["document"] for p in body["pages"]] == ["physician_letter.pdf"]
    assert options["response_format"]["json_schema"]["strict"]
    assert not options["store"]
    choice.message.content = json.dumps({**fields, "recommendation": "approve"})
    with pytest.raises(ExtractionError, match="EXTRACTION_INVALID"):
        call()
    choice.message.refusal = "private refusal"
    with pytest.raises(ExtractionError, match="^EXTRACTION_REFUSED$"):
        call()


def test_model_references_distinguish_the_patient_from_a_signature_and_a_study(
    monkeypatch,
):
    monkeypatch.setenv("AZURE_OPENAI_DEPLOYMENT_NAME", "synthetic-model")
    package = Package(FIXTURES, "D")
    docs = load_samples(package)
    _, sources = model_input(docs, "de", "hospital")

    def proposal(doc, value):
        source = next(
            i for i, (key, _, text) in sources.items() if key == doc and value in text
        )
        return {"source": source, "value": value}

    fields = {key: [] for key in ExtractionV1.model_fields}
    title = "Beispirol D beim Sarkom Demo-D"
    fields.update(
        patientName=[
            proposal("request_form.pdf", "Dario Demofall"),
            proposal("request_form.pdf", "Dr. med. Dana Beispiel"),
        ],
        diagnosis=[
            proposal("request_form.pdf", "Fiktives Sarkom Demo-D"),
            proposal("study.pdf", title),
        ],
        citedTitle=[proposal("request_form.pdf", f"«{title}»")],
        attachedTitle=[proposal("study.pdf", title)],
        weeks=[{"source": 9999, "value": 8}],
    )
    choice = Mock(
        finish_reason="stop", message=Mock(refusal=None, content=json.dumps(fields))
    )
    client = Mock()
    client.chat.completions.create = AsyncMock(return_value=Mock(choices=[choice]))
    facts = asyncio.run(extract(client, docs, language="de", perspective="hospital"))
    findings = package.evaluate(docs, facts).findings
    assert [f.value for f in findings[9].evidence] == ["Dario Demofall"]
    assert [f.value for f in findings[3].evidence] == ["Fiktives Sarkom Demo-D"]
    assert [f.value for f in findings[8].evidence] == [title, title]
    assert "«" in findings[8].evidence[0].quote
    assert findings[7].status == "unclear"


def test_omitted_citation_is_not_silently_cleared():
    assert evaluate("B", []).findings[8].status == "unclear"
    authors = candidate(
        "authors", "Beispiel et al.", "Beispiel et al., 2025", "physician_letter.pdf"
    )
    assert evaluate("B", [authors]).findings[8].status == "unclear"


def test_side_effects_can_be_corroborated_by_a_course_discontinuation():
    _, facts = proposed("C")
    passage = (
        "01.07.2026 bis 18.11.2026 / Vorbehandlung Therapie mit Listenmuster C. "
        "Hautausschlag und Juckreiz führten zum Abbruch."
    )
    sentence = "Hautausschlag und Juckreiz führten zum Abbruch"
    symptoms = literal_value("sideEffects", sentence, passage)
    assert symptoms == "Hautausschlag und Juckreiz"
    corroboration = candidate("sideEffects", symptoms, passage, "course_sheet.pdf")
    result = evaluate("C", [*facts, corroboration]).findings[2]
    assert result.status == "present"
    assert any(
        f.field == "sideEffects" and "führten zum Abbruch" in f.quote
        for f in result.evidence
    )
    not_in_source = "Andere Beschwerden führten zum Abbruch"
    assert literal_value("sideEffects", not_in_source, passage) == not_in_source
    for field, value in [
        ("listedDrug", "Listenmuster C"),
        ("sideEffects", "Hautausschlag"),
        ("sideEffects", "Juckreiz"),
        ("sideEffects", "Hautausschlag und Juckreiz"),
    ]:
        facts.append(candidate(field, value, passage, "course_sheet.pdf"))
    finding = evaluate("C", facts).findings[2]
    assert finding.status == "present"
    assert {f.document for f in finding.evidence if f.field == "sideEffects"} == {
        "request_form.pdf",
        "course_sheet.pdf",
    }
    wrong = candidate("sideEffects", "Listenmuster C", passage, "course_sheet.pdf")
    assert evaluate("C", [*facts, wrong]).findings[2].status == "unclear"


@pytest.mark.parametrize(
    "case,number,bad",
    [
        (
            "B",
            1,
            candidate(
                "drug",
                "Modèle B1",
                "Du 02.03.2026 au 15.09.2026, la patiente a reçu le traitement fictif Modèle B1.",
                "physician_letter.pdf",
            ),
        ),
        (
            "B",
            7,
            candidate(
                "withDrug",
                "une progression",
                "attends à une progression.",
                "physician_letter.pdf",
            ),
        ),
        (
            "C",
            3,
            candidate(
                "sideEffects",
                "Listenmuster C",
                "[x] Nebenwirkungen unter dem gelisteten Präparat Listenmuster C:",
            ),
        ),
        (
            "C",
            5,
            candidate(
                "courseHistory",
                "Hautausschlag",
                "Therapie mit Listenmuster C. Hautausschlag und Juckreiz führten zum Abbruch.",
                "course_sheet.pdf",
            ),
        ),
    ],
)
def test_neighbouring_medical_terms_are_not_interchangeable(case, number, bad):
    _, facts = proposed(case)
    replacements = [f for f in facts if f.field != bad.field] + [bad]
    finding = evaluate(case, replacements).findings[number - 1]
    assert finding.status == "unclear"
    assert all(f.field != bad.field for f in finding.evidence)


@pytest.mark.parametrize("kept", ["course_sheet.pdf", "request_form.pdf"])
def test_neither_scale_observation_can_hide_the_other(kept):
    _, facts = proposed("C")
    partial = [f for f in facts if f.field != "ecog" or f.document == kept]
    finding = evaluate("C", partial).findings[5]
    assert finding.status == "unclear"
    assert [f.document for f in finding.evidence] == [kept]


@pytest.mark.parametrize(
    "case,number,bad",
    [
        (
            "B",
            10,
            candidate(
                "name",
                "Caisse Démo",
                "Béatrice Exemple, née le 14.05.1970, assurée auprès de la Caisse Démo sous le numéro DEMO-0002.",
                "physician_letter.pdf",
            ),
        ),
        (
            "B",
            10,
            candidate(
                "name", "Dre Béatrice Démo", "Dre Béatrice Démo", "physician_letter.pdf"
            ),
        ),
        (
            "C",
            3,
            candidate("listedDrug", "Musterlin C", "Musterlin C, 80 mg alle 2 Wochen"),
        ),
        (
            "C",
            8,
            candidate(
                "assessmentTime",
                "2025",
                "«Musterlin C beim Lymphom Demo-C», Beispiel et al., 2025 (Beilage).",
            ),
        ),
    ],
)
def test_literal_text_from_the_wrong_subject_or_block_is_not_a_verified_fact(
    case, number, bad
):
    _, facts = proposed(case)
    result = evaluate(
        case, [f for f in facts if f.field not in {bad.field, "weeks"}] + [bad]
    )
    finding = result.findings[number - 1]
    assert finding.status == "unclear"
    assert all(f.field != bad.field for f in finding.evidence)


def test_repeated_header_and_dose_values_only_use_the_literal_proposed_span():
    header = "Dario Demofall, 21.02.1968, Demo Krankenkasse AG, DEMO-0004"
    assert literal_value("birthDate", header, header) == "21.02.1968"
    assert literal_value("insuredNumber", header, header) == "DEMO-0004"
    assert literal_value("name", header, header) == "Dario Demofall"
    dose = "Beispirol D, 60 mg alle 4 Wochen"
    assert literal_value("dose", dose, dose) == "60 mg alle 4 Wochen"
    assert literal_value("dose", "80 mg alle 4 Wochen", dose) == "80 mg alle 4 Wochen"
    dates = "01.01.2026 bis 01.02.2026"
    assert literal_value("requestDate", dates, dates) == dates


def test_french_sources_keep_dateline_signature_and_patient_apart():
    package = Package(FIXTURES, "B")
    docs = load_samples(package)
    _, sources = model_input(docs, "it", "insurer")
    passages = [quote for _, _, quote in sources.values()]
    (patient,) = [text for text in passages if "DEMO-0002" in text]
    assert "14.05.1970" in patient
    assert "01.12.2026" not in patient
    assert "Dre" not in patient
    for phrase in ["attends à une progression", "objectif est une stabilisation"]:
        (quote,) = [text for text in passages if phrase in text]
        assert unique_span(package.originals["physician_letter.pdf"]["1"], quote)
