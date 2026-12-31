import pytest
from sqlalchemy import create_engine, inspect, select

from backend.database.connection import initialize
from backend.database.schema import organizations


def test_SPEC_077_121_140(tmp_path):
    file = tmp_path / "db"
    engine = initialize(
        file, lambda c: c.execute(organizations.insert().values(name="Original"))
    )
    assert len(inspect(engine).get_table_names()) == 5
    with engine.begin() as c:
        c.execute(organizations.delete())
    engine.dispose()
    with initialize(file, None).connect() as c:
        assert not c.execute(select(organizations)).all()


@pytest.mark.parametrize("data", [b"", b"unrecognized"])
def test_SPEC_099(data, tmp_path):
    p = tmp_path / "db"
    p.write_bytes(data)
    with pytest.raises(RuntimeError, match="restore"):
        initialize(p, None)
    assert p.read_bytes() == data


def test_SPEC_140_populated(tmp_path):
    p = tmp_path / "db"
    engine = create_engine(f"sqlite:///{p}")
    organizations.create(engine)
    with engine.begin() as c:
        c.execute(organizations.insert().values(name="Keep"))
    engine.dispose()
    before = p.read_bytes()
    with pytest.raises(RuntimeError):
        initialize(p, None)
    assert p.read_bytes() == before


def test_SPEC_121_failure(tmp_path):
    p = tmp_path / "db"
    with pytest.raises(RuntimeError):
        initialize(p, lambda c: 1 / 0)
    assert not p.exists()
