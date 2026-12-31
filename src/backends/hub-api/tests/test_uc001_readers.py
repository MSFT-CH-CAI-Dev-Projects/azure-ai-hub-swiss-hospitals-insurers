import asyncio
import json
from contextlib import asynccontextmanager
from io import BytesIO
from unittest.mock import AsyncMock, Mock

import pytest
from azure.ai.documentintelligence.models import AnalyzeResult
from azure.core.exceptions import HttpResponseError
from pypdf import PageObject, PdfReader, PdfWriter
from pypdf.errors import DependencyError

import check_layout
from check_layout import FIXTURES
from hub_api.uc001 import study
from hub_api.uc001.layout import (
    LayoutDocument,
    LayoutError,
    layout_client,
    parse_layout,
    read_layout,
)
from hub_api.uc001.study import MAX_STUDY_BYTES, StudyError, read_study

STUDY = FIXTURES / "B/available/study.pdf"


def sample() -> AnalyzeResult:
    # Synthetic SDK response, not a captured analysis. Offsets count Unicode code points.
    return AnalyzeResult(
        {
            "apiVersion": "2024-11-30",
            "modelId": "prebuilt-layout",
            "stringIndexType": "unicodeCodePoint",
            "content": "Étude\nBlatt :selected:",
            "pages": [
                {
                    "pageNumber": 1,
                    "spans": [{"offset": 0, "length": 5}],
                    "lines": [
                        {"content": "Étude", "spans": [{"offset": 0, "length": 5}]}
                    ],
                },
                {
                    "pageNumber": 2,
                    "spans": [{"offset": 6, "length": 16}],
                    "lines": [
                        {"content": "Blatt", "spans": [{"offset": 6, "length": 5}]}
                    ],
                    "selectionMarks": [
                        {
                            "state": "selected",
                            "confidence": 0.97,
                            "span": {"offset": 12, "length": 10},
                        }
                    ],
                },
            ],
        }
    )


def service() -> Mock:
    poller = Mock(details={"operation_id": "synthetic-operation"})
    poller.result = AsyncMock(return_value=sample())
    return Mock(
        begin_analyze_document=AsyncMock(return_value=poller),
        delete_analyze_result=AsyncMock(),
    )


def test_replay_layout_captures_for_only_the_initial_package():
    root = FIXTURES / "layout-samples"
    cases = json.loads((FIXTURES / "manifest.json").read_text(encoding="utf-8"))[
        "cases"
    ]
    expected = {
        (root / doc["path"]).with_suffix(".json"): doc["pageCount"]
        for case in cases
        for doc in case["documents"]
    }
    assert set(root.rglob("*.json")) == expected.keys()
    for path, count in expected.items():
        raw = json.loads(path.read_text(encoding="utf-8"))
        document = LayoutDocument.model_validate(raw)
        assert document.model_dump(mode="json") == raw  # No additional SDK metadata.
        assert not document.deletion_warning
        sdk_pages = [
            {
                "pageNumber": page["page_number"],
                "spans": page["spans"],
                "lines": page["lines"],
                "selectionMarks": page["selection_marks"],
            }
            for page in raw["pages"]
        ]
        result = AnalyzeResult(
            {
                "apiVersion": "2024-11-30",
                "modelId": "prebuilt-layout",
                "stringIndexType": "unicodeCodePoint",
                "content": document.content,
                "pages": sdk_pages,
            }
        )
        assert parse_layout(result, count) == document
        for page in document.pages:
            for mark in page.selection_marks:
                assert (
                    document.content[mark.span.offset : mark.span.end]
                    == f":{mark.state}:"
                )


def test_captured_pages_retain_distinct_and_unrelated_evidence():
    def text(case, name, number=1):
        path = FIXTURES / "layout-samples" / case / f"{name}.json"
        doc = LayoutDocument.model_validate_json(path.read_bytes())
        return " ".join(line.content for line in doc.pages[number - 1].lines)

    assert "Demolin A1" in text("A", "course_sheet")
    assert "Demolin A2" in text("A", "course_sheet", 2)
    assert "Exempline B et le sous-type Démo-B" in text("B", "physician_letter")
    assert "ECOG 1 am 30.11.2026" in text("C", "request_form")
    assert "ECOG 2 am 30.11.2026" in text("C", "course_sheet")
    assert "Kopierpapier" in text("D", "course_sheet")


