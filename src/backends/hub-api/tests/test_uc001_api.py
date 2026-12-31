import json
import shutil
from contextlib import asynccontextmanager
from unittest.mock import AsyncMock, Mock

import pytest
from fastapi.testclient import TestClient
from test_uc001_extraction import evaluate, proposed

from check_extraction import FIXTURES, load_samples
from hub_api.access import Claim, Principal
from hub_api.main import create_app
from hub_api.uc001 import api, presentation
from hub_api.uc001.checklist import Package
from hub_api.uc001.extraction import Extraction, ExtractionError
from hub_api.uc001.layout import LayoutError
from hub_api.uc001.study import MAX_STUDY_BYTES

CASES = "/api/uc-001/cases"
CONTEXT = {"language": "fr", "perspective": "insurer"}


@asynccontextmanager
async def offline():
    yield None


@pytest.fixture
def model(monkeypatch):
    def echo(client, schema, name, prompt, payload):
        return schema(
            sections=[
                presentation.Block(
                    findingId=row["findingId"],
                    values=[
                        presentation.Translated(id=f["id"], text=f["choices"][0])
                        for f in row["values"]
                    ],
                )
                for row in json.loads(payload)["sections"]
            ]
        )

    mock = AsyncMock(side_effect=echo)
    monkeypatch.setattr(presentation, "structured", mock)
    monkeypatch.setattr(presentation, "model_client", offline)
    monkeypatch.setattr(api, "layout_client", offline)
    monkeypatch.setattr(api, "model_client", offline)
    monkeypatch.setattr(
        api, "read_layout", AsyncMock(side_effect=AssertionError("unexpected OCR"))
    )
    monkeypatch.setattr(
        api, "extract", AsyncMock(side_effect=AssertionError("unexpected extraction"))
    )
    return mock


@pytest.fixture
def client(tmp_path, model):
    principal = Principal(
        auth_typ="aad",
        claims=[Claim(typ="tid", val="demo"), Claim(typ="roles", val="Presenter")],
    )
    with TestClient(
        create_app(
            tenant="demo",
            frontend=tmp_path,
            fixtures=FIXTURES,
            principal_for=lambda _: principal,
        )
    ) as client:
        yield client


def body(case):
    snap = evaluate(case, proposed(case)[1])
    return {
        **CONTEXT,
        "snapshot": presentation.seal(snap).model_dump(mode="json"),
        "reviews": [],
    }


@pytest.mark.parametrize("role,status", [(None, 401), ("Reader", 403)])
def test_all_endpoints_protected(tmp_path, role, status):
    person = (
        Principal(
            auth_typ="aad",
            claims=[Claim(typ="tid", val="demo"), Claim(typ="roles", val=role)],
        )
        if role
        else None
    )
    with TestClient(
        create_app(
            tenant="demo",
            frontend=tmp_path,
            fixtures=FIXTURES,
            principal_for=lambda _: person,
        )
    ) as c:
        for suffix in [
            "",
            "/B/documents/study.pdf",
            "/B/analyse",
            "/B/study",
            "/B/review",
            "/B/present",
        ]:
            r = c.request(
                "GET" if not suffix or suffix.endswith(".pdf") else "POST",
                CASES + suffix,
            )
            assert r.status_code == status and not r.content
            assert r.headers["cache-control"] == "no-store"
        for suffix in ("", "/B", "/UC-001-B-2026-12-23"):
            completed = c.get("/api/uc-001/completed" + suffix)
            assert completed.status_code == status and not completed.content


