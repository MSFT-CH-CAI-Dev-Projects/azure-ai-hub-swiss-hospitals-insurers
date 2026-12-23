import json
from dataclasses import asdict

import pytest

from check_layout import FIXTURES
from hub_api.uc001.checklist import Package
from hub_api.uc001.completed import Example, load_example
from hub_api.uc001.study import read_study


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
