"""Verify the model's proposed facts against OCR and the original, then run the rules."""

import json
import re
from pathlib import Path
from typing import Literal, get_args

from pydantic import Field, model_validator

from .extraction import Candidate, Contract, Extraction, ExtractionError, FieldName
from .layout import LayoutDocument


class Condition(Contract):
    field: FieldName
    equals: str
    required: list[FieldName]


class Reference(Contract):
    when: FieldName
    documentType: Literal["course_sheet", "study"]
    required: list[FieldName] = Field(default_factory=list)
    match: list[FieldName] = Field(default_factory=list)


class Rule(Contract):
    number: int
    id: str
    mandatory: bool
    required: list[FieldName] = Field(default_factory=list)
    anyOf: list[FieldName] = Field(default_factory=list)
    compare: list[FieldName] = Field(default_factory=list)
    singleChoice: dict[FieldName, list[str]] = Field(default_factory=dict)
    when: Condition | None = None
    reference: Reference | None = None

    @property
    def fields(self) -> set[str]:
        names = set(self.required + self.anyOf)
        if self.when:
            names.update(self.when.required)
        if self.reference:
            names.update([self.reference.when, *self.reference.match])
            if self.reference.documentType == "study":
                names.add("authors")
        return names


class Checklist(Contract):
    checklistVersion: int = Field(gt=0)
    items: list[Rule]

    @model_validator(mode="after")
    def validate_rules(self):
        if (
            [r.number for r in self.items] != list(range(1, 12))
            or [r.number for r in self.items if r.mandatory] != list(range(1, 9))
            or len({r.id for r in self.items}) != 11
        ):
            raise ValueError("Invalid UC-001 checklist blocks")
        fields = set()
        for rule in self.items:
            names = rule.fields
            if (
                not re.fullmatch("[a-z_]+", rule.id)
                or names & fields
                or not set(rule.compare + list(rule.singleChoice)) <= names
                or (rule.when and rule.when.field not in rule.required)
                or (rule.reference and not set(rule.reference.required) <= names)
            ):
                raise ValueError("Invalid or overlapping checklist fields")
            fields.update(names)
        if fields != set(get_args(FieldName)):
            raise ValueError("Incomplete checklist")
        return self


class PageRef(Contract):
    document: str
    page: int


class Fact(PageRef):
    field: FieldName
    value: str | int | bool
    offset: int
    quote: str


class Finding(Contract):
    findingId: str
    status: Literal["present", "missing", "unclear", "conflict"]
    reasonCode: str
    evidence: tuple[Fact, ...]
    checkedPages: tuple[PageRef, ...]


class Snapshot(Contract):
    caseId: str
    fixtureVersion: int
    checklistVersion: int
    documents: tuple[str, ...]
    findings: tuple[Finding, ...]
    deletionWarning: bool


def unique_span(text: str, quote: str) -> tuple[int, str] | None:
    """Map whitespace-normalised text back to exact Python code-point offsets."""
    words = quote.split()
    if not words or len(quote) > 600:
        return None
    pattern = r"\s+".join(map(re.escape, words))
    if words[0][0].isalnum():
        pattern = r"(?<!\w)" + pattern
    if words[-1][-1].isalnum():
        pattern += r"(?!\w)"
    matches = re.finditer(pattern, text)
    first = next(matches, None)
    if first is None or next(matches, None) is not None:
        return None
    return first.start(), first.group()


def wrong_subject(candidate: Candidate) -> bool:
    if candidate.field in {"hospital", "physician", "requestDate"}:
        return candidate.document not in {"request_form.pdf", "physician_letter.pdf"}
    if candidate.document == "study.pdf":
        return candidate.field not in {"title", "year", "authors", "drug", "dose"}
    if candidate.field in {"name", "birthDate", "insuredNumber"}:
        return not re.search(r"\bDEMO-\d+\b", candidate.quote)
    return candidate.field == "authors"