def test_layout_reads_once_preserves_positions_and_deletes_result():
    client = service()
    data = (FIXTURES / "A/course_sheet.pdf").read_bytes()
    result = asyncio.run(read_layout(client, data, expected_pages=2))
    assert not result.deletion_warning
    assert [p.page_number for p in result.pages] == [1, 2]
    assert result.pages[0].lines[0].content == "Étude"
    assert result.pages[1].lines[0].spans[0].offset == 6
    (mark,) = result.pages[1].selection_marks
    assert mark.state == "selected" and mark.confidence == 0.97
    assert result.content[mark.span.offset : mark.span.end] == ":selected:"
    client.begin_analyze_document.assert_awaited_once()
    call = client.begin_analyze_document.await_args
    assert call.args == ("prebuilt-layout",)
    assert call.kwargs["body"].getvalue() == data
    assert call.kwargs["string_index_type"] == "unicodeCodePoint"
    client.delete_analyze_result.assert_awaited_once_with(
        "prebuilt-layout", "synthetic-operation"
    )
    assert "synthetic-operation" not in result.model_dump_json()


@pytest.mark.parametrize("invalid", ["line", "mark", "page", "index", "count", "quote"])
def test_bad_page_boundaries_or_indices_are_not_evidence(invalid):
    result = sample()
    if invalid == "line":
        result.pages[1].lines[0].spans[0].offset = 0
    elif invalid == "mark":
        result.pages[1].selection_marks[0].span.length = 11
    elif invalid == "page":
        result.pages[1].page_number = 1
    elif invalid == "index":
        result.string_index_type = "utf16CodeUnit"
    elif invalid == "quote":
        result.pages[0].lines[0].content = "Other"
    with pytest.raises(LayoutError, match="^LAYOUT_INVALID$"):
        parse_layout(result, 1 if invalid == "count" else 2)


@pytest.mark.parametrize("text", ["", "...", "\ufffd"])
def test_unreadable_page_is_not_a_successful_negative_and_still_gets_deleted(text):
    client = service()
    result = client.begin_analyze_document.return_value.result.return_value
    if text:
        result.content = result.content.replace("Blatt", text.ljust(5))
        result.pages[1].lines[0].content = text
    else:
        result.pages[1].lines = []
    with pytest.raises(LayoutError, match="^LAYOUT_UNREADABLE$"):
        asyncio.run(read_layout(client, b"synthetic", expected_pages=2))
    client.delete_analyze_result.assert_awaited_once()


def test_evaluator_uses_only_initial_pdfs_and_saves_no_operation_details(
    tmp_path, monkeypatch
):
    client = service()
    submitted = []

    async def begin(model_id, *, body, **kwargs):
        submitted.append(body.getvalue())
        result = sample()
        if len(PdfReader(body).pages) == 1:
            result.pages = result.pages[:1]
            result.content = result.content[:5]
        return Mock(
            details={"operation_id": "private"}, result=AsyncMock(return_value=result)
        )

    @asynccontextmanager
    async def offline_client():
        client.begin_analyze_document.side_effect = begin
        yield client

    monkeypatch.setattr(check_layout, "layout_client", offline_client)
    output = tmp_path / "samples"
    asyncio.run(check_layout.check(output))
    assert len(submitted) == client.delete_analyze_result.await_count == 10
    assert STUDY.read_bytes() not in submitted
    assert (FIXTURES / "D/course_sheet.pdf").read_bytes() in submitted
    samples = list(output.glob("*/*.json"))
    assert len(samples) == 10
    for path in samples:
        data = json.loads(path.read_text())
        assert set(data) == {"content", "pages", "deletion_warning"}
        assert "private" not in path.read_text()
    assert len(json.loads((output / "A/course_sheet.json").read_text())["pages"]) == 2


def test_poll_deadline_still_requests_early_deletion():
    client = service()

    async def stalled():
        await asyncio.sleep(5)

    client.begin_analyze_document.return_value.result.side_effect = stalled
    with pytest.raises(LayoutError, match="^LAYOUT_TIMEOUT$"):
        asyncio.run(read_layout(client, b"synthetic", expected_pages=2, timeout=0.02))
    client.delete_analyze_result.assert_awaited_once()


def test_failed_service_and_deletion_do_not_disclose_response(caplog):
    client = service()
    client.delete_analyze_result.side_effect = HttpResponseError("private response")
    result = asyncio.run(read_layout(client, b"synthetic", expected_pages=2))
    assert result.deletion_warning
    assert caplog.messages == ["LAYOUT_DELETE_FAILED"]
    assert all(record.exc_info is None for record in caplog.records)
    client = service()
    client.begin_analyze_document.side_effect = HttpResponseError("private response")
    with pytest.raises(LayoutError, match="^LAYOUT_UNAVAILABLE$"):
        asyncio.run(read_layout(client, b"synthetic", expected_pages=2))
    client.delete_analyze_result.assert_not_awaited()


