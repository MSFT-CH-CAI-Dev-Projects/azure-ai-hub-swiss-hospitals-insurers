"""Opt-in UC-001 evaluation. Print only timings, counts and discrepancy codes."""

import argparse
import json
import os
import time

from fastapi.testclient import TestClient

from dev import FIXTURES, local_app
from hub_api.uc001.checklist import Package, Snapshot
from hub_api.uc001.presentation import SignedSnapshot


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
                if not any(value in f.quote for f in facts):
                    issues.append(f"{item}:date")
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
        view = response.json()
        if any(view.get(key) != value for key, value in context.items()):
            issues.append("context")
        if [r["status"] for r in view["findings"]] != [
            f.status for f in snapshot.findings
        ]:
            issues.append("presentation-status")
        if perspective == "insurer":
            sheet = view["sheet"]
            if not sheet["preview"] or sheet["openPoints"] != [
                f.findingId for f in snapshot.findings if f.status != "present"
            ]:
                issues.append("preview")
        return issues


def safe_detail(response) -> list[str]:
    if response.status_code == 503:
        detail = response.json().get("detail", "")
        if (
            detail.startswith(("LAYOUT_", "EXTRACTION_", "PRESENTATION_", "ANALYSIS_"))
            and detail.replace("_", "").isalpha()
            and detail.isupper()
        ):
            return [detail]
    return []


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
