# UC-001: synthetic cost-approval documents

**Fictional, AI-generated demo material. No clinician or medical examiner has reviewed it.** All people, institutions, insurance numbers, medicines, diagnoses and publications are invented. No patient records, real studies or official forms were used as inputs. These documents are not for clinical use or coverage decisions.

Both the hospital and insurer perspectives use the **same** package. The [scenario](../../../use-cases/uc-001-cost-approval.md#worked-example) and [data contract](../../../docs/implementation/uc-001-cost-approval.md#synthetic-package) describe how the demo presents it.

| Case | Start with | What to check |
| --- | --- | --- |
| A (German) | [Request](A/request_form.pdf), [two-page course sheet](A/course_sheet.pdf), [study](A/study.pdf) | All 11 items present. Each prior treatment has its own source page. |
| B (French) | [Free-text letter](B/physician_letter.pdf) only | The dosing interval is not the time to first assessment. The letter cites a study but does not include it. Adding the [separate study](B/available/study.pdf) resolves item 9 only. A physician's time entry resolves item 8 independently. |
| C (German) | [Request](C/request_form.pdf), [course sheet](C/course_sheet.pdf), [study](C/study.pdf) | Item 6 conflicts: ECOG 1 and 2 for the same date. Retain both sources; the physician chooses. |
| D (German) | [Request](D/request_form.pdf), [purported course sheet](D/course_sheet.pdf), [study](D/study.pdf) | The scan is a stationery delivery slip. A successful read finds no history (item 5). A failed read is **not** a negative finding. |

## Regenerate and check

From this directory with Python 3.12 and uv:

```sh
uv run --locked python generate.py
uv run --locked python -m unittest discover
```

[documents.py](documents.py) contains the authored source text. [generate.py](generate.py) uses ReportLab to draw original A4 pages, including the disclosures, and writes their transcripts at the same time. It rasterises the complete unrelated page with PDFium and embeds [the grayscale image](D/course_sheet.png) as the only content of the PDF. Tests regenerate in a temporary directory, read back the PDFs and check the evidence independently. No Azure access or model calls are needed.

## Consumers and separation

- [manifest.json](manifest.json) lists initial `documents` and separate `availableAttachments`. Document keys are unique **within a case**. The planned UC-001 backend resolves a case and key to the listed relative path. Do not accept a path from the browser. Case B uses the same prepared PDF for selection and download; a later upload must be read from its own bytes.
- [pages.json](pages.json) maps case, document key and **one-based** page number to the printed text. Use it only to validate returned references, normalising whitespace. Never supply it to extraction or use it to repair a failed scan.
- [checklist.json](checklist.json) is an illustrative completeness checklist, not law or a benefit assessment. `mandatory` identifies the eight mandatory blocks. `required` means all named fields; `anyOf` needs one. `singleChoice`, `when`, `reference` and `compare` describe selection, conditional fields, attachment checks and cross-document comparisons. A file name alone is not evidence. Bump `fixtureVersion` in the generator when changing the documents and `checklistVersion` when changing the rules.
- [expected/](expected/) is **test-only**. The four independently authored JSON keys record initial values, statuses, quotes, checked pages for omissions and expected changes. `openItems` lists unresolved checklist items, not review decisions. Case B's `humanWeeks` is a test input, not a fact from the letter. The [re-export](expected/variants/reexport/study.pdf), [wrong year](expected/variants/wrong-year/study.pdf) and [wrong title](expected/variants/wrong-title/study.pdf) deliberately share the filename `study.pdf`. Regeneration never overwrites the JSON keys.

- [layout-samples/](layout-samples/) contains **offline test inputs**, not answers or a substitute for live OCR. The [Layout evaluator](../../../src/backends/hub-api/check_layout.py) ran `prebuilt-layout` (API `2024-11-30`) on the initial PDFs only, then requested early deletion. It kept the synthetic text, one-based pages, lines, selection marks, Unicode code-point spans and deletion warning flag, not raw responses or operation IDs. The [reader tests](../../../src/backends/hub-api/tests/test_uc001_readers.py) replay these projections. To refresh them, follow the [authorised evaluation procedure](../../../docs/azure-setup.md#uc-001-document-intelligence); the PDF generator does not call Azure.

Keep the original OCR text intact. Layout can reorder headers, change French apostrophes and insert selection marks. Its offsets refer to its own document text, not to `pages.json`. For an exact source link, verify a unique passage on the right original page. Do not silently replace an unsupported quote with a transcript or answer-key value.

At [U7](../../../docs/implementation/uc-001-cost-approval.md#u7), package only the manifest, page index, checklist, manifest-listed PDFs and the [reviewed Case B projection](../../../docs/implementation/uc-001-cost-approval.md#u6a) (`completed/B.json`) outside the web root. Exclude generation tools, PNG, test samples, variants, answers and raw responses. Never send expected findings to a model or expose them through the API.

## Completed Case B

[B.json](completed/B.json) is a read-only example shared by the hospital and insurer. It records the French letter's actual Layout text and page spans, verified facts, checklist and localised drafts before and after a scripted correction. The study is the separate prepared PDF. The nine-week entry is a scripted physician action, not a quote. No user session, uploads, credentials or test answers are inputs. A selected run is not a measure of model accuracy.

To refresh, use the [authorised evaluator configuration](../../../docs/azure-setup.md#uc-001-extraction) and the Document Intelligence endpoint from that same environment. From `src/backends/hub-api/` run `uv run --locked python prepare_completed.py --live --output <new-private-file>`. This incurs one Layout analysis, one extraction and sixteen presentation calls, plus bounded retries for transient presentation failures. The generator stops on an unexpected starting checklist or a failed deletion request.

Before publishing, check the OCR and evidence against the letter and study. Verify all four languages and both roles, the two open items, their separate corrections and the absence of recommendations. Regenerate incorrect results; do not edit them. Only after this technical review, run `uv run --locked python prepare_completed.py --publish-reviewed <reviewed-private-file>`. The script checks compatibility, adds the review role and date, and refuses to overwrite a published example. Review the diff and run the backend and browser suites. This is not clinical review.

Keep the original date-only v1 file unchanged. New v2 runs record Swiss generation time with offset and a unique suffix for same-minute runs. Only add a reviewed `<runId>.json` to the [published set](../../../src/backends/hub-api/src/hub_api/uc001/completed.py) and [build allowlist](../../../.dockerignore) together. The list is not a directory scan or a presenter history.