def test_completed_example_is_read_only_without_model_calls(client, model):
    response = client.get("/api/uc-001/completed/B")
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    run = response.json()
    listing = client.get("/api/uc-001/completed")
    assert listing.headers["cache-control"] == "no-store"
    (entry,) = listing.json()["runs"]
    assert entry == {
        "caseId": "B",
        "generatedOn": run["generatedOn"],
        "runId": f"UC-001-B-{run['generatedOn']}",
    }
    detail = client.get("/api/uc-001/completed/" + entry["runId"])
    assert detail.json() == {**run, "runId": entry["runId"]}
    assert "proof" not in run["snapshot"]
    assert run["review"]["role"] == "technical-review"
    assert set(run["variants"]) == {"de", "fr", "it", "en"}
    for views in run["variants"].values():
        assert set(views) == {"hospital", "insurer"}
        pair = views["insurer"]
        assert pair["before"]["sheet"]["openPoints"] == [
            "B:first_assessment",
            "B:publication",
        ]
        assert not pair["after"]["sheet"]["openPoints"]
        assert pair["after"]["rows"][7]["humanValue"] == 9
    assert client.post("/api/uc-001/completed/B", json={}).status_code == 405
    assert client.get("/api/uc-001/completed/A").status_code == 404
    api.read_layout.assert_not_awaited()
    api.extract.assert_not_awaited()
    model.assert_not_awaited()


def test_new_reviewed_run_keeps_catalog_available_without_legacy(monkeypatch, tmp_path):
    run_id = "UC-001-B-2026-12-23-12-05-0123456789ab"
    monkeypatch.setitem(api.PUBLISHED, run_id, f"{run_id}.json")
    root = tmp_path / "synthetic"
    shutil.copytree(FIXTURES, root, ignore=shutil.ignore_patterns(".*", "__pycache__"))
    legacy = root / "completed/B.json"
    data = json.loads(legacy.read_bytes())
    data.update(schemaVersion=2, runId=run_id, generatedAt="2026-12-23T12:05:00+01:00")
    legacy.write_text("{}")
    (root / "completed" / f"{run_id}.json").write_text(json.dumps(data))
    principal = Principal(
        auth_typ="aad",
        claims=[Claim(typ="tid", val="demo"), Claim(typ="roles", val="Presenter")],
    )
    with TestClient(
        create_app(
            tenant="demo",
            frontend=tmp_path,
            fixtures=root,
            principal_for=lambda _: principal,
        )
    ) as c:
        assert c.get("/api/demos").json()[0]["id"] == "uc-001"
        assert c.get("/api/uc-001/completed").json()["runs"][0]["runId"] == run_id
        assert c.get(f"/api/uc-001/completed/{run_id}").status_code == 200
        assert c.get("/api/uc-001/completed/B").status_code == 409


def test_broken_example_does_not_hide_other_runs(client, monkeypatch):
    monkeypatch.setitem(api.PUBLISHED, "broken", "broken.json")
    original = api.load_example

    def load(root, package, filename):
        if filename == "broken.json":
            raise ValueError("broken")
        return original(root, package, filename)

    monkeypatch.setattr(api, "load_example", load)
    listing = client.get("/api/uc-001/completed").json()
    assert listing["unavailable"]
    assert [row["runId"] for row in listing["runs"]] == [api.LEGACY_ID]
    assert client.get("/api/uc-001/completed/broken").status_code == 409
    assert client.get("/api/uc-001/completed/unknown").status_code == 404
    assert client.get("/api/uc-001/completed/B").status_code == 200


def test_absent_and_incompatible_examples_never_fall_back(client, monkeypatch, model):
    for problem, status in [(FileNotFoundError(), 404), (ValueError("private"), 409)]:
        monkeypatch.setattr(api, "load_example", Mock(side_effect=problem))
        result = client.get("/api/uc-001/completed/B")
        assert result.status_code == status and "private" not in result.text
    model.assert_not_awaited()


def test_manifest_has_only_safe_metadata_and_known_pdfs(client):
    (entry,) = client.get("/api/demos").json()
    assert entry["id"] == "uc-001"
    assert set(entry["perspectives"]) == {"hospital", "insurer"}
    response = client.get(CASES)
    assert (
        response.status_code == 200 and response.headers["cache-control"] == "no-store"
    )
    cases = response.json()["cases"]
    assert [c["caseId"] for c in cases] == list("ABCD")
    for c in cases:
        for d in c["documents"] + c["availableAttachments"]:
            assert set(d) == {"key", "language", "type", "pageCount"}
            r = client.get(f"{CASES}/{c['caseId']}/documents/{d['key']}")
            assert (
                r.content.startswith(b"%PDF-")
                and r.headers["cache-control"] == "no-store"
            )
    for suffix in (
        "B/documents/request_form.pdf",
        "A/documents/manifest.json",
        "X/documents/study.pdf",
        "D/documents/course_sheet.png",
    ):
        assert client.get(f"{CASES}/{suffix}").status_code == 404


