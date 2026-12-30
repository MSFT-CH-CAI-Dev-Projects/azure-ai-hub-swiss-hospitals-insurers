"""Read the published Case B projection. Never start analysis on this path."""

import re
from datetime import date
from pathlib import Path
from typing import Literal
from zoneinfo import ZoneInfo

from pydantic import AwareDatetime

from .checklist import (
    Finding,
    Package,
    PageRef,
    Snapshot,
    original_fact,
    outcome,
    unique_span,
)
from .extraction import Candidate, Contract, ExtractionError, Language, Perspective
from .layout import API_VERSION
from .presentation import TRANSLATE
from .vocabulary import LANGUAGES, choices

SWISS_TIME = ZoneInfo("Europe/Zurich")
LEGACY_ID = "UC-001-B-2026-12-23"
PUBLISHED = {LEGACY_ID: "B.json"}


class PageSpan(Contract):
    offset: int
    length: int


class TextPage(Contract):
    content: str
    spans: tuple[PageSpan, ...]


class StudyRecord(Contract):
    title: str
    year: int
    authors: tuple[str, ...]
    page: int
    quote: str


class Entry(Contract):
    findingId: str
    status: Literal["present", "missing"]
    reviewState: Literal["open", "accepted", "corrected"]
    humanValue: int | None
    formValue: str | None
    otherValue: str | None

    def check_display(self, finding: Finding, language: Language) -> None:
        allowed = []
        for fact in finding.evidence:
            if type(fact.value) is bool:
                continue
            if fact.field in TRANSLATE:
                try:
                    words = choices(fact.field, str(fact.value), language)
                except ExtractionError:
                    raise ValueError("INVALID_WORDING") from None
            elif fact.field in {"ecog", "karnofsky"}:
                words = [f"{fact.field.upper()} {fact.value}"]
            else:
                words = [str(fact.value)]
            if words not in allowed:
                allowed.append(words)
        parts = self.formValue.split(" · ") if self.formValue is not None else []
        if (
            self.otherValue is not None
            or len(parts) != len(allowed)
            or any(
                part not in words for part, words in zip(parts, allowed, strict=True)
            )
        ):
            raise ValueError("INVALID_WORDING")


class Section(Contract):
    findingId: str
    item: str


class Sheet(Contract):
    preview: bool
    sections: tuple[Section, ...]
    openPoints: tuple[str, ...]


class Draft(Contract):
    rows: tuple[Entry, ...]
    sheet: Sheet | None


class Comparison(Contract):
    before: Draft
    after: Draft


class TechnicalReview(Contract):
    role: Literal["technical-review"]
    reviewedOn: date
    generator: Literal["prepare_completed.py"]


