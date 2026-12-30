import asyncio
import json
from contextlib import asynccontextmanager
from dataclasses import asdict
from unittest.mock import AsyncMock

import pytest
from test_uc001_extraction import proposed

from check_extraction import FIXTURES, load_samples
from hub_api.uc001 import release
from hub_api.uc001.checklist import Package
from hub_api.uc001.completed import Example, load_example
from hub_api.uc001.extraction import Extraction
from hub_api.uc001.study import read_study
from prepare_completed import run_metadata


def test_new_runs_disambiguate_same_minute_and_validate_swiss_timestamp():
    data = json.loads((FIXTURES / "completed/B.json").read_bytes())
    package = Package(FIXTURES, "B")
    identifiers = set()
    for suffix in ("0123456789ab", "0123456789ac"):
        data.update(
            schemaVersion=2,
            runId=f"UC-001-B-2026-12-23-12-05-{suffix}",
            generatedAt="2026-12-23T12:05:00+01:00",
        )
        run = Example.model_validate_json(json.dumps(data))
        run.check(package)
        identifiers.add(run.descriptor()["runId"])
    assert len(identifiers) == 2
    assert run_metadata()["runId"] != run_metadata()["runId"]
    for bad in (
        "2026-12-23T12:05:00",
        "2026-12-23T12:05:00+02:00",
        "2026-12-22T12:05:00+01:00",
    ):
        with pytest.raises(ValueError):
            Example.model_validate_json(json.dumps({**data, "generatedAt": bad})).check(
                package
            )


def test_staging_requires_the_actual_scan_and_verified_corrections(monkeypatch):
    @asynccontextmanager
    async def offline():
        yield None

    letter = load_samples(Package(FIXTURES, "B"))["physician_letter.pdf"]
    scan = load_samples(Package(FIXTURES, "D"))["course_sheet.pdf"]
    reader = AsyncMock(side_effect=[letter, scan, letter, letter])
    model = AsyncMock(return_value=Extraction(facts=proposed("B")[1]))
    monkeypatch.setattr(release, "layout_client", offline)
    monkeypatch.setattr(release, "model_client", offline)
    monkeypatch.setattr(release, "read_layout", reader)
    monkeypatch.setattr(release, "extract", model)
    asyncio.run(release.check(FIXTURES))
    with pytest.raises(ValueError, match="LAYOUT_CHECK"):
        asyncio.run(release.check(FIXTURES))
    model.assert_awaited_once()


def test_completed_sources_match_the_actual_letter_and_study():
    example = load_example(FIXTURES, Package(FIXTURES, "B"))
    study = read_study((FIXTURES / "B/available/study.pdf").read_bytes())
    assert example.study.model_dump() == asdict(study)
    expected = json.loads((FIXTURES / "expected/B.json").read_bytes())
    for row in example.snapshot.findings:
        item = row.findingId.split(":")[1]
        assert row.status == expected["findings"][item]["status"]
        assert all(f.document == "physician_letter.pdf" for f in row.evidence)
    for views in example.variants.values():
        for view in views.values():
            assert view.before.rows[7].humanValue is None
            assert view.after.rows[7].humanValue == 9
            assert view.before.rows[7].formValue is None
            assert view.after.rows[7].formValue is None
            assert view.after.rows[8].reviewState == "accepted"


@pytest.mark.parametrize(
    "change",
    ["extra", "source", "version", "variant", "points", "dose", "evidence", "page"],
)
def test_incomplete_or_inconsistent_projection_is_not_displayed(change):
    data = json.loads((FIXTURES / "completed/B.json").read_bytes())
    if change == "extra":
        data["snapshot"]["proof"] = "not for replay"
    elif change == "source":
        data["snapshot"]["findings"][0]["evidence"][0]["offset"] += 1
    elif change == "version":
        data["snapshot"]["fixtureVersion"] += 1
    elif change == "variant":
        del data["variants"]["it"]["hospital"]
    elif change == "dose":
        data["variants"]["en"]["insurer"]["after"]["rows"][0]["formValue"] = "12 mg"
    elif change == "evidence":
        data["snapshot"]["findings"][0]["evidence"] = []
    elif change == "page":
        data["snapshot"]["findings"][0]["checkedPages"][0]["page"] = 2
    else:
        data["variants"]["fr"]["insurer"]["before"]["sheet"]["openPoints"] = []
    with pytest.raises(ValueError):
        Example.model_validate_json(json.dumps(data)).check(Package(FIXTURES, "B"))