def test_study_both_paths_and_negative_controls(client, model):
    endpoint = CASES + "/B/study"
    prepared = client.post(endpoint, json={"key": "study.pdf"}).json()
    study = prepared["study"]
    assert (
        prepared["readable"] and study["page"] == 1 and study["title"] in study["quote"]
    )
    for variant in ("reexport", "wrong-title", "wrong-year"):
        pdf = (FIXTURES / "expected/variants" / variant / "study.pdf").read_bytes()
        result = client.post(
            endpoint, content=pdf, headers={"content-type": "application/pdf"}
        ).json()
        assert (result == prepared) == (variant == "reexport")
    scan = (FIXTURES / "D/course_sheet.pdf").read_bytes()
    assert client.post(
        endpoint, content=scan, headers={"content-type": "application/pdf"}
    ).json() == {"readable": False, "study": None}
    assert (
        client.post(endpoint, json={"key": "physician_letter.pdf"}).status_code == 404
    )
    assert client.post(endpoint, content=b"not pdf").status_code == 415
    for data, status in [(b"private input", 422), (b"x" * (MAX_STUDY_BYTES + 1), 413)]:
        r = client.post(
            endpoint, content=data, headers={"content-type": "application/pdf"}
        )
        assert r.status_code == status and b"private input" not in r.content
    model.assert_not_awaited()


def test_analyse_reads_only_initial_documents_and_propagates_failures(
    client, monkeypatch
):
    doc = load_samples(Package(FIXTURES, "B"))["physician_letter.pdf"]
    reader = AsyncMock(return_value=doc)
    extraction = AsyncMock(return_value=Extraction(facts=proposed("B")[1]))
    monkeypatch.setattr(api, "read_layout", reader)
    monkeypatch.setattr(api, "extract", extraction)
    r = client.post(CASES + "/B/analyse", json=CONTEXT)
    assert r.status_code == 200 and r.json()["snapshot"]["documents"] == [
        "physician_letter.pdf"
    ]
    reader.assert_awaited_once()
    assert (
        reader.await_args.args[1] == (FIXTURES / "B/physician_letter.pdf").read_bytes()
    )
    assert extraction.await_args.kwargs == CONTEXT
    reader.side_effect = LayoutError("LAYOUT_UNREADABLE", deletion_warning=True)
    r = client.post(CASES + "/B/analyse", json=CONTEXT)
    assert r.status_code == 503 and r.json() == {
        "detail": "LAYOUT_UNREADABLE",
        "deletionWarning": True,
    }
    extraction.assert_awaited_once()


@pytest.mark.parametrize(
    "time,study,items",
    [
        (False, False, [8, 9]),
        (True, False, [9]),
        (False, True, [8]),
        (True, True, []),
    ],
)
def test_letter_transitions_do_not_repeat_extraction(client, model, time, study, items):
    request = body("B")
    if time:
        request["reviews"] = [
            {"findingId": "B:first_assessment", "action": "correct", "weeks": 9}
        ]
    if study:
        article = client.post(CASES + "/B/study", json={"key": "study.pdf"}).json()[
            "study"
        ]
        request["study"] = {"title": article["title"], "year": article["year"]}
    r = client.post(CASES + "/B/present", json=request)
    assert r.status_code == 200, r.text
    result = r.json()
    assert result["sheet"]["openPoints"] == [
        result["findings"][i - 1]["findingId"] for i in items
    ]
    assert result["sheet"]["preview"]
    timing = result["findings"][7]
    assert not timing["evidence"] and timing["humanValue"] == (9 if time else None)
    assert result["findings"][8]["evidence"][0]["quote"].startswith("Je me réfère")
    model.assert_awaited_once()
    payload = json.loads(model.await_args.args[-1])
    assert payload["language"] == "fr" and payload["perspective"] == "insurer"
    assert "humanValue" not in model.await_args.args[-1]


