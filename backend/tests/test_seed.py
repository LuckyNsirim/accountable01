import pytest
from sqlalchemy import select

from backend.config import DEFAULT, path, today
from backend.database.connection import initialize
from backend.database.schema import STAGES, activities, deals, events
from backend.database.seed import reset, seed


def test_SPEC_124(monkeypatch):
    monkeypatch.setenv("CRM_TEST_DIR", str(DEFAULT.parent))
    with pytest.raises(ValueError):
        path()


def test_SPEC_116_118_123(tmp_path):
    db = initialize(tmp_path / "sample", seed)
    with db.begin() as c:
        assert set(c.scalars(select(deals.c.stage))) == set(STAGES)
        due = list(
            c.scalars(select(activities.c.follow_up_date).where(~activities.c.done))
        )
        assert min(due) < today() < max(due) and today() in due
        before = c.execute(select(events)).all()
        assert before
    with pytest.raises(ValueError):
        reset(db, lambda c: None)
    with db.connect() as c:
        assert before == c.execute(select(events)).all()