def test_poll_and_cleanup_failures_are_both_reported(caplog):
    client = service()
    client.begin_analyze_document.return_value.result.side_effect = HttpResponseError(
        "private data"
    )
    client.delete_analyze_result.side_effect = HttpResponseError("private details")
    with pytest.raises(LayoutError, match="^LAYOUT_UNAVAILABLE$") as failure:
        asyncio.run(read_layout(client, b"synthetic", expected_pages=2))
    assert failure.value.deletion_warning
    assert caplog.messages == ["LAYOUT_DELETE_FAILED"]


def test_client_rejects_a_regional_endpoint_or_developer_identity_in_azure(monkeypatch):
    async def connect():
        async with layout_client():
            pytest.fail("unexpected client")

    monkeypatch.delenv("CONTAINER_APP_NAME", raising=False)
    monkeypatch.setenv("AZURE_TOKEN_CREDENTIALS", "AzureCliCredential")
    monkeypatch.setenv(
        "AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT", "https://example.invalid/"
    )
    with pytest.raises(LayoutError, match="LAYOUT_CONFIGURATION_INVALID"):
        asyncio.run(connect())
    monkeypatch.setenv("CONTAINER_APP_NAME", "demo")
    monkeypatch.setenv("AZURE_CLIENT_ID", "test")
    monkeypatch.setenv(
        "AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT",
        "https://di-hub-abcdefghijklm.cognitiveservices.azure.com/",
    )
    with pytest.raises(LayoutError, match="LAYOUT_CONFIGURATION_INVALID"):
        asyncio.run(connect())


@pytest.mark.parametrize(
    "version", ["prepared", "reexport", "wrong-title", "wrong-year"]
)
def test_study_uses_the_selected_bytes_not_the_filename(version):
    path = (
        STUDY
        if version == "prepared"
        else FIXTURES / "expected/variants" / version / "study.pdf"
    )
    actual = read_study(path.read_bytes())
    assert actual is not None
    expected = json.loads((FIXTURES / "expected/B.json").read_text())["addedStudy"]
    assert (actual.title == expected["title"]) == (version != "wrong-title")
    assert (actual.year == expected["year"]) == (version != "wrong-year")
    assert actual.page == 1 and list(actual.authors) == expected["authors"]
    if version in {"prepared", "reexport"}:
        assert actual.quote == expected["evidence"]["quote"]


def test_study_with_matching_title_but_different_regimen_is_not_usable():
    page = json.loads((FIXTURES / "pages.json").read_bytes())["B"][
        "physician_letter.pdf"
    ]["1"]
    assert read_study(STUDY.read_bytes(), page) is not None
    assert read_study(STUDY.read_bytes(), page.replace("120 mg", "140 mg")) is None


def test_study_page_is_one_based_and_ambiguous_or_image_only_is_unreadable():
    scan = FIXTURES / "D/course_sheet.pdf"
    assert read_study(scan.read_bytes()) is None
    writer = PdfWriter()
    writer.add_page(PdfReader(scan).pages[0])
    writer.add_page(PdfReader(STUDY).pages[0])
    two = BytesIO()
    writer.write(two)
    assert read_study(two.getvalue()).page == 2
    writer.add_page(PdfReader(STUDY).pages[0])
    repeated = BytesIO()
    writer.write(repeated)
    assert read_study(repeated.getvalue()) is None


def test_study_rejects_bad_input_without_logging_document_data(caplog):
    for data in (b"private text", b"%PDF-1.4\nprivate text\n%%EOF"):
        with pytest.raises(StudyError, match="^STUDY_INVALID$"):
            read_study(data)
    with pytest.raises(StudyError, match="^STUDY_TOO_LARGE$"):
        read_study(b"x" * (MAX_STUDY_BYTES + 1))
    assert not caplog.records


@pytest.mark.parametrize("parser_error", [None, NotImplementedError, DependencyError])
def test_study_releases_buffers_and_contains_parser_errors(
    monkeypatch, caplog, parser_error
):
    data = STUDY.read_bytes()
    stream = BytesIO(data)
    monkeypatch.setattr(study, "BytesIO", lambda _: stream)
    if parser_error:
        monkeypatch.setattr(
            PageObject, "extract_text", Mock(side_effect=parser_error("private filter"))
        )
        with pytest.raises(StudyError, match="^STUDY_INVALID$"):
            read_study(data)
    else:
        assert read_study(data) is not None
    assert stream.closed
    assert not caplog.records