def test_wrong_or_unreadable_study_keeps_reference_open_without_sending_it_to_model(
    client, model
):
    request = body("B")
    for study, status in [
        ({"title": "private text", "year": 2025}, "conflict"),
        (None, "unclear"),
    ]:
        result = client.post(
            CASES + "/B/present", json={**request, "study": study}
        ).json()
        assert result["findings"][8]["status"] == status
        assert "B:publication" in result["sheet"]["openPoints"]
        assert "private text" not in model.await_args.args[-1]


@pytest.mark.parametrize(
    "review,expected",
    [
        ({"action": "accept", "source": "request_form.pdf"}, 1),
        ({"action": "correct", "source": "course_sheet.pdf"}, 2),
        ({"action": "dismiss"}, None),
    ],
)
def test_ecog_review_keeps_both_sources(client, review, expected):
    request = body("C")
    request["reviews"] = [{"findingId": "C:clinical_condition", **review}]
    result = client.post(CASES + "/C/present", json=request).json()
    item = result["findings"][5]
    assert item["humanValue"] == expected
    assert {f["value"] for f in item["evidence"]} == {1, 2}
    assert bool(result["sheet"]["openPoints"]) == (expected is None)


def test_insurer_preview_requires_all_items_reviewed_and_confirmation(client):
    request = body("A")
    endpoint = CASES + "/A/present"
    request["reviews"] = [
        {"findingId": f["findingId"], "action": "accept"}
        for f in request["snapshot"]["findings"]
    ]
    assert client.post(endpoint, json=request).json()["sheet"]["preview"]
    request["confirmed"] = True
    result = client.post(endpoint, json=request).json()
    assert not result["sheet"]["preview"]
    assert len(result["sheet"]["sections"]) == 11
    assert not result["sheet"]["openPoints"]
    request["reviews"][-1]["action"] = "dismiss"
    assert client.post(endpoint, json=request).status_code == 422
    preview = client.post(endpoint, json={**request, "confirmed": False}).json()
    assert preview["sheet"]["openPoints"] == ["A:requester"]
    request["reviews"].pop()
    assert client.post(endpoint, json=request).status_code == 422


@pytest.mark.parametrize(
    "case,edit,expected",
    [
        (
            "A",
            {"drug": "Examplimab", "mg": 200, "interval": 3},
            "Examplimab, 200 mg alle 3 Wochen",
        ),
        (
            "B",
            {"drug": "Exempline B", "mg": 120, "interval": 3},
            "Exempline B, 120 mg toutes les 3 semaines",
        ),
        (
            "B",
            {"diagnosis": "carcinome fictif de sous-type De\u0301mo-B"},
            "carcinome fictif de sous-type Démo-B",
        ),
    ],
)
def test_correction_uses_original_field_even_when_extraction_missed_it(
    client, model, case, edit, expected
):
    index = 3 if "diagnosis" in edit else 0
    facts = [
        f for f in proposed(case)[1] if f.field not in {"drug", "dose", "diagnosis"}
    ]
    snapshot = presentation.seal(evaluate(case, facts)).model_dump(mode="json")
    original = snapshot["findings"][index]
    request = {
        **CONTEXT,
        "snapshot": snapshot,
        "perspective": "hospital",
        "reviews": [
            {"findingId": original["findingId"], "action": "correct", "edit": edit}
        ],
    }
    row = client.post(f"{CASES}/{case}/review", json=request).json()["updates"][index]
    assert row["reviewState"] == "corrected" and row["status"] == "present"
    assert " ".join(row["amendment"]["quote"].split()) == expected
    assert row["amendment"]["page"] == 1
    model.assert_not_awaited()
    draft = client.post(
        f"{CASES}/{case}/present", json={**request, "perspective": "insurer"}
    ).json()
    revised = draft["findings"][index]
    assert revised["amendment"] == row["amendment"]
    assert revised["evidence"] == original["evidence"] == []
    assert original["findingId"] not in draft["sheet"]["openPoints"]
    assert expected not in model.await_args.args[-1]


