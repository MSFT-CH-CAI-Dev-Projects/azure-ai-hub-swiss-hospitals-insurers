from unittest.mock import Mock

from test_uc001_extraction import evaluate, proposed

from check_layout import FIXTURES
from evaluate_live import check_presentation, compare, safe_detail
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
        update={"evidence": (form, report.model_copy(update={"quote": "ECOG 2"}))}
    )
    assert "clinical_condition:date" in compare(
        snapshot.model_copy(update={"findings": tuple(rows)})
    )
    rows[5] = rows[5].model_copy(
        update={"evidence": (form, report.model_copy(update={"value": form.value}))}
    )
    assert "clinical_condition:score-source" in compare(
        snapshot.model_copy(update={"findings": tuple(rows)})
    )


def test_a_value_on_the_request_cannot_replace_missing_course_sheet_evidence():
    snapshot = evaluate("A", proposed("A")[1])
    assert compare(snapshot) == []
    first, *others = snapshot.findings
    evidence = tuple(
        f
        for f in first.evidence
        if not (f.field == "dose" and f.document == "course_sheet.pdf")
    )
    first = first.model_copy(update={"evidence": evidence})
    assert "drug_and_dose:source-value:dose" in compare(
        snapshot.model_copy(update={"findings": (first, *others)})
    )


def test_localised_dose_and_original_evidence_are_both_checked():
    run = load_example(FIXTURES, Package(FIXTURES, "B"))
    draft = run.variants["fr"]["insurer"].before
    context = {"language": "fr", "perspective": "insurer"}
    view = {
        **context,
        "caseId": "B",
        "sheet": draft.sheet.model_dump(mode="json"),
        "findings": [
            {
                **fact.model_dump(mode="json"),
                **entry.model_dump(mode="json"),
                "item": fact.findingId.split(":")[1],
            }
            for fact, entry in zip(run.snapshot.findings, draft.rows, strict=True)
        ],
    }
    assert check_presentation(run.snapshot, view, context) == []
    view["findings"][5]["selectedSource"] = "course_sheet.pdf"
    assert check_presentation(run.snapshot, view, context) == [
        "clinical_condition:unexpected-edit"
    ]
    view["findings"][5]["selectedSource"] = None
    view["findings"][0].update(formValue="900 mg", evidence=[])
    assert set(check_presentation(run.snapshot, view, context)) == {
        "drug_and_dose:display:formValue",
        "drug_and_dose:presentation-evidence",
    }


def test_evaluation_records_deletion_warning_even_on_service_failure():
    response = Mock(status_code=503)
    response.json.return_value = {"detail": "LAYOUT_TIMEOUT", "deletionWarning": True}
    assert safe_detail(response) == ["deletion-warning", "LAYOUT_TIMEOUT"]