class Example(Contract):
    schemaVersion: Literal[1, 2]
    runId: str | None = None
    generatedAt: AwareDatetime | None = None
    pipelineVersion: Literal[1]
    generatedOn: date
    layoutVersion: str
    modelVersion: Literal["gpt-5.1 2025-11-13"]
    snapshot: Snapshot
    layout: TextPage
    study: StudyRecord
    variants: dict[Language, dict[Perspective, Comparison]]
    review: TechnicalReview

    def descriptor(self) -> dict:
        if self.schemaVersion == 1:
            if {"runId", "generatedAt"} & self.model_fields_set:
                raise ValueError("INVALID_LEGACY_RUN")
            run_id = f"UC-001-B-{self.generatedOn}"
        else:
            if not self.generatedAt or not self.runId:
                raise ValueError("MISSING_RUN_METADATA")
            local = self.generatedAt.astimezone(SWISS_TIME)
            if (
                local.date() != self.generatedOn
                or local.utcoffset() != self.generatedAt.utcoffset()
                or not re.fullmatch(
                    rf"UC-001-B-{local:%Y-%m-%d-%H-%M}-[0-9a-f]{{12}}", self.runId
                )
            ):
                raise ValueError("INVALID_RUN_METADATA")
            run_id = self.runId
        return {
            "runId": run_id,
            "caseId": self.snapshot.caseId,
            "generatedOn": self.generatedOn.isoformat(),
            **(
                {"generatedAt": self.generatedAt.isoformat()}
                if self.generatedAt
                else {}
            ),
        }

    def check(self, package: Package) -> None:
        self.descriptor()
        original = self.snapshot
        ids = tuple(f"B:{rule.id}" for rule in package.rules.items)
        if (
            original.caseId != "B"
            or original.fixtureVersion != package.version
            or original.checklistVersion != package.rules.checklistVersion
            or original.documents != tuple(package.documents)
            or original.deletionWarning
            or self.layoutVersion != API_VERSION
            or self.generatedOn > self.review.reviewedOn
            or not self.layout.content.strip()
            or not self.layout.spans
            or any(
                span.offset < 0
                or span.length <= 0
                or span.offset + span.length > len(self.layout.content)
                for span in self.layout.spans
            )
            or set(self.variants) != set(LANGUAGES)
            or tuple(row.findingId for row in original.findings) != ids
        ):
            raise ValueError("INCOMPATIBLE_EXAMPLE")
        citation = {fact.field: fact.value for fact in original.findings[8].evidence}
        if (
            citation.get("title") != self.study.title
            or citation.get("year") != self.study.year
            or self.study.page != 1
            or self.study.title not in self.study.quote
        ):
            raise ValueError("INVALID_CITATION")
        pages = (PageRef(document="physician_letter.pdf", page=1),)
        for rule, item in zip(package.rules.items, original.findings, strict=True):
            if (
                item.status != ("missing" if item.findingId in ids[7:9] else "present")
                or item.checkedPages != pages
                or (item.status, item.reasonCode)
                != outcome(rule, list(item.evidence), False)
            ):
                raise ValueError("INVALID_FINDING")
            for fact in item.evidence:
                text = package.originals.get(fact.document, {}).get(str(fact.page), "")
                candidate = Candidate(**fact.model_dump(exclude={"offset"}))
                if (
                    fact.field not in rule.fields
                    or original_fact(candidate, text) != fact
                    or not unique_span(self.layout.content, fact.quote)
                ):
                    raise ValueError("INVALID_SOURCE")
        for language, views in self.variants.items():
            if set(views) != {"hospital", "insurer"}:
                raise ValueError("INCOMPLETE_EXAMPLE")
            for role, pair in views.items():
                for after, draft in ((False, pair.before), (True, pair.after)):
                    if tuple(row.findingId for row in draft.rows) != ids:
                        raise ValueError("INVALID_DRAFT")
                    for i, row in enumerate(draft.rows):
                        row.check_display(original.findings[i], language)
                        timing = after and row.findingId == "B:first_assessment"
                        if (
                            row.status
                            != ("present" if after else original.findings[i].status)
                            or row.humanValue != (9 if timing else None)
                            or row.reviewState
                            != (
                                "corrected"
                                if timing
                                else "accepted"
                                if after
                                else "open"
                            )
                        ):
                            raise ValueError("INVALID_REVIEW")
                    sheet = draft.sheet
                    if role == "hospital" and sheet is None:
                        continue
                    if (
                        role != "insurer"
                        or not sheet
                        or sheet.preview == after
                        or sheet.openPoints != (() if after else ids[7:9])
                        or tuple(s.findingId for s in sheet.sections) != ids
                        or any(f"B:{s.item}" != s.findingId for s in sheet.sections)
                    ):
                        raise ValueError("INVALID_SHEET")


def load_example(root: Path, package: Package, filename: str = "B.json") -> Example:
    if filename not in PUBLISHED.values():
        raise FileNotFoundError
    example = Example.model_validate_json((root / "completed" / filename).read_bytes())
    example.check(package)
    if filename != (
        "B.json" if example.schemaVersion == 1 else f"{example.runId}.json"
    ):
        raise ValueError("INCOMPATIBLE_EXAMPLE")
    return example


def available_runs(root: Path, package: Package) -> list[dict]:
    runs = []
    for run_id, filename in PUBLISHED.items():
        try:
            entry = load_example(root, package, filename).descriptor()
        except (OSError, ValueError):
            continue
        if entry["runId"] == run_id:
            runs.append(entry)
    return runs
