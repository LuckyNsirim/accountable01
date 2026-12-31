import pytest
from fastapi.testclient import TestClient

from backend.database.connection import transaction
from backend.database.schema import metadata
from backend.main import app


@pytest.fixture
def api(tmp_path, monkeypatch):
    monkeypatch.setenv("CRM_TEST_DIR", str(tmp_path / "accountable-test"))
    monkeypatch.setenv("CRM_DATE", "2026-12-29")
    with TestClient(app, base_url="http://127.0.0.1") as client:
        with transaction(app.state.db) as c:
            for t in reversed(metadata.sorted_tables):
                c.execute(t.delete())
        yield client
