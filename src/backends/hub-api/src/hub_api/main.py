from fastapi import FastAPI, Request, Response, status
from starlette.middleware.base import RequestResponseEndpoint

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def require_presenter(
    request: Request, call_next: RequestResponseEndpoint
) -> Response:
    # Deny every path until the presenter check in H2 is available.
    return Response(
        status_code=status.HTTP_401_UNAUTHORIZED,
        headers={"Cache-Control": "no-store"},
    )