def supported(candidate: Candidate) -> bool:
    field, value = candidate.field, candidate.value
    quote = " ".join(candidate.quote.split())
    if wrong_subject(candidate):
        return False
    if field in {"courseHistory", "inlineHistory"}:
        sources = (
            {"course_sheet.pdf"}
            if field == "courseHistory"
            else {"request_form.pdf", "physician_letter.pdf"}
        )
        treatment = re.search(
            r"\b(?:Therapie mit|Behandlung mit|a reçu le traitement(?: fictif)?) ([^.]+)\.",
            quote,
            re.IGNORECASE,
        )
        return bool(
            candidate.document in sources and treatment and treatment[1] == value
        )
    if field in {"birthDate", "requestDate"} and not (
        isinstance(value, str) and re.fullmatch(r"\d{2}\.\d{2}\.\d{4}", value)
    ):
        return False
    if field == "claimedBasis":
        prefix = (
            r"\[x\] Art\. " if candidate.document == "request_form.pdf" else r"art\. "
        )
        return isinstance(value, str) and bool(
            re.search(prefix + re.escape(value) + r"\b", quote, re.IGNORECASE)
        )
    if field == "reason":
        if candidate.document not in {"request_form.pdf", "physician_letter.pdf"}:
            return False
        if value == "side_effects":
            return "Nebenwirkungen" in quote or "effets indésirables" in quote
        return value == "no_suitable_listed_drug" and any(
            phrase in quote
            for phrase in ("kein gelistetes Präparat", "Aucun autre médicament")
        )
    if field == "courseReferenced":
        return value is True and "beiliegendes Verlaufsblatt" in quote
    if field == "studyCited":
        return value is True and "«" in quote and bool(re.search(r"\b\d{4}\b", quote))
    if field in {"weeks", "ecog", "karnofsky", "year"}:
        if type(value) is not int:
            return False
        patterns = {
            "weeks": rf"\b{value} (?:Wochen|semaines)\b",
            "ecog": rf"\bECOG {value}\b",
            "karnofsky": rf"\bKarnofsky {value}\b",
            "year": rf"(?<![\d.]){value}\b",
        }
        if field == "year":
            if not 1000 <= value <= 9999:
                return False
            if candidate.document != "study.pdf" and not re.search(r"«[^»]+»", quote):
                return False
        return bool(re.search(patterns[field], quote))
    if not isinstance(value, str) or unique_span(quote, value) is None:
        return False
    if field == "name":
        return bool(
            re.search(
                rf"(?:^|au sujet de ){re.escape(value)}, (?:née? le )?\d{{2}}\.\d{{2}}\.\d{{4}}\b",
                quote,
            )
        )
    if field == "listedDrug":
        if candidate.document == "course_sheet.pdf":
            return f"Therapie mit {value}." in quote and "führten zum Abbruch" in quote
        medicine = re.search(r"(?:Präparat|médicament) ([^:.]+)(?=:|\.|$)", quote)
        return bool(medicine and medicine[1] == value)
    if field == "physician":
        return value.startswith(("Dr. med. ", "Dre "))
    if field == "hospital":
        return "Spital" in value or "Hôpital" in value
    if field == "requestDate":
        return "Dr. med." in quote or "oncologie, le" in quote or "Hôpital" in quote
    if field == "assessmentTime":
        return bool(
            re.search(
                r"\b\d+ (?:Zyklen|cycles|Tagen|jours|Monaten|mois|Wochen|semaines)\b",
                value,
            )
        )
    if field == "dose":
        return bool(re.search(r"\b\d+ mg\b", value))
    if field == "insuredNumber":
        return bool(re.fullmatch(r"DEMO-\d+", value))
    if field == "drug":
        return bool(re.search(rf"(?<!\w){re.escape(value)}, \d+ mg\b", quote))
    if field == "title" and candidate.document != "study.pdf":
        return f"«{value}»" in quote
    return True


def in_block(fact: Candidate, original: str, start: int, quote: str) -> bool:
    """Bind a literal to its role in the supplied form or letter, not just its page."""
    field = fact.field
    if field not in {"withoutDrug", "withDrug", "sideEffects", "diagnosis"}:
        return True
    position = unique_span(quote, str(fact.value))
    if position is None:
        return False
    before = original[: start + position[0]]
    if field == "sideEffects":
        if fact.document == "course_sheet.pdf":
            # The discontinuation sentence names the effects, the preceding
            # treatment sentence names the drug. Keep the two roles distinct.
            after = original[start + position[0] + len(position[1]) :]
            return bool(
                re.search(r"Therapie mit [^.\n]+\. [^.\n]*$", before)
                and re.match(r"[^.\n]* führten zum Abbruch\b", after)
            )
        return bool(re.search(r"Nebenwirkungen [^:\n]+:\s*[^.:\n]*$", before))
    if fact.document == "physician_letter.pdf":
        lead = {
            "withoutDrug": "Sans ce traitement,",
            "withDrug": "Avec celui-ci,",
            "diagnosis": "Il s’agit d’",
        }[field]
        return bool(re.search(re.escape(lead) + r"[^.!?]*$", before))
    label = {
        "withoutDrug": "Prognose ohne Therapie",
        "withDrug": "Prognose mit Therapie",
        "diagnosis": "Diagnose",
    }[field]
    return bool(re.search(rf"(?:^|\n){label}\n[^\n]*$", before))


