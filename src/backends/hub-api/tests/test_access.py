import pytest
from fastapi.testclient import TestClient

from hub_api.main import app


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/"),
        ("GET", "/assets/main.js"),
        ("GET", "/api/demos"),
        ("POST", "/api/demos"),
        ("GET", "/docs"),
        ("GET", "/openapi.json"),
    ],
)
def test_unsigned_requests_get_no_hub_content(method: str, path: str) -> None:
    with TestClient(app) as client:
        response = client.request(method, path, follow_redirects=False)

    assert response.status_code == 401
    assert response.headers["cache-control"] == "no-store"
    assert not response.content
