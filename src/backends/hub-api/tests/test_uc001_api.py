import asyncio
import json
import multiprocessing
from concurrent.futures import ProcessPoolExecutor
from contextlib import asynccontextmanager
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest
from azure.core.exceptions import AzureError, ResourceNotFoundError
from azure.keyvault.keys import KeyVaultKey
from azure.keyvault.keys.crypto import SignatureAlgorithm, SignResult
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding, rsa, utils
from fastapi.testclient import TestClient
from test_uc001_extraction import evaluate, proposed

from check_extraction import FIXTURES, load_samples
from hub_api.access import Claim, Principal
from hub_api.main import create_app
from hub_api.uc001 import api, presentation, signing
from hub_api.uc001.checklist import Package
from hub_api.uc001.extraction import Extraction, ExtractionError
from hub_api.uc001.layout import LayoutError
from hub_api.uc001.study import MAX_STUDY_BYTES

CASES = "/api/uc-001/cases"
CONTEXT = {"language": "fr", "perspective": "insurer"}
KEY_URI = "https://kv-hub-aaaaaaaaaaaaa.vault.azure.net/keys/uc-001-snapshot"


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
        "snapshot": asyncio.run(signing.seal(snap)).model_dump(mode="json"),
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
            "/B/present",
        ]:
            r = c.request(
                "GET" if not suffix or suffix.endswith(".pdf") else "POST",
                CASES + suffix,
            )
            assert r.status_code == status and not r.content
            assert r.headers["cache-control"] == "no-store"


def test_manifest_has_only_safe_metadata_and_known_pdfs(client):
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


@pytest.fixture
def container(monkeypatch):
    monkeypatch.setenv("CONTAINER_APP_NAME", "ca-hub-aaaaaaaaaaaaa")
    monkeypatch.setenv("UC001_SNAPSHOT_KEY_URI", KEY_URI)
    monkeypatch.setenv("AZURE_TOKEN_CREDENTIALS", "ManagedIdentityCredential")
    monkeypatch.setenv("AZURE_CLIENT_ID", "test-identity")
    monkeypatch.setattr(signing, "DefaultAzureCredential", lambda **kw: AsyncMock())


def public_key(version, modulus, uri=KEY_URI):
    return KeyVaultKey(
        f"{uri}/{version}",
        attributes=SimpleNamespace(enabled=True, not_before=None, expires=None),
        kty="RSA",
        key_ops=["sign", "verify"],
        n=modulus,
        e=b"\x01\x00\x01",
    )


def verify_in_new_process(snapshot_json, public_keys):
    # The new process gets public material only, with a different latest version.
    async def lookup(name, version=None):
        assert name == "uc-001-snapshot"
        selected = version or "b" * 32
        return public_key(
            selected, public_keys[selected], KEY_URI.replace("/keys/", ":443/keys/")
        )

    with (
        patch.object(signing, "DefaultAzureCredential", return_value=AsyncMock()),
        patch.object(signing.KeyClient, "get_key", side_effect=lookup),
    ):
        snapshot = signing.SignedSnapshot.model_validate_json(snapshot_json)
        return asyncio.run(signing.authentic(snapshot))


def test_replica_handoff_and_rotation_preserve_only_the_original_analysis(
    client, model, container, monkeypatch
):
    private = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    other = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    keys = {
        version: key.public_key().public_numbers().n.to_bytes(256, "big")
        for version, key in [("a" * 32, private), ("b" * 32, other)]
    }
    latest = "a" * 32

    async def lookup(name, version=None):
        selected = version or latest
        return public_key(selected, keys[selected])

    async def sign(crypto, algorithm, digest):
        assert crypto.key_id == f"{KEY_URI}/{latest}"
        assert algorithm == SignatureAlgorithm.ps256 and len(digest) == 32
        signature = private.sign(
            digest,
            padding.PSS(mgf=padding.MGF1(hashes.SHA256()), salt_length=32),
            utils.Prehashed(hashes.SHA256()),
        )
        return SignResult(crypto.key_id, algorithm, signature)

    monkeypatch.setattr(signing.KeyClient, "get_key", AsyncMock(side_effect=lookup))
    monkeypatch.setattr(signing.CryptographyClient, "sign", sign)
    monkeypatch.setenv(
        "UC001_SNAPSHOT_KEY_URI", KEY_URI.replace("/keys/", ":443/keys/")
    )
    request = body("B")
    monkeypatch.setenv("UC001_SNAPSHOT_KEY_URI", KEY_URI)
    latest = "b" * 32
    snapshot = request["snapshot"]
    with ProcessPoolExecutor(
        max_workers=1, mp_context=multiprocessing.get_context("spawn")
    ) as pool:
        assert pool.submit(verify_in_new_process, json.dumps(snapshot), keys).result(20)
    endpoint = CASES + "/B/present"
    assert client.post(endpoint, json=request).status_code == 200
    snapshot["findings"][0]["status"] = "unclear"
    assert client.post(endpoint, json=request).status_code == 409
    model.assert_awaited_once()


def test_vault_failures_do_not_fall_back_or_leak_details(
    client, model, container, monkeypatch
):
    lookup = AsyncMock(side_effect=AzureError("private service detail"))
    monkeypatch.setattr(signing.KeyClient, "get_key", lookup)
    doc = load_samples(Package(FIXTURES, "B"))["physician_letter.pdf"]
    monkeypatch.setattr(api, "read_layout", AsyncMock(return_value=doc))
    monkeypatch.setattr(
        api, "extract", AsyncMock(return_value=Extraction(facts=proposed("B")[1]))
    )
    result = client.post(CASES + "/B/analyse", json=CONTEXT)
    assert result.status_code == 503
    assert result.json() == {"detail": "SIGNING_UNAVAILABLE", "deletionWarning": False}
    with monkeypatch.context() as local:
        local.delenv("CONTAINER_APP_NAME")
        request = body("B")
    endpoint = CASES + "/B/present"
    assert client.post(endpoint, json=request).status_code == 409
    request["snapshot"]["proof"] = "a" * 32 + "." + "0" * 512
    result = client.post(endpoint, json=request)
    assert result.status_code == 503 and result.json() == {
        "detail": "SIGNING_UNAVAILABLE"
    }
    lookup.side_effect = ResourceNotFoundError()
    assert client.post(endpoint, json=request).status_code == 409
    monkeypatch.setenv("UC001_SNAPSHOT_KEY_URI", KEY_URI + "/another-key")
    result = client.post(endpoint, json=request)
    assert result.status_code == 503
    assert result.json() == {"detail": "SIGNING_CONFIGURATION_INVALID"}
    model.assert_not_awaited()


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
    request["reviews"].pop()
    assert client.post(endpoint, json=request).status_code == 422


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
    request["snapshot"] = asyncio.run(signing.seal(snap)).model_dump(mode="json")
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