@pytest.mark.parametrize("route", ["review", "present"])
def test_reject_unsupported_corrections_and_keep_verbal_changes_open(
    client, model, route
):
    request = {**body("B"), "perspective": "hospital"}
    base = {"findingId": "B:drug_and_dose", "action": "correct"}
    drug = {"drug": "Exempline B", "mg": 120, "interval": 3}
    endpoint = f"{CASES}/B/{route}"
    for review in [
        {**base, "edit": {**drug, "mg": 12}},
        {**base, "edit": {**drug, "interval": 9}},
        {**base, "edit": {**drug, "drug": "Exempline"}},
        {**base, "edit": drug, "weeks": 9},
        {**base, "edit": drug, "action": "pending"},
        {**base, "edit": drug, "findingId": "B:publication"},
        {**base, "edit": {"diagnosis": "Exempline B"}, "findingId": "B:diagnosis"},
    ]:
        response = client.post(endpoint, json={**request, "reviews": [review]})
        assert response.status_code == 422 and "Exempline" not in response.text
    model.assert_not_awaited()
    request["reviews"] = [{**base, "action": "pending"}]
    result = client.post(endpoint, json=request).json()
    row = result["updates" if route == "review" else "findings"][0]
    assert row["reviewState"] == "pending" and row["status"] == "unclear"
    assert row["amendment"] is None


def test_verbal_change_blocks_confirmation_even_if_every_other_item_is_reviewed(client):
    request = body("A")
    request["reviews"] = [
        {"findingId": row["findingId"], "action": "accept"}
        for row in request["snapshot"]["findings"]
    ]
    request["reviews"][0]["action"] = "pending"
    preview = client.post(CASES + "/A/present", json=request).json()
    assert preview["sheet"]["openPoints"] == ["A:drug_and_dose"]
    assert (
        client.post(
            CASES + "/A/present", json={**request, "confirmed": True}
        ).status_code
        == 422
    )


def test_hospital_review_checks_the_package_without_translation(client, model):
    endpoint = CASES + "/B/review"
    request = body("B")
    assert client.post(endpoint, json=request).status_code == 422
    request.update(
        perspective="hospital",
        reviews=[{"findingId": "B:first_assessment", "action": "correct", "weeks": 9}],
    )
    result = client.post(endpoint, json=request).json()["updates"]
    assert result[7]["humanValue"] == 9 and result[7]["status"] == "present"
    assert result[8]["status"] == "missing"
    assert not any("evidence" in change for change in result)
    assert client.post(endpoint, json={**request, "confirmed": True}).status_code == 422
    request["snapshot"]["findings"][8]["status"] = "present"
    assert client.post(endpoint, json=request).status_code == 409
    model.assert_not_awaited()


@pytest.mark.parametrize(
    "field,partial,edit,index",
    [
        ("dose", "200 mg", {"drug": "Examplimab", "mg": 200, "interval": 3}, 0),
        (
            "diagnosis",
            "Metastasiertes Karzinom",
            {"diagnosis": "Metastasiertes Karzinom, fiktiver Subtyp Demo-A"},
            3,
        ),
    ],
)
def test_truncated_attachment_does_not_overrule_matching_originals(
    client, field, partial, edit, index
):
    facts = [
        fact.model_copy(update={"value": partial})
        if fact.field == field and fact.document == "course_sheet.pdf"
        else fact
        for fact in proposed("A")[1]
    ]
    request = {**body("A"), "perspective": "hospital"}
    request["snapshot"] = presentation.seal(evaluate("A", facts)).model_dump(
        mode="json"
    )
    original = request["snapshot"]["findings"][index]
    assert any(f["value"] == partial for f in original["evidence"])
    request["reviews"] = [
        {"findingId": original["findingId"], "action": "correct", "edit": edit}
    ]
    for route, rows in (("review", "updates"), ("present", "findings")):
        result = client.post(CASES + "/A/" + route, json=request).json()[rows][index]
        assert result["status"] == "present" and result["amendment"]
        if route == "present":
            assert result["evidence"] == original["evidence"]


