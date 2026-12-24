"""Opt-in UC-001 evaluation. Print only timings, counts and discrepancy codes."""

import argparse
import json
import os
import time

from fastapi.testclient import TestClient

from dev import FIXTURES, local_app
from hub_api.uc001.checklist import Fact, Finding, Package, Snapshot, unique_span
from hub_api.uc001.extraction import ExtractionError
from hub_api.uc001.presentation import TRANSLATE, SignedSnapshot
from hub_api.uc001.vocabulary import choices


def normal(value: str) -> str:
    return " ".join(value.casefold().replace("’", "'").split()).strip(". ")


def matches(field: str, expected: object, actual: object) -> bool:
    if not isinstance(expected, str) or not isinstance(actual, str):
        return type(expected) is type(actual) and expected == actual
    left, right = normal(expected), normal(actual)
    if field == "diagnosis":
        return left.removeprefix("un ") == right.removeprefix("un ")
    if field in {"withDrug", "withoutDrug"}:
        # OCR apostrophes can split the pronouns from the supported outlook.
        return left.removeprefix("je m'").removeprefix("l'") == right.removeprefix(
            "je m'"
        ).removeprefix("l'")
    if field in {"authors", "sideEffects"}:
        return left in right.replace(" und ", ", ").replace(" et ", ", ").split(", ")
    return left == right


def overlaps(package: Package, fact: Fact, ref: dict) -> bool:
    if fact.document != ref["document"]:
        return False
    page = package.originals.get(fact.document, {}).get(str(fact.page), "")
    span = unique_span(page, ref["quote"])
    if not span:
        return False
    start = max(span[0], fact.offset)
    end = min(span[0] + len(span[1]), fact.offset + len(fact.quote))
    return start < end and bool(page[start:end].strip())


def reference_values(row: Finding, oracle: dict, package: Package) -> list[str]:
    """The same value on one page cannot stand in for another required source."""
    issues = []
    for ref in oracle["evidence"]:
        quote = normal(ref["quote"])
        local = [
            f
            for f in row.evidence
            if f.page == ref["page"] and overlaps(package, f, ref)
        ]
        if not local:
            issues.append("missing-source")
        date = oracle["values"].get("date")
        if date and not any(f.field == "ecog" and date in f.quote for f in local):
            issues.append("date")
        for field, value in oracle["values"].items():
            for part in value if isinstance(value, list) else [value]:
                if field == "date" or isinstance(part, bool):
                    continue
                if normal(str(part)) not in quote:
                    continue
                if not any(
                    f.field == field and matches(field, part, f.value) for f in local
                ):
                    issues.append(f"source-value:{field}")
    for f in row.evidence:
        if not any(overlaps(package, f, ref) for ref in oracle["evidence"]):
            issues.append(f"unexpected-source:{f.field}")
        if f.field in {"authors", "sideEffects"}:
            parts = (
                normal(str(f.value))
                .replace(" und ", ", ")
                .replace(" et ", ", ")
                .split(", ")
            )
            expected = {normal(v) for v in oracle["values"].get(f.field, [])}
            if not set(parts) <= expected:
                issues.append(f"unexpected:{f.field}")
    return issues


def compare(snapshot: Snapshot) -> list[str]:
    case = snapshot.caseId
    package = Package(FIXTURES, case)
    expected = json.loads((FIXTURES / f"expected/{case}.json").read_bytes())
    issues = []
    pages = {
        (key, i)
        for key, doc in package.documents.items()
        for i in range(1, doc["pageCount"] + 1)
    }
    if snapshot.deletionWarning:
        issues.append("deletion-warning")
    if [r.findingId for r in snapshot.findings] != [
        f"{case}:{name}" for name in expected["findings"]
    ]:
        return [*issues, "finding-membership"]
    for row in snapshot.findings:
        item = row.findingId.split(":")[1]
        oracle = expected["findings"][item]
        facts = row.evidence
        issues.extend(
            f"{item}:{issue}" for issue in reference_values(row, oracle, package)
        )
        if row.status != oracle["status"]:
            issues.append(f"{item}:status:{row.status}")
        if {(p.document, p.page) for p in row.checkedPages} != pages:
            issues.append(f"{item}:checked-pages")
        required = {(r["document"], r["page"]) for r in oracle["evidence"]}
        if not required <= {(f.document, f.page) for f in facts}:
            issues.append(f"{item}:missing-source")
        for ref in oracle["evidence"]:
            if "ecog" in ref and not any(
                f.document == ref["document"]
                and f.page == ref["page"]
                and f.field == "ecog"
                and f.value == ref["ecog"]
                for f in facts
            ):
                issues.append(f"{item}:score-source")
        for field, value in oracle["values"].items():
            if field == "date":
                continue
            for part in value if isinstance(value, list) else [value]:
                if not any(
                    f.field == field and matches(field, part, f.value) for f in facts
                ):
                    issues.append(f"{item}:value:{field}")
        for fact in facts:
            page = package.originals.get(fact.document, {}).get(str(fact.page), "")
            if not fact.quote or not page.startswith(fact.quote, fact.offset):
                issues.append(f"{item}:quote")
            values = oracle["values"].get(fact.field)
            if fact.field == "ecog" and case == "C":
                values = [
                    ref["ecog"]
                    for ref in oracle["evidence"]
                    if ref["document"] == fact.document
                ]
            allowed = values if isinstance(values, list) else [values]
            if not any(matches(fact.field, v, fact.value) for v in allowed):
                issues.append(f"{item}:unexpected:{fact.field}")
    return sorted(set(issues))