def selected(doc: LayoutDocument, page_number: int, quote: str) -> bool:
    # Layout places a separate mark just after its checkbox line, sometimes
    # between two wrapped lines. A mark on a different field cannot confirm it.
    page = doc.pages[page_number - 1]
    for line in page.lines:
        if "[x]" not in line.content.lower() or not (
            unique_span(line.content, quote) or unique_span(quote, line.content)
        ):
            continue
        end = line.spans[-1].end
        return any(
            mark.state == "selected"
            and mark.confidence >= 0.7
            and mark.span.offset >= end
            and not doc.content[end : mark.span.offset].strip()
            for mark in page.selection_marks
        )
    return False


def original_fact(candidate: Candidate, original: str) -> Fact | None:
    if candidate.value is None or not supported(candidate):
        return None
    span = unique_span(original, candidate.quote)
    if not span or not in_block(candidate, original, *span):
        return None
    if candidate.field in {"weeks", "assessmentTime"}:
        # Bind timing to the assessment row, not a nearby dose or publication.
        begin, quote = span
        row_start = original.rfind("\n", 0, begin) + 1
        heading = original[:row_start].splitlines()[-1:]
        in_form = heading == ["Erste Beurteilung"] and "\n" not in quote
        in_letter = "première évaluation" in quote.lower()
        if not (in_form or in_letter):
            return None
    return Fact(
        document=candidate.document,
        page=candidate.page,
        field=candidate.field,
        value=candidate.value,
        offset=span[0],
        quote=span[1],
    )


def verify(candidate: Candidate, doc: LayoutDocument, original: str) -> Fact | None:
    page = doc.pages[candidate.page - 1]
    ocr = " ".join(line.content for line in page.lines)
    if not unique_span(ocr, candidate.quote):
        return None
    if (
        candidate.field in {"claimedBasis", "reason"}
        and candidate.document == "request_form.pdf"
        and not selected(doc, candidate.page, candidate.quote)
    ):
        return None
    return original_fact(candidate, original)


def missing_observations(
    documents: dict[str, LayoutDocument], facts: list[Fact]
) -> bool:
    """A single proposal must not conceal a second explicit scale observation."""
    verified = {(f.document, f.page, f.field, f.value) for f in facts}
    for key, doc in documents.items():
        if key == "study.pdf":
            continue
        for page in doc.pages:
            for line in page.lines:
                for scale, score in re.findall(
                    r"\b(ECOG|Karnofsky)\s+(\d+)\b", line.content, re.IGNORECASE
                ):
                    if (
                        key,
                        page.page_number,
                        scale.lower(),
                        int(score),
                    ) not in verified:
                        return True
    return False


def outcome(rule: Rule, facts: list[Fact], uncertain: bool) -> tuple[str, str]:
    if uncertain:
        return "unclear", "unverified_evidence"
    if any(
        f.field == "dose"
        and not re.fullmatch(
            r"\d+ mg (?:alle \d+ Wochen|toutes les \d+ semaines)", str(f.value)
        )
        for f in facts
    ):
        return "unclear", "incomplete_dose"
    for field in rule.compare:
        if len({f.value for f in facts if f.field == field}) > 1:
            return "conflict", "different_values"
    primary = {
        f.field: f.value
        for f in facts
        if f.document in {"request_form.pdf", "physician_letter.pdf"}
    }
    for field, choices in rule.singleChoice.items():
        selected = {f.value for f in facts if f.field == field}
        if selected and (len(selected) != 1 or not selected.issubset(choices)):
            return "unclear", "invalid_choice"
    if not set(rule.required) <= primary.keys():
        return "missing", "required_field"
    if (
        rule.when
        and primary.get(rule.when.field) == rule.when.equals
        and not set(rule.when.required) <= primary.keys()
    ):
        return "missing", "conditional_field"
    ref = rule.reference
    available = set(primary)
    if ref:
        for field in ref.match:
            for role in (
                "request_form.pdf",
                "physician_letter.pdf",
                f"{ref.documentType}.pdf",
            ):
                if (
                    len(
                        {
                            f.value
                            for f in facts
                            if f.document == role and f.field == field
                        }
                    )
                    > 1
                ):
                    return "unclear", "ambiguous_citation"
        attachment = {
            f.field: f.value for f in facts if f.document == f"{ref.documentType}.pdf"
        }
        if primary.get(ref.when) or any(field in primary for field in ref.match):
            if not set(ref.required + ref.match) <= attachment.keys():
                return "missing", "referenced_evidence_absent"
            if not set(ref.match) <= primary.keys():
                return "unclear", "incomplete_citation"
            if any(primary.get(k) != attachment[k] for k in ref.match):
                return "conflict", "citation_mismatch"
        elif ref.match and attachment:
            return "unclear", "incomplete_citation"
        available.update(attachment)
    if rule.anyOf and not set(rule.anyOf) & available:
        return "missing", "no_supported_value"
    return "present", "verified" if facts else "not_cited"


