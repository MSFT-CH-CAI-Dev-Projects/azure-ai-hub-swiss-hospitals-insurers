"""UC-001 routes. The hub's Presenter middleware runs before this router."""

import asyncio
import json
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from pydantic import ValidationError
from starlette.concurrency import run_in_threadpool

from .checklist import Package
from .completed import LEGACY_ID, PUBLISHED, load_example
from .extraction import Contract, ExtractionError, extract, model_client
from .layout import LayoutError, layout_client, read_layout
from .presentation import (
    Context,
    InvalidReview,
    Presentation,
    present,
    reviewed_rows,
    seal,
)
from .study import MAX_STUDY_BYTES, StudyError, read_study


class StudySelection(Contract):
    key: str


def media_type(request: Request) -> str:
    return request.headers.get("content-type", "").partition(";")[0].strip().lower()


async def bounded(request: Request, limit: int) -> bytes:
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > limit:
            raise HTTPException(413, "BODY_TOO_LARGE")
        body.extend(chunk)
    return bytes(body)


async def parse[T: Contract](request: Request, schema: type[T]) -> T:
    if media_type(request) != "application/json":
        raise HTTPException(415, "JSON_REQUIRED")
    try:
        return schema.model_validate_json(await bounded(request, 256 * 1024))
    except ValidationError:
        # FastAPI's default validation body can echo submitted document data.
        raise HTTPException(422, "INVALID_INPUT") from None


