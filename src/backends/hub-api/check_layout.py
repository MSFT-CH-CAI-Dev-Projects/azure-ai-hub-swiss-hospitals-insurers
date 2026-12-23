"""Opt-in evaluation of the initial synthetic packages, never an upload or answer key."""

import argparse
import asyncio
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from hub_api.uc001.layout import LayoutError, layout_client, read_layout

FIXTURES = Path(__file__).resolve().parents[3] / "data/synthetic/uc-001"


async def check(output: Path) -> None:
    manifest = json.loads((FIXTURES / "manifest.json").read_text(encoding="utf-8"))
    output.mkdir()
    async with layout_client() as client:
        for case in manifest["cases"]:
            case_id = case["caseId"]
            if case_id not in {"A", "B", "C", "D"}:
                raise LayoutError("LAYOUT_FIXTURE_INVALID")
            for doc in case["documents"]:
                source = (FIXTURES / doc["path"]).resolve()
                if (
                    source.parent != FIXTURES / case_id
                    or source.suffix != ".pdf"
                    or source.name != doc["key"]
                ):
                    raise LayoutError("LAYOUT_FIXTURE_INVALID")
                result = await read_layout(
                    client, source.read_bytes(), expected_pages=doc["pageCount"]
                )
                if result.deletion_warning:
                    raise LayoutError("LAYOUT_DELETE_FAILED")
                target = output / case_id / f"{source.stem}.json"
                target.parent.mkdir(exist_ok=True)
                target.write_text(
                    result.model_dump_json(indent=2) + "\n", encoding="utf-8"
                )
                print(
                    case_id,
                    doc["type"],
                    len(result.pages),
                    "page(s), deletion requested",
                )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--live", action="store_true", required=True, help="Billable Azure analysis"
    )
    parser.parse_args()
    if os.getenv("CONTAINER_APP_NAME"):
        parser.error("Use the authorised local evaluator account.")
    os.environ["AZURE_TOKEN_CREDENTIALS"] = "AzureCliCredential"
    destination = FIXTURES / "layout-samples"
    if destination.exists():
        parser.error(
            "Review and move existing samples before repeating the evaluation."
        )
    with TemporaryDirectory(dir=FIXTURES) as temp:
        samples = Path(temp) / "samples"
        try:
            asyncio.run(check(samples))
        except LayoutError as error:
            raise SystemExit(str(error)) from None
        samples.rename(destination)