def check_presentation(snapshot: Snapshot, view: dict, context: dict) -> list[str]:
    issues = []
    if view.get("caseId") != snapshot.caseId or any(
        view.get(k) != v for k, v in context.items()
    ):
        issues.append("context")
    if len(view.get("findings", [])) != len(snapshot.findings):
        return [*issues, "presentation-count"]
    for fact_row, result in zip(snapshot.findings, view["findings"], strict=True):
        item = fact_row.findingId.split(":")[1]
        if any(result.get(k) != v for k, v in fact_row.model_dump(mode="json").items()):
            issues.append(f"{item}:presentation-evidence")
        if (
            result.get("item") != item
            or result.get("reviewState") != "open"
            or result.get("humanValue") is not None
            or result.get("selectedSource") is not None
        ):
            issues.append(f"{item}:unexpected-edit")
        for key, primary in (("formValue", True), ("otherValue", False)):
            permitted = []
            for fact in fact_row.evidence:
                if (
                    fact.document in {"request_form.pdf", "physician_letter.pdf"}
                ) != primary or type(fact.value) is bool:
                    continue
                words = [str(fact.value)]
                if fact.field in TRANSLATE:
                    try:
                        words = choices(
                            fact.field, str(fact.value), context["language"]
                        )
                    except ExtractionError:
                        issues.append(f"{item}:unsupported-wording")
                elif fact.field in {"ecog", "karnofsky"}:
                    words = [f"{fact.field.upper()} {fact.value}"]
                if words not in permitted:
                    permitted.append(words)
            displayed = (result.get(key) or "").split(" · ") if result.get(key) else []
            if len(displayed) != len(permitted) or any(
                part not in words
                for part, words in zip(displayed, permitted, strict=True)
            ):
                issues.append(f"{item}:display:{key}")
    expected_sheet = None
    if context["perspective"] == "insurer":
        expected_sheet = {
            "preview": True,
            "sections": [
                {"findingId": r.findingId, "item": r.findingId.split(":")[1]}
                for r in snapshot.findings
            ],
            "openPoints": [
                r.findingId for r in snapshot.findings if r.status != "present"
            ],
        }
    if view.get("sheet") != expected_sheet:
        issues.append("preview")
    return issues


def run(case: str, language: str, perspective: str) -> list[str]:
    # Use the same guarded local application and service clients as the live UI.
    with TestClient(
        local_app(presenter=True),
        base_url="http://127.0.0.1",
        client=("127.0.0.1", 1234),
        raise_server_exceptions=False,
    ) as client:
        context = {"language": language, "perspective": perspective}
        root = f"/api/uc-001/cases/{case}"
        started = time.monotonic()
        response = client.post(f"{root}/analyse", json=context)
        elapsed = time.monotonic() - started
        print(f"analyse={elapsed:.1f}s", end=" ", flush=True)
        if response.status_code != 200:
            return [f"analyse-http-{response.status_code}", *safe_detail(response)]
        raw = response.json()["snapshot"]
        snapshot = SignedSnapshot.model_validate_json(json.dumps(raw))
        issues = compare(snapshot)
        print(f"findings={len(snapshot.findings)}", end=" ", flush=True)
        time.sleep(35)
        started = time.monotonic()
        response = client.post(
            f"{root}/present", json={**context, "snapshot": raw, "reviews": []}
        )
        print(f"present={time.monotonic() - started:.1f}s", end=" ", flush=True)
        if response.status_code != 200:
            return [
                *issues,
                f"present-http-{response.status_code}",
                *safe_detail(response),
            ]
        return issues + check_presentation(snapshot, response.json(), context)


def safe_detail(response) -> list[str]:
    issues = []
    if response.status_code == 503:
        if response.json().get("deletionWarning"):
            issues.append("deletion-warning")
        detail = response.json().get("detail", "")
        if (
            detail.startswith(("LAYOUT_", "EXTRACTION_", "PRESENTATION_", "ANALYSIS_"))
            and detail.replace("_", "").isalpha()
            and detail.isupper()
        ):
            issues.append(detail)
    return issues


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", required=True, action="store_true")
    parser.add_argument(
        "--cases", nargs="+", choices=list("ABCD"), default=list("ABCD")
    )
    parser.add_argument("--rounds", choices=(1, 2, 3), default=3, type=int)
    args = parser.parse_args()
    if os.getenv("CONTAINER_APP_NAME"):
        parser.error("Use the authorised local evaluator account.")
    os.environ["AZURE_TOKEN_CREDENTIALS"] = "AzureCliCredential"
    failures = 0
    count = 0
    for number, (language, perspective) in enumerate(
        (("de", "hospital"), ("fr", "insurer"), ("de", "insurer"))[: args.rounds], 1
    ):
        for case in args.cases:
            if count:
                time.sleep(35)
            count += 1
            print(number, case, language, perspective, end=" ", flush=True)
            issues = run(case, language, perspective)
            print(", ".join(issues) if issues else "OK", flush=True)
            failures += bool(issues)
    print(f"{count - failures}/{count} clean runs")
    raise SystemExit(1 if failures else 0)
