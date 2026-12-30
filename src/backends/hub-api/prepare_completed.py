"""Prepare the fixed synthetic Case B example. Never read a presenter session."""

import argparse
import asyncio
import json
import os
from dataclasses import asdict
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from check_layout import FIXTURES
from hub_api.uc001.checklist import Package, verify
from hub_api.uc001.completed import SWISS_TIME, Example
from hub_api.uc001.extraction import ExtractionError, extract, model_client
from hub_api.uc001.layout import API_VERSION, LayoutError, layout_client, read_layout
from hub_api.uc001.presentation import (
    Citation,
    Presentation,
    Review,
    present,
    seal,
)
from hub_api.uc001.study import read_study
from hub_api.uc001.vocabulary import LANGUAGES


def run_metadata() -> dict:
    now = datetime.now(SWISS_TIME)
    return {
        "schemaVersion": 2,
        "runId": f"UC-001-B-{now:%Y-%m-%d-%H-%M}-{uuid4().hex[:12]}",
        "generatedAt": now.isoformat(),
        "generatedOn": now.date().isoformat(),
    }


async def capture() -> dict:
    case = Package(FIXTURES, "B")
    letter = "physician_letter.pdf"
    async with layout_client() as reader:
        page = await read_layout(
            reader, (FIXTURES / "B" / letter).read_bytes(), expected_pages=1
        )
    if page.deletion_warning:
        raise LayoutError("LAYOUT_DELETE_FAILED")
    print("B: one page read, deletion requested", flush=True)
    docs = {letter: page}
    async with model_client() as model:
        facts = await extract(model, docs, language="de", perspective="hospital")
    snapshot = case.evaluate(docs, facts)
    for row in snapshot.findings:
        print(row.findingId, row.status, row.reasonCode, len(row.evidence), flush=True)
    if [row.status for row in snapshot.findings] != (
        ["present"] * 7 + ["missing"] * 2 + ["present"] * 2
    ):
        for fact in facts.facts:
            if fact.document != letter or not verify(
                fact, page, case.originals[letter]["1"]
            ):
                print(
                    fact.field,
                    "null" if fact.value is None else type(fact.value).__name__,
                    "literal" if str(fact.value) in fact.quote else "not literal",
                    "words",
                    len(str(fact.value).split()),
                    "passage",
                    len(fact.quote),
                )
        raise ExtractionError("CHECK_RECORDED_FINDINGS")
    study = read_study((FIXTURES / "B/available/study.pdf").read_bytes())
    if not study:
        raise ExtractionError("CHECK_STUDY")
    run = {
        "layoutVersion": API_VERSION,
        "modelVersion": "gpt-5.1 2025-11-13",
        "pipelineVersion": 1,
        "snapshot": snapshot.model_dump(mode="json"),
        "layout": {
            "content": page.content,
            "spans": [span.model_dump() for span in page.pages[0].spans],
        },
        "study": asdict(study),
        "variants": {},
    }
    signed = seal(snapshot)
    reviews = tuple(
        Review(findingId=row.findingId, action="correct", weeks=9)
        if row.findingId == "B:first_assessment"
        else Review(findingId=row.findingId, action="accept")
        for row in snapshot.findings
    )
    for language in LANGUAGES:
        run["variants"][language] = {}
        for perspective in ("hospital", "insurer"):
            pair = {}
            initial = Presentation(
                language=language, perspective=perspective, snapshot=signed, reviews=()
            )
            corrected = Presentation(
                language=language,
                perspective=perspective,
                snapshot=signed,
                reviews=reviews,
                study=Citation(title=study.title, year=study.year),
                confirmed=True,
            )
            for phase, request in (("before", initial), ("after", corrected)):
                # The deployed regional model shares a small per-minute quota.
                for attempt in range(2):
                    await asyncio.sleep(35 if not attempt else 65)
                    try:
                        response = await present(case, request)
                        break
                    except ExtractionError as exc:
                        print(language, perspective, phase, str(exc), flush=True)
                        if attempt or str(exc) not in {
                            "EXTRACTION_UNAVAILABLE",
                            "EXTRACTION_TIMEOUT",
                        }:
                            raise
                pair[phase] = {
                    "rows": [
                        {
                            key: row[key]
                            for key in (
                                "findingId",
                                "status",
                                "reviewState",
                                "humanValue",
                                "formValue",
                                "otherValue",
                            )
                        }
                        for row in response["findings"]
                    ],
                    "sheet": response["sheet"],
                }
                print(language, perspective, phase, "captured", flush=True)
            run["variants"][language][perspective] = pair
    return {**run, **run_metadata()}


def publish_reviewed(source: Path) -> None:
    run = json.loads(source.read_bytes())
    run["review"] = {
        "role": "technical-review",
        "reviewedOn": datetime.now(SWISS_TIME).date().isoformat(),
        "generator": "prepare_completed.py",
    }
    example = Example.model_validate_json(json.dumps(run))
    example.check(Package(FIXTURES, "B"))
    if example.schemaVersion != 2:
        raise ValueError("NEW_RUN_REQUIRES_TIMESTAMP")
    destination = FIXTURES / "completed" / f"{example.runId}.json"
    destination.parent.mkdir(exist_ok=True)
    with destination.open("x", encoding="utf-8") as output:
        output.write(example.model_dump_json(indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--live", action="store_true", help="Billable synthetic run")
    mode.add_argument("--publish-reviewed", type=Path, help="Reviewed projection only")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if os.getenv("CONTAINER_APP_NAME"):
        parser.error("Use the authorised local evaluator account.")
    if args.live:
        if not args.output or args.output.exists():
            parser.error("Use a new local output path outside the deployment.")
        os.environ["AZURE_TOKEN_CREDENTIALS"] = "AzureCliCredential"
        try:
            run = asyncio.run(capture())
        except (LayoutError, ExtractionError) as error:
            raise SystemExit(str(error)) from None
        with args.output.open("x", encoding="utf-8") as output:
            json.dump(run, output, ensure_ascii=False, indent=2)
            output.write("\n")
    else:
        publish_reviewed(args.publish_reviewed)
