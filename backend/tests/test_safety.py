from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from backend.database.connection import initialize
from backend.database.seed import seed


def test_browser_origin_must_match_local_host_and_port(api):
    path = "/api/contacts"
    host = "127.0.0.1:8000"
    for origin in ["http://127.0.0.1:5174", "http://localhost:8000", "null"]:
        headers = {"host": host, "origin": origin}
        assert api.get(path, headers=headers).status_code == 403
        response = api.post(path, headers=headers, json={"name": "Blocked"})
        assert response.status_code == 403
    assert api.get(path).json()["items"] == []
    same_origin = {"host": host, "origin": "http://" + host}
    assert (
        api.post(path, headers=same_origin, json={"name": "Local"}).status_code == 201
    )


def test_refuse_nonlocal_host(api):
    assert (
        api.get("/api/contacts", headers={"host": "other.example"}).status_code == 400
    )


def test_SPEC_099_permissions(tmp_path):
    db = tmp_path / "sample"
    initialize(db, seed).dispose()
    before = db.read_bytes()
    with (
        patch("backend.database.connection.os.access", return_value=False),
        pytest.raises(RuntimeError, match="restore"),
    ):
        initialize(db, seed)
    assert db.read_bytes() == before


def test_SPEC_113_unexpected(api):
    with patch(
        "backend.contacts.service.collection",
        side_effect=RuntimeError("private information"),
    ):
        response = TestClient(
            api.app, base_url="http://127.0.0.1", raise_server_exceptions=False
        ).get("/api/contacts")
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "unavailable"
    assert "private information" not in response.text