def test_partial_dose_remains_visible_and_can_be_repaired(client):
    facts = [
        fact.model_copy(update={"value": "120 mg"}) if fact.field == "dose" else fact
        for fact in proposed("B")[1]
    ]
    request = body("B")
    request["snapshot"] = presentation.seal(evaluate("B", facts)).model_dump(
        mode="json"
    )
    endpoint = CASES + "/B/present"
    before = client.post(endpoint, json=request).json()["findings"][0]
    assert before["status"] == "unclear" and "120 mg" in before["formValue"]
    request["reviews"] = [
        {
            "findingId": "B:drug_and_dose",
            "action": "correct",
            "edit": {"drug": "Exempline B", "mg": 120, "interval": 3},
        }
    ]
    after = client.post(endpoint, json=request).json()["findings"][0]
    assert after["status"] == "present" and after["evidence"] == before["evidence"]
    assert "3 semaines" in " ".join(after["amendment"]["quote"].split())


@pytest.mark.parametrize("route", ["review", "present"])
@pytest.mark.parametrize(
    "case,index", [("A", 3), ("B", 7), ("B", 8), ("C", 5), ("D", 4)]
)
def test_accept_requires_resolved_evidence(client, model, route, case, index):
    request = body(case)
    if case == "A":
        snap = evaluate("A", [*proposed("A")[1], *proposed("B")[1]])
        request["snapshot"] = presentation.seal(snap).model_dump(mode="json")
    rows = request["snapshot"]["findings"]
    assert rows[index]["status"] in {"missing", "conflict", "unclear"}
    request.update(
        perspective="hospital",
        reviews=[
            {"findingId": row["findingId"], "action": "accept"}
            for row in (rows[0], rows[index])
        ],
    )
    response = client.post(f"{CASES}/{case}/{route}", json=request)
    assert response.status_code == 422
    model.assert_not_awaited()


def test_missing_history_cannot_be_dismissed_into_existence(client):
    request = body("D")
    request.update(
        perspective="hospital",
        reviews=[{"findingId": "D:therapy_history", "action": "dismiss"}],
    )
    result = client.post(CASES + "/D/present", json=request).json()
    assert result["sheet"] is None and result["findings"][4]["status"] == "missing"
    assert result["findings"][4]["reviewState"] == "dismissed"
    assert (
        client.post(
            CASES + "/D/present", json={**request, "confirmed": True}
        ).status_code
        == 422
    )


def test_stale_cross_case_or_invalid_reviews_never_reach_model(client, model):
    request = body("B")
    endpoint = CASES + "/B/present"
    assert client.post(CASES + "/A/present", json=request).status_code == 409
    for field in ("checklistVersion", "fixtureVersion"):
        stale = {**request["snapshot"], field: 0}
        assert (
            client.post(endpoint, json={**request, "snapshot": stale}).status_code
            == 409
        )
    for review in [
        {"findingId": "B:first_assessment", "action": "correct", "weeks": -1},
        {"findingId": "B:first_assessment", "action": "accept", "weeks": 4},
        {"findingId": "B:diagnosis", "action": "correct", "weeks": 9},
        {"findingId": "B:publication", "action": "submit"},
        {"findingId": "A:diagnosis", "action": "accept"},
    ]:
        assert (
            client.post(endpoint, json={**request, "reviews": [review]}).status_code
            == 422
        )
    r = client.post(endpoint, json={**request, "notes": "never send this"})
    assert r.status_code == 422 and "never send" not in r.text
    request["snapshot"]["findings"][0]["evidence"][0]["document"] = "study.pdf"
    assert client.post(endpoint, json=request).status_code == 409
    model.assert_not_awaited()


def test_restart_invalidates_live_analysis_without_repeating_processing(
    client, model, monkeypatch
):
    request = body("B")
    endpoint = CASES + "/B/present"
    monkeypatch.setattr(presentation, "_KEY", presentation.secrets.token_bytes(32))
    stale = client.post(endpoint, json=request)
    assert stale.status_code == 409 and stale.json() == {"detail": "STALE_SNAPSHOT"}
    model.assert_not_awaited()
    api.read_layout.assert_not_awaited()
    api.extract.assert_not_awaited()
    assert client.post(endpoint, json=body("B")).status_code == 200


