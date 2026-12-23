import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

import pypdfium2 as pdfium
from PIL import Image

from generate import ROOT, generate


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def normalized(text):
    return " ".join(text.split())


def pdf_text(path):
    with pdfium.PdfDocument(path) as pdf:
        return [normalized(page.get_textpage().get_text_bounded()) for page in pdf]


class FixtureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = load("manifest.json")
        cls.pages = load("pages.json")
        cls.answers = {case: load(f"expected/{case}.json") for case in "ABCD"}
        cls.checklist = load("checklist.json")

    def test_regeneration_matches_checked_in_package(self):
        with TemporaryDirectory() as directory:
            output = Path(directory)
            generate(output)
            for path in output.rglob("*"):
                if path.is_file():
                    relative = path.relative_to(output)
                    self.assertTrue(
                        path.read_bytes() == (ROOT / relative).read_bytes(),
                        f"Regenerate {relative} with generate.py",
                    )

    def test_manifest_and_page_index_match_real_documents(self):
        cases = self.manifest["cases"]
        self.assertGreater(self.manifest["fixtureVersion"], 0)
        self.assertEqual([c["caseId"] for c in cases], list("ABCD"))
        self.assertEqual(set(self.pages), set("ABCD"))
        for case in cases:
            case_id = case["caseId"]
            french = case_id == "B"
            expected = (
                ["physician_letter"]
                if french
                else ["request_form", "course_sheet", "study"]
            )
            self.assertCountEqual([d["type"] for d in case["documents"]], expected)
            available = case["availableAttachments"]
            self.assertEqual(
                [d["type"] for d in available], ["study"] if french else []
            )
            docs = case["documents"] + available
            self.assertCountEqual([d["key"] for d in docs], self.pages[case_id].keys())
            for doc in docs:
                key = doc["key"]
                folder = "available/" if doc in available else ""
                self.assertEqual(key, doc["type"] + ".pdf")
                self.assertEqual(doc["path"], f"{case_id}/{folder}{key}")
                self.assertEqual(doc["language"], "fr" if french else "de")
                texts = pdf_text(ROOT / doc["path"])
                self.assertEqual(len(texts), doc["pageCount"])
                index = self.pages[case_id][key]
                self.assertEqual(
                    list(index), [str(n) for n in range(1, len(texts) + 1)]
                )
                for number, text in enumerate(texts, 1):
                    transcript = normalized(index[str(number)])
                    self.assertIn(
                        "Données synthétiques" if french else "Synthetische Daten",
                        transcript,
                    )
                    self.assertIn(
                        "généré par IA, sans validation clinique"
                        if french
                        else "Mit KI erstellt, nicht klinisch geprüft",
                        transcript,
                    )
                    if doc["path"] != "D/course_sheet.pdf":
                        self.assertEqual(text, transcript)

    def test_expected_findings_are_grounded_only_in_initial_documents(self):
        rules = self.checklist["items"]
        self.assertGreater(self.checklist["checklistVersion"], 0)
        self.assertEqual([r["number"] for r in rules], list(range(1, 12)))
        self.assertEqual(
            [r["number"] for r in rules if r["mandatory"]], list(range(1, 9))
        )
        self.assertEqual(len({r["id"] for r in rules}), 11)
        exceptions = {
            "A": {},
            "B": {8: "missing", 9: "missing"},
            "C": {6: "conflict"},
            "D": {5: "missing"},
        }
        for case in self.manifest["cases"]:
            case_id = case["caseId"]
            initial = {doc["key"] for doc in case["documents"]}
            answers = self.answers[case_id]
            self.assertEqual(answers["caseId"], case_id)
            findings = answers["findings"]
            self.assertEqual(set(findings), {rule["id"] for rule in rules})
            self.assertEqual(
                answers["openItems"],
                [r["id"] for r in rules if r["number"] in exceptions[case_id]],
            )
            for rule in rules:
                finding = findings[rule["id"]]
                values = finding["values"]
                state = exceptions[case_id].get(rule["number"], "present")
                self.assertEqual(finding["status"], state)
                if state == "present":
                    self.assertTrue(set(rule.get("required", [])) <= values.keys())
                    if "anyOf" in rule:
                        self.assertTrue(set(rule["anyOf"]) & values.keys())
                    for field, options in rule.get("singleChoice", {}).items():
                        self.assertIn(values[field], options)
                    condition = rule.get("when")
                    if condition and values[condition["field"]] == condition["equals"]:
                        self.assertTrue(set(condition["required"]) <= values.keys())
                if state == "missing":
                    self.assertTrue(finding["reasonCode"])
                    self.assertTrue(finding["checkedPages"])
                    for ref in finding["checkedPages"]:
                        self.assertIn(ref["document"], initial)
                        self.assertIn(
                            str(ref["page"]), self.pages[case_id][ref["document"]]
                        )
                else:
                    self.assertTrue(finding["evidence"])
                for ref in finding["evidence"]:
                    self.assertIn(ref["document"], initial)
                    page = self.pages[case_id][ref["document"]][str(ref["page"])]
                    self.assertEqual(
                        normalized(page).count(normalized(ref["quote"])), 1, ref
                    )
                quotes = " ".join(ref["quote"] for ref in finding["evidence"])
                for field, value in values.items():
                    if field == "weeks":
                        self.assertRegex(quotes, rf"\b{value} Wochen\b")
                    elif field == "ecog":
                        self.assertRegex(quotes, rf"\bECOG {value}\b")
                    elif field == "year":
                        self.assertRegex(quotes, rf"\b{value}\b")
                    elif field not in {"reason", "courseReferenced", "studyCited"}:
                        for fact in value if isinstance(value, list) else [value]:
                            self.assertIn(str(fact), quotes)

    def test_course_and_study_references(self):
        rules = {r["id"]: r for r in self.checklist["items"]}
        self.assertEqual(
            rules["therapy_history"]["reference"]["required"], ["courseHistory"]
        )
        history = self.answers["A"]["findings"]["therapy_history"]
        self.assertEqual(
            {
                r["page"]
                for r in history["evidence"]
                if r["document"] == "course_sheet.pdf"
            },
            {1, 2},
        )
        self.assertEqual(
            rules["drug_rationale"]["when"]["required"], ["listedDrug", "sideEffects"]
        )
        self.assertEqual(rules["publication"]["reference"]["match"], ["title", "year"])
        for case in "ACD":
            citation = self.answers[case]["findings"]["publication"]
            for doc in ("request_form.pdf", "study.pdf"):
                text = normalized(self.pages[case][doc]["1"])
                self.assertIn(citation["values"]["title"], text)
                self.assertIn(str(citation["values"]["year"]), text)

    def test_french_study_is_matched_by_citation_not_filename_or_bytes(self):
        key = self.answers["B"]
        self.assertEqual(key["findings"]["first_assessment"]["evidence"], [])
        self.assertEqual(key["findings"]["first_assessment"]["values"], {})
        study = key["addedStudy"]
        ref = study["evidence"]
        path = ROOT / "B" / "available" / ref["document"]
        pages = pdf_text(path)
        self.assertIn(ref["page"], range(1, len(pages) + 1))
        original = pages[ref["page"] - 1]
        self.assertEqual(original.count(ref["quote"]), 1)
        citation = key["findings"]["publication"]["values"]
        for field in ("title", "year"):
            self.assertEqual(study[field], citation[field])
            self.assertIn(str(citation[field]), ref["quote"])
        for author in study["authors"]:
            self.assertIn(author, ref["quote"])
        changes = {
            "reexport": (True, True),
            "wrong-title": (False, True),
            "wrong-year": (True, False),
        }
        for variant, expected in changes.items():
            alternative = ROOT / "expected" / "variants" / variant / path.name
            self.assertNotEqual(path.read_bytes(), alternative.read_bytes())
            (text,) = pdf_text(alternative)
            self.assertEqual(
                (study["title"] in text, str(study["year"]) in text), expected
            )
            if variant == "reexport":
                self.assertEqual(text, original)
        self.assertEqual(
            {(t.get("study"), t.get("humanWeeks")) for t in key["transitions"]},
            {(name, None) for name in changes}
            | {("prepared", None), (None, 9), ("prepared", 9)},
        )
        for transition in key["transitions"]:
            remaining = set(key["openItems"])
            if transition.get("study") in {"prepared", "reexport"}:
                remaining.remove("publication")
            if "humanWeeks" in transition:
                remaining.remove("first_assessment")
            self.assertEqual(set(transition["openItems"]), remaining)

    def test_conflict_preserves_both_observations_without_a_default(self):
        key = self.answers["C"]
        condition = key["findings"]["clinical_condition"]
        self.assertNotIn("ecog", condition["values"])
        observed = {}
        for ref in condition["evidence"]:
            self.assertIn(
                f"ECOG {ref['ecog']} am {condition['values']['date']}", ref["quote"]
            )
            observed[ref["document"]] = ref["ecog"]
        self.assertEqual(observed, {"request_form.pdf": 1, "course_sheet.pdf": 2})
        self.assertEqual(
            {t["action"] for t in key["transitions"]}, {"accept", "correct", "dismiss"}
        )
        for change in key["transitions"]:
            self.assertEqual(change["reviewedEcog"], observed.get(change.get("source")))

    def test_unrelated_scan_has_visible_pixels_but_no_text_layer(self):
        with pdfium.PdfDocument(ROOT / "D/course_sheet.pdf") as pdf:
            (page,) = pdf
            self.assertEqual(page.get_textpage().count_chars(), 0)
            (obj,) = page.get_objects()
            self.assertEqual(obj.type, pdfium.raw.FPDF_PAGEOBJ_IMAGE)
            image = obj.get_bitmap().to_pil().copy()
            self.assertNotEqual(*image.getextrema())
            with Image.open(ROOT / "D/course_sheet.png") as source:
                self.assertEqual(image.tobytes(), source.tobytes())
        key = self.answers["D"]
        history = key["findings"]["therapy_history"]
        self.assertNotIn("courseHistory", history["values"])
        results = {t["scan"]: t.get("history") for t in key["transitions"]}
        self.assertEqual(results["readable_unrelated"], "missing")
        self.assertEqual(results["unreadable"], "unclear")
        self.assertIsNone(results["service_failure"])
        self.assertIn(
            {"document": "course_sheet.pdf", "page": 1}, history["checkedPages"]
        )
        self.assertEqual(
            [r["document"] for r in history["evidence"]], ["request_form.pdf"]
        )
