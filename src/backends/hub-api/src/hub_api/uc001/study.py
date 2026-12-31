"""Read the supplied French study locally. No file paths, storage or Azure calls."""

import logging
import re
from dataclasses import dataclass
from io import BytesIO

from pypdf import PdfReader
from pypdf.errors import DependencyError, PyPdfError

MAX_STUDY_BYTES = 2 * 1024 * 1024
MAX_STUDY_PAGES = 3


class StudyError(Exception):
    """Invalid input, distinct from a readable PDF without a usable citation."""


@dataclass(frozen=True)
class Study:
    title: str
    authors: tuple[str, ...]
    year: int
    page: int
    quote: str


def _citation(reader: PdfReader, request_page: str | None = None) -> Study | None:
    if reader.is_encrypted:
        raise StudyError("STUDY_INVALID")
    if not 1 <= len(reader.pages) <= MAX_STUDY_PAGES:
        raise StudyError("STUDY_PAGE_COUNT")
    candidates = []
    regimens = []
    for number, page in enumerate(reader.pages, 1):
        lines = [
            line.strip() for line in page.extract_text().splitlines() if line.strip()
        ]
        for i, label in enumerate(lines):
            if label == "Schéma étudié" and i + 1 < len(lines):
                regimens.append(lines[i + 1])
            if label != "Titre" or i + 5 >= len(lines):
                continue
            title, by, authors, publication, journal = lines[i + 1 : i + 6]
            year = re.search(r", (\d{4})$", journal)
            if by == "Auteurs" and publication == "Publication" and year:
                candidates.append(
                    Study(
                        title,
                        tuple(re.split(r",\s+| et ", authors)),
                        int(year[1]),
                        number,
                        " ".join(lines[i + 1 : i + 6]),
                    )
                )
    if request_page is not None:
        requested = re.findall(
            r"la prise en charge d[’']([^,]+, \d+ mg toutes les \d+ semaines\.)",
            " ".join(request_page.split()),
        )
        if len(requested) != 1 or regimens != requested:
            return None
    return candidates[0] if len(candidates) == 1 else None


def read_study(pdf: bytes, request_page: str | None = None) -> Study | None:
    if len(pdf) > MAX_STUDY_BYTES:
        raise StudyError("STUDY_TOO_LARGE")
    if not pdf.startswith(b"%PDF-"):
        raise StudyError("STUDY_INVALID")
    logging.getLogger("pypdf").setLevel(logging.CRITICAL)
    try:
        with BytesIO(pdf) as stream, PdfReader(stream, strict=True) as reader:
            return _citation(reader, request_page)
    except (
        PyPdfError,
        DependencyError,
        ValueError,
        TypeError,
        LookupError,
        OSError,
        RuntimeError,
    ):
        # Parser exceptions can include fragments of the submitted document.
        raise StudyError("STUDY_INVALID") from None
