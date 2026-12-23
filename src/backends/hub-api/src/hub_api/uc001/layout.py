"""Read packaged PDFs only. Offsets refer to Layout content, not fixture transcripts."""

import asyncio
import logging
import os
import re
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from io import BytesIO
from typing import Literal

from azure.ai.documentintelligence.aio import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import AnalyzeResult
from azure.core.exceptions import AzureError
from azure.identity.aio import DefaultAzureCredential
from pydantic import BaseModel, ConfigDict, Field, ValidationError

logger = logging.getLogger(__name__)
MODEL = "prebuilt-layout"
API_VERSION = "2024-11-30"


class LayoutError(Exception):
    """Only fixed error codes may leave the reader."""

    def __init__(self, code: str, *, deletion_warning: bool = False) -> None:
        super().__init__(code)
        self.deletion_warning = deletion_warning


class Evidence(BaseModel):
    model_config = ConfigDict(from_attributes=True, frozen=True)


class Span(Evidence):
    offset: int = Field(ge=0)
    length: int = Field(gt=0)

    @property
    def end(self) -> int:
        return self.offset + self.length


class Line(Evidence):
    content: str
    spans: tuple[Span, ...] = Field(min_length=1)


class Selection(Evidence):
    state: Literal["selected", "unselected"]
    confidence: float = Field(ge=0, le=1)
    span: Span


class Page(Evidence):
    page_number: int = Field(gt=0)
    spans: tuple[Span, ...] = Field(min_length=1)
    lines: tuple[Line, ...]
    selection_marks: tuple[Selection, ...]


class LayoutDocument(Evidence):
    content: str
    pages: tuple[Page, ...]
    deletion_warning: bool = False


def parse_layout(result: AnalyzeResult, expected_pages: int) -> LayoutDocument:
    if (
        result.model_id != MODEL
        or result.string_index_type != "unicodeCodePoint"
        or not result.content
        or not result.pages
        or len(result.pages) != expected_pages
    ):
        raise LayoutError("LAYOUT_INVALID")

    pages = []
    last_end = 0
    for number, source in enumerate(result.pages, 1):
        try:
            page = Page(
                page_number=source.page_number,
                spans=source.spans,
                lines=source.lines or (),
                selection_marks=source.selection_marks or (),
            )
        except ValidationError:
            raise LayoutError("LAYOUT_INVALID") from None
        if page.page_number != number:
            raise LayoutError("LAYOUT_INVALID")
        for span in page.spans:
            if span.offset < last_end or span.end > len(result.content):
                raise LayoutError("LAYOUT_INVALID")
            last_end = span.end
        if not any(char.isalpha() for line in page.lines for char in line.content):
            raise LayoutError("LAYOUT_UNREADABLE")
        references = [s for line in page.lines for s in line.spans]
        references.extend(mark.span for mark in page.selection_marks)
        for ref in references:
            if not any(s.offset <= ref.offset and ref.end <= s.end for s in page.spans):
                raise LayoutError("LAYOUT_INVALID")
        for line in page.lines:
            cited = " ".join(result.content[s.offset : s.end] for s in line.spans)
            if cited.split() != line.content.split():
                raise LayoutError("LAYOUT_INVALID")
        pages.append(page)
    return LayoutDocument(content=result.content, pages=tuple(pages))


@asynccontextmanager
async def layout_client() -> AsyncIterator[DocumentIntelligenceClient]:
    endpoint = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT", "")
    in_azure = bool(os.getenv("CONTAINER_APP_NAME"))
    credential = "ManagedIdentityCredential" if in_azure else "AzureCliCredential"
    if (
        not re.fullmatch(
            r"https://di-hub-[a-z0-9]{13}\.cognitiveservices\.azure\.com/?", endpoint
        )
        or os.getenv("AZURE_TOKEN_CREDENTIALS") != credential
        or (in_azure and not os.getenv("AZURE_CLIENT_ID"))
    ):
        raise LayoutError("LAYOUT_CONFIGURATION_INVALID")
    logging.getLogger("azure").setLevel(logging.CRITICAL)
    async with (
        DefaultAzureCredential(require_envvar=True) as identity,
        DocumentIntelligenceClient(
            endpoint,
            identity,
            api_version=API_VERSION,
            retry_total=1,
            logging_enable=False,
        ) as client,
    ):
        yield client


async def read_layout(
    client: DocumentIntelligenceClient,
    pdf: bytes,
    *,
    expected_pages: int,
    timeout: float = 60,
) -> LayoutDocument:
    operation_id = None
    deletion_warning = False
    failure = None
    try:
        async with asyncio.timeout(timeout):
            poller = await client.begin_analyze_document(
                MODEL,
                body=BytesIO(pdf),
                string_index_type="unicodeCodePoint",
                output_content_format="text",
            )
            operation_id = poller.details["operation_id"]
            if not operation_id:
                raise LayoutError("LAYOUT_INVALID")
            result = await poller.result()
            document = parse_layout(result, expected_pages)
    except LayoutError as error:
        failure = str(error)
    except TimeoutError:
        failure = "LAYOUT_TIMEOUT"
    except (AzureError, OSError):
        failure = "LAYOUT_UNAVAILABLE"
    except (KeyError, TypeError, AttributeError, ValueError):
        failure = "LAYOUT_INVALID"
    finally:
        # A timeout can occur after Azure has already allocated a result.
        if operation_id:
            try:
                async with asyncio.timeout(5):
                    await client.delete_analyze_result(MODEL, operation_id)
            except (AzureError, OSError, ValueError):
                logger.warning("LAYOUT_DELETE_FAILED")
                deletion_warning = True
    if failure:
        raise LayoutError(failure, deletion_warning=deletion_warning)
    return document.model_copy(update={"deletion_warning": deletion_warning})
