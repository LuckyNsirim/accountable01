from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from backend.database.connection import initialize
from backend.database.seed import seed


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
        response = TestClient(api.app, raise_server_exceptions=False).get(
            "/api/contacts"
        )
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "unavailable"
    assert "private information" not in response.text