class Package:
    """Initial document membership and original page text stay on the server."""

    def __init__(self, root: Path, case_id: str):
        manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
        case = next((c for c in manifest["cases"] if c["caseId"] == case_id), None)
        if not case:
            raise ExtractionError("UNKNOWN_CASE")
        self.case_id = case_id
        self.version = manifest["fixtureVersion"]
        self.rules = Checklist.model_validate_json(
            (root / "checklist.json").read_bytes()
        )
        self.documents = {doc["key"]: doc for doc in case["documents"]}
        pages = json.loads((root / "pages.json").read_text(encoding="utf-8"))[case_id]
        self.originals = {key: pages[key] for key in self.documents}

    def evaluate(
        self,
        documents: dict[str, LayoutDocument],
        extracted: Extraction,
        *,
        unreadable_course: bool = False,
    ) -> Snapshot:
        absent = {"course_sheet.pdf"} if unreadable_course else set()
        if (
            documents.keys() | absent != self.documents.keys()
            or absent & documents.keys()
        ):
            raise ExtractionError("PACKAGE_MISMATCH")
        checked = []
        for key, meta in self.documents.items():
            if key in absent:
                checked.extend(
                    PageRef(document=key, page=n)
                    for n in range(1, meta["pageCount"] + 1)
                )
                continue
            if [p.page_number for p in documents[key].pages] != list(
                range(1, meta["pageCount"] + 1)
            ):
                raise ExtractionError("PACKAGE_MISMATCH")
            checked.extend(
                PageRef(document=key, page=p.page_number) for p in documents[key].pages
            )
        findings = []
        for rule in self.rules.items:
            facts = []
            uncertain = False
            rejected_subjects = set()
            for candidate in extracted.facts:
                if candidate.field not in rule.fields:
                    continue
                key = candidate.document
                original = (
                    self.originals.get(key, {}).get(str(candidate.page))
                    if key in documents
                    else None
                )
                if original and wrong_subject(candidate):
                    rejected_subjects.add(candidate.field)
                    continue
                fact = verify(candidate, documents[key], original) if original else None
                if not fact:
                    uncertain = True
                elif fact not in facts:
                    facts.append(fact)
            if "listedDrug" in rule.fields:
                # Corroborate only a medicine the request names, and only in a
                # verified course passage explicitly attributing discontinuation.
                drugs = {
                    f.value
                    for f in facts
                    if f.field == "listedDrug" and f.document == "request_form.pdf"
                }
                if len(drugs) == 1:
                    (drug,) = drugs
                    for effect in tuple(facts):
                        if (
                            effect.field != "sideEffects"
                            or effect.document != "course_sheet.pdf"
                        ):
                            continue
                        candidate = Candidate(
                            document=effect.document,
                            page=effect.page,
                            quote=effect.quote,
                            field="listedDrug",
                            value=drug,
                        )
                        original = self.originals[effect.document][str(effect.page)]
                        corroboration = verify(
                            candidate, documents[effect.document], original
                        )
                        if corroboration and corroboration not in facts:
                            facts.append(corroboration)
            # A description is the fallback for an unscored passage. Keep the
            # complete quote with the score, not a duplicate prose observation.
            scored = {
                (f.document, f.page, f.offset, f.quote)
                for f in facts
                if f.field in {"ecog", "karnofsky"}
            }
            if scored:
                facts = [
                    f
                    for f in facts
                    if f.field != "description"
                    or (f.document, f.page, f.offset, f.quote) not in scored
                ]
            accepted = {f.field for f in facts}
            # An abbreviated author list in a request is not an attached study.
            if rejected_subjects - accepted - {"authors"}:
                uncertain = True
            if "ecog" in rule.fields and missing_observations(documents, facts):
                uncertain = True
            if rule.reference and rule.reference.documentType == "study":
                cited = any(
                    re.search(r"«[^»]+»", doc.content)
                    for key, doc in documents.items()
                    if key in {"request_form.pdf", "physician_letter.pdf"}
                )
                if cited and not ({"studyCited", "title", "year"} & accepted):
                    uncertain = True
            status, reason = outcome(rule, facts, uncertain)
            if unreadable_course and "courseHistory" in rule.fields:
                status, reason = "unclear", "course_unreadable"
            findings.append(
                Finding(
                    findingId=f"{self.case_id}:{rule.id}",
                    status=status,
                    reasonCode=reason,
                    evidence=tuple(facts),
                    checkedPages=tuple(checked),
                )
            )
        return Snapshot(
            caseId=self.case_id,
            fixtureVersion=self.version,
            checklistVersion=self.rules.checklistVersion,
            documents=tuple(self.documents),
            findings=tuple(findings),
            deletionWarning=any(d.deletion_warning for d in documents.values()),
        )
