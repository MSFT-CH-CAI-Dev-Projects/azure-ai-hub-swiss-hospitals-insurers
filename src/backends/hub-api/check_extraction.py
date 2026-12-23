"""Opt-in regional model evaluation on reviewed OCR projections only."""

import argparse
import asyncio
import os

from check_layout import FIXTURES
from hub_api.uc001.checklist import Package
from hub_api.uc001.extraction import ExtractionError, extract, model_client
from hub_api.uc001.layout import LayoutDocument


def load_samples(package: Package) -> dict[str, LayoutDocument]:
    root = FIXTURES / "layout-samples" / package.case_id
    return {
        key: LayoutDocument.model_validate_json(
            (root / key).with_suffix(".json").read_bytes()
        )
        for key in package.documents
    }


async def check(args: argparse.Namespace) -> None:
    async with model_client() as client:
        for i, case in enumerate(args.cases):
            if i:
                # The evaluation shares a small regional tokens-per-minute quota.
                await asyncio.sleep(61)
            package = Package(FIXTURES, case)
            docs = load_samples(package)
            facts = await extract(
                client, docs, language=args.language, perspective=args.perspective
            )
            result = package.evaluate(docs, facts)
            print(case, len(facts.facts), "candidates", flush=True)
            for finding in result.findings:
                print(
                    finding.findingId,
                    finding.status,
                    finding.reasonCode,
                    len(finding.evidence),
                    flush=True,
                )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--live", required=True, action="store_true", help="Billable GPT calls"
    )
    parser.add_argument(
        "--cases", nargs="+", choices=list("ABCD"), default=list("ABCD")
    )
    parser.add_argument("--language", choices=["de", "fr", "it", "en"], default="de")
    parser.add_argument(
        "--perspective", choices=["hospital", "insurer"], default="hospital"
    )
    args = parser.parse_args()
    if os.getenv("CONTAINER_APP_NAME"):
        parser.error("Use the authorised local evaluator account.")
    os.environ["AZURE_TOKEN_CREDENTIALS"] = "AzureCliCredential"
    try:
        asyncio.run(check(args))
    except ExtractionError as error:
        raise SystemExit(str(error)) from None
