"""Render the synthetic documents and transcripts without reading the answer keys."""

import json
from io import BytesIO
from pathlib import Path

import pypdfium2 as pdfium
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfgen.canvas import Canvas

from documents import DOCUMENTS, Document, Page, french_study

ROOT = Path(__file__).resolve().parent
WIDTH, HEIGHT = A4
INK = "#172D43"
TEAL = "#00695C"
MUTED = "#445C71"


def draw_page(
    canvas: Canvas, doc: Document, page: Page, number: int, margin: int
) -> str:
    french = doc.case == "B"
    form = doc.kind == "request_form"
    lines = []
    width = WIDTH - 2 * margin

    def text(x, top, value, size=11, bold=False, color=INK):
        font = "Helvetica-Bold" if bold else "Helvetica"
        if canvas.stringWidth(value, font, size) > WIDTH - margin - x + 0.1:
            raise ValueError(f"Line too wide: {value}")
        canvas.setFillColor(color)
        canvas.setFont(font, size)
        canvas.drawString(x, HEIGHT - top, value)
        lines.append(value)

    def rule(top, color):
        canvas.setStrokeColor(color)
        canvas.line(margin, HEIGHT - top, WIDTH - margin, HEIGHT - top)

    heading = "DOSSIER FICTIF" if french else "FIKTIVES DOSSIER"
    text(margin, 51, f"DEMO   /   {heading}   {doc.case}", 10, True, TEAL)
    label = "Page" if french else "Seite"
    text(
        WIDTH - margin - 60, 51, f"{label} {number} / {len(doc.pages)}", 10, color=MUTED
    )
    rule(65, TEAL)
    text(margin, 104, page.title, 22, True)
    y = 142
    for label, value in page.sections:
        if label:
            text(margin, y, label, 10, True, TEAL)
            if not form:
                y += 19
        indent = 146 if form else 0
        for line in simpleSplit(value, "Helvetica", 11, width - indent):
            text(margin + indent, y, line)
            y += 17
        if form:
            rule(y - 4, "#D8E2EA")
        y += 18 if label else 12

    if y > HEIGHT - 90:
        raise ValueError(f"Page overflow: {doc.case}/{doc.kind} p. {number}")
    rule(HEIGHT - 82, TEAL)
    if french:
        text(
            margin,
            HEIGHT - 62,
            "Données synthétiques. Document généré par IA, sans validation clinique.",
            10,
            True,
        )
        text(
            margin,
            HEIGHT - 46,
            "Personnes, institutions, médicaments et études fictifs. Aucun usage clinique.",
            9,
            color=MUTED,
        )
    else:
        text(
            margin,
            HEIGHT - 62,
            "Synthetische Daten. Mit KI erstellt, nicht klinisch geprüft.",
            10,
            True,
        )
        text(
            margin,
            HEIGHT - 46,
            "Personen, Einrichtungen, Arzneimittel und Studien sind fiktiv. Nicht für den klinischen Einsatz.",
            9,
            color=MUTED,
        )
    canvas.showPage()
    return "\n".join(lines)


def render(doc: Document, path: Path, margin: int = 46) -> dict[int, str]:
    path.parent.mkdir(parents=True, exist_ok=True)
    stream = BytesIO()
    canvas = Canvas(stream, pagesize=A4, invariant=True)
    canvas.setAuthor("Synthetic demo")
    canvas.setTitle(doc.pages[0].title)
    pages = {
        n: draw_page(canvas, doc, page, n, margin)
        for n, page in enumerate(doc.pages, 1)
    }
    canvas.save()
    if doc.scan:
        # Rasterise the whole sheet, including the disclosure, without a hidden text layer.
        if len(pages) != 1:
            raise ValueError("The scan fixture must contain exactly one page.")
        with pdfium.PdfDocument(stream.getvalue()) as pdf:
            image = pdf[0].render(scale=2.5, grayscale=True).to_pil().copy()
        image.save(path.with_suffix(".png"))
        scan = Canvas(str(path), pagesize=A4, invariant=True)
        scan.setAuthor("Synthetic demo")
        scan.setTitle("Scan")
        scan.drawImage(ImageReader(image), 0, 0, WIDTH, HEIGHT)
        scan.showPage()
        scan.save()
    else:
        path.write_bytes(stream.getvalue())
    return pages


def generate(root: Path) -> None:
    cases = {}
    index = {}
    for doc in DOCUMENTS:
        case = cases.setdefault(
            doc.case, {"caseId": doc.case, "documents": [], "availableAttachments": []}
        )
        key = f"{doc.kind}.pdf"
        relative = Path(doc.case, "available" if doc.available else "", key)
        pages = render(doc, root / relative)
        index.setdefault(doc.case, {})[key] = pages
        case["availableAttachments" if doc.available else "documents"].append(
            {
                "key": key,
                "path": relative.as_posix(),
                "type": doc.kind,
                "language": "fr" if doc.case == "B" else "de",
                "pageCount": len(pages),
            }
        )

    manifest = {"fixtureVersion": 1, "cases": list(cases.values())}
    for name, data in [("manifest", manifest), ("pages", index)]:
        (root / f"{name}.json").write_text(
            json.dumps(data, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
            newline="\n",
        )

    variants = root / "expected" / "variants"
    for variant, page in [
        ("reexport", french_study()),
        ("wrong-year", french_study(year=2024)),
        ("wrong-title", french_study(title="Exempline B et le sous-type Démo-Z")),
    ]:
        render(
            Document("B", "study", [page]),
            variants / variant / "study.pdf",
            margin=62 if variant == "reexport" else 46,
        )


if __name__ == "__main__":
    generate(ROOT)