def router(root: Path) -> APIRouter:
    api = APIRouter(prefix="/api/uc-001")
    packages = {}
    paths = {}
    cases = []
    for case in json.loads((root / "manifest.json").read_text(encoding="utf-8"))[
        "cases"
    ]:
        case_id = case["caseId"]
        packages[case_id] = Package(root, case_id)
        entry = {"caseId": case_id}
        for group in ("documents", "availableAttachments"):
            entry[group] = []
            for doc in case[group]:
                key = doc["key"]
                path = (root / doc["path"]).resolve()
                folder = root.resolve() / case_id
                if group == "availableAttachments":
                    folder /= "available"
                if (
                    path.parent != folder
                    or path.name != key
                    or path.suffix != ".pdf"
                    or not path.is_file()
                    or (case_id, key) in paths
                ):
                    raise ValueError("INVALID_MANIFEST")
                paths[case_id, key] = path
                entry[group].append(
                    {k: doc[k] for k in ("key", "type", "language", "pageCount")}
                )
        cases.append(entry)

    def package_for(case_id: str) -> Package:
        if case_id not in packages:
            raise HTTPException(404, "UNKNOWN_CASE")
        return packages[case_id]

    @api.get("/cases")
    async def list_cases():
        return {"cases": cases}

    def reviewed(run_id: str):
        if run_id not in PUBLISHED:
            raise HTTPException(404, "EXAMPLE_UNAVAILABLE")
        try:
            run = load_example(root, packages["B"], PUBLISHED[run_id])
            if run.descriptor()["runId"] != run_id:
                raise ValueError("MISMATCHED_RUN")
            return run
        except FileNotFoundError:
            raise HTTPException(404, "EXAMPLE_UNAVAILABLE") from None
        except (OSError, ValueError):
            raise HTTPException(409, "INCOMPATIBLE_EXAMPLE") from None

    @api.get("/completed")
    def completed_list():
        runs = []
        for run_id in PUBLISHED:
            try:
                runs.append(reviewed(run_id).descriptor())
            except HTTPException as exc:
                if exc.status_code not in (404, 409):
                    raise
        return {"runs": runs, "unavailable": len(runs) != len(PUBLISHED)}

    @api.get("/completed/{run_id}")
    def completed(run_id: str):
        if run_id == "B":
            return reviewed(LEGACY_ID).model_dump(exclude_unset=True)
        run = reviewed(run_id)
        return {**run.model_dump(exclude_unset=True), "runId": run_id}

    @api.get("/cases/{case_id}/documents/{key}")
    async def document(case_id: str, key: str):
        path = paths.get((case_id, key))
        if path is None:
            raise HTTPException(404, "UNKNOWN_DOCUMENT")
        return FileResponse(
            path,
            media_type="application/pdf",
            filename=key,
            content_disposition_type="inline",
            headers={"X-Content-Type-Options": "nosniff"},
        )

    @api.post("/cases/B/study")
    async def study(request: Request):
        if media_type(request) == "application/json":
            selection = await parse(request, StudySelection)
            path = paths.get(("B", selection.key))
            if not path or selection.key in package_for("B").documents:
                raise HTTPException(404, "UNKNOWN_ATTACHMENT")
            data = path.read_bytes()
        elif media_type(request) == "application/pdf":
            data = await bounded(request, MAX_STUDY_BYTES)
        else:
            raise HTTPException(415, "PDF_REQUIRED")
        try:
            citation = await run_in_threadpool(read_study, data)
        except StudyError as exc:
            raise HTTPException(
                413 if str(exc) == "STUDY_TOO_LARGE" else 422, str(exc)
            ) from None
        return {"readable": citation is not None, "study": citation}

    @api.post("/cases/{case_id}/analyse")
    async def analyse(case_id: str, request: Request):
        package = package_for(case_id)
        context = await parse(request, Context)
        warning = False
        unreadable_course = False
        try:
            async with asyncio.timeout(210):
                documents = {}
                async with layout_client() as client:
                    for key, meta in package.documents.items():
                        try:
                            result = await read_layout(
                                client,
                                paths[case_id, key].read_bytes(),
                                expected_pages=meta["pageCount"],
                            )
                        except LayoutError as exc:
                            if (
                                str(exc) != "LAYOUT_UNREADABLE"
                                or meta["type"] != "course_sheet"
                            ):
                                raise
                            unreadable_course = True
                            warning |= exc.deletion_warning
                            continue
                        warning |= result.deletion_warning
                        documents[key] = result
                async with model_client() as model:
                    candidates = await extract(
                        model,
                        documents,
                        language=context.language,
                        perspective=context.perspective,
                    )
                snapshot = package.evaluate(
                    documents, candidates, unreadable_course=unreadable_course
                )
                return {
                    "snapshot": seal(
                        snapshot.model_copy(update={"deletionWarning": warning})
                    )
                }
        except (LayoutError, ExtractionError, TimeoutError) as exc:
            return JSONResponse(
                {
                    "detail": "ANALYSIS_TIMEOUT"
                    if isinstance(exc, TimeoutError)
                    else str(exc),
                    "deletionWarning": warning
                    or getattr(exc, "deletion_warning", False),
                },
                status_code=503,
            )

    @api.post("/cases/{case_id}/review")
    async def review(case_id: str, request: Request):
        package = package_for(case_id)
        body = await parse(request, Presentation)
        if body.perspective != "hospital":
            raise HTTPException(422, "INVALID_REVIEW")
        try:
            rows = reviewed_rows(package, body)
        except InvalidReview as exc:
            raise HTTPException(
                409 if str(exc) == "STALE_SNAPSHOT" else 422, str(exc)
            ) from None
        fields = (
            "findingId",
            "status",
            "reasonCode",
            "reviewState",
            "humanValue",
            "selectedSource",
        )
        return {"updates": [{k: row[k] for k in fields} for row in rows]}

    @api.post("/cases/{case_id}/present")
    async def presentation(case_id: str, request: Request):
        package = package_for(case_id)
        body = await parse(request, Presentation)
        try:
            return await present(package, body)
        except InvalidReview as exc:
            raise HTTPException(
                409 if str(exc) == "STALE_SNAPSHOT" else 422, str(exc)
            ) from None
        except ExtractionError as exc:
            raise HTTPException(503, str(exc)) from None

    return api
