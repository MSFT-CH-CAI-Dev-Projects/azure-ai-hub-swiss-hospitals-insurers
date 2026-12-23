from test_uc001_extraction import evaluate, proposed

from check_layout import FIXTURES
from evaluate_live import compare
from hub_api.uc001.checklist import Package
from hub_api.uc001.completed import load_example


def test_live_comparison_checks_more_than_status():
    snapshot = load_example(FIXTURES, Package(FIXTURES, "B")).snapshot
    assert not compare(snapshot)
    first, *others = snapshot.findings
    drug, dose = first.evidence
    wrong = dose.model_copy(update={"value": "120 mg toutes les 4 semaines"})
    row = first.model_copy(update={"evidence": (drug, wrong)})
    issues = compare(snapshot.model_copy(update={"findings": (row, *others)}))
    assert "drug_and_dose:value:dose" in issues
    assert "drug_and_dose:unexpected:dose" in issues


def test_live_comparison_requires_all_reference_pages_and_score_roles():
    snapshot = evaluate("C", proposed("C")[1])
    assert "drug_rationale:missing-source" in compare(snapshot)
    rows = list(snapshot.findings)
    form, report = rows[5].evidence
    rows[5] = rows[5].model_copy(
        update={"evidence": (form, report.model_copy(update={"value": form.value}))}
    )
    assert "clinical_condition:score-source" in compare(
        snapshot.model_copy(update={"findings": tuple(rows)})
    )