def test_client_prose_status_and_missing_conflict_sources_are_not_trusted(
    client, model
):
    request = body("C")
    rows = request["snapshot"]["findings"]
    rows[3]["evidence"][0]["quote"] = "private input"
    rows[5].update(
        status="present", reasonCode="fake", evidence=rows[5]["evidence"][:1]
    )
    r = client.post(CASES + "/C/present", json=request)
    assert r.status_code == 409 and r.json() == {"detail": "STALE_SNAPSHOT"}
    model.assert_not_awaited()


def test_uncertainty_cannot_be_removed_by_changing_only_the_status(client, model):
    request = body("A")
    snap = evaluate("A", [*proposed("A")[1], *proposed("B")[1]])
    request["snapshot"] = presentation.seal(snap).model_dump(mode="json")
    diagnosis = request["snapshot"]["findings"][3]
    assert diagnosis["status"] == "unclear"
    diagnosis["status"] = "present"
    assert client.post(CASES + "/A/present", json=request).status_code == 409
    model.assert_not_awaited()


@pytest.mark.parametrize(
    "action,source", [("correct", "request_form.pdf"), ("accept", "course_sheet.pdf")]
)
def test_review_action_must_agree_with_selected_observation(client, action, source):
    request = body("C")
    request["reviews"] = [
        {"findingId": "C:clinical_condition", "action": action, "source": source}
    ]
    assert client.post(CASES + "/C/present", json=request).status_code == 422


def test_unreadable_scan_is_a_handover_not_a_negative(client, monkeypatch):
    docs = load_samples(Package(FIXTURES, "D"))
    reader = AsyncMock(
        side_effect=[
            docs["request_form.pdf"],
            LayoutError("LAYOUT_UNREADABLE"),
            docs["study.pdf"],
        ]
    )
    monkeypatch.setattr(api, "read_layout", reader)
    monkeypatch.setattr(
        api, "extract", AsyncMock(return_value=Extraction(facts=proposed("D")[1]))
    )
    snap = client.post(CASES + "/D/analyse", json=CONTEXT).json()["snapshot"]
    result = client.post(
        CASES + "/D/present", json={**CONTEXT, "snapshot": snap, "reviews": []}
    ).json()
    assert result["findings"][4]["status"] == "unclear"
    assert result["findings"][4]["reasonCode"] == "course_unreadable"
    assert result["findings"][0]["status"] == "present"


@pytest.mark.parametrize(
    "text",
    [
        "Kostenübernahme bewilligt.",
        "Prise en charge accordée.",
        "Deny the request.",
        "Category A. The insurer should pay for this treatment.",
        "200 mg every 3 days",
        "200 mg ogni 3 ore",
    ],
)
def test_translations_are_limited_to_verified_choices(client, model, text):
    echo = model.side_effect

    def change(*args):
        output = echo(*args)
        row = output.sections[0 if text.startswith("200") else 3]
        row.values[0] = row.values[0].model_copy(update={"text": text})
        return output

    model.side_effect = change
    response = client.post(CASES + "/A/present", json=body("A"))
    assert response.status_code == 503 and text not in response.text


@pytest.mark.parametrize(
    "fault", ["unknown", "omitted", "recommendation", "dose", "timeout"]
)
def test_untrusted_presentation_result_never_returned(client, model, fault):
    echo = model.side_effect

    def alter(*args):
        if fault == "timeout":
            raise ExtractionError("EXTRACTION_TIMEOUT")
        result = echo(*args)
        if fault == "omitted":
            result.sections.pop()
        else:
            entry = result.sections[0].values[0]
            change = {
                "unknown": {"id": 999},
                "recommendation": {"text": "Recommend approval"},
                "dose": {"text": "500 mg"},
            }[fault]
            result.sections[0].values[0] = entry.model_copy(update=change)
        return result

    model.side_effect = alter
    r = client.post(CASES + "/A/present", json=body("A"))
    assert r.status_code == 503 and "approval" not in r.text
