"""Bounded staging check. No HTTP route, presenter identity or stored results."""

import asyncio
import os
from pathlib import Path

from .checklist import Package
from .completed import load_example
from .extraction import ExtractionError, extract, model_client
from .layout import LayoutError, layout_client, read_layout
from .presentation import (
    Citation,
    InvalidReview,
    Presentation,
    Review,
    reviewed_rows,
    seal,
)
from .study import StudyError, read_study


async def check(root: Path) -> None:
    case = Package(root, "B")
    example = load_example(root, case)
    async with layout_client() as client:
        letter = await read_layout(
            client, (root / "B/physician_letter.pdf").read_bytes(), expected_pages=1
        )
        scan = await read_layout(
            client, (root / "D/course_sheet.pdf").read_bytes(), expected_pages=1
        )
    if (
        letter.deletion_warning
        or scan.deletion_warning
        or "DEMO-PAPIER-04" not in scan.content
    ):
        raise ValueError("LAYOUT_CHECK")
    documents = {"physician_letter.pdf": letter}
    async with model_client() as client:
        facts = await extract(client, documents, language="de", perspective="hospital")
    snapshot = case.evaluate(documents, facts)
    if [item.status for item in snapshot.findings] != [
        item.status for item in example.snapshot.findings
    ]:
        raise ValueError("CHECK_STARTING_PACKAGE")
    study = read_study((root / "B/available/study.pdf").read_bytes())
    if not study:
        raise ValueError("CHECK_STUDY")
    rows = reviewed_rows(
        case,
        Presentation(
            snapshot=seal(snapshot),
            language="de",
            perspective="hospital",
            reviews=(
                Review(findingId="B:first_assessment", action="correct", weeks=9),
            ),
            study=Citation(title=study.title, year=study.year),
        ),
    )
    if any(row["status"] != "present" for row in rows):
        raise ValueError("CHECK_CORRECTIONS")


if __name__ == "__main__":
    if not os.getenv("CONTAINER_APP_NAME"):
        raise SystemExit("UC001_STAGE_UNAVAILABLE")
    try:
        asyncio.run(asyncio.wait_for(check(Path("data/uc-001")), timeout=180))
    except (
        OSError,
        ValueError,
        LayoutError,
        ExtractionError,
        StudyError,
        InvalidReview,
    ):
        raise SystemExit("UC001_STAGE_FAILED") from None
    print("UC001_STAGE_VERIFIED", flush=True)
