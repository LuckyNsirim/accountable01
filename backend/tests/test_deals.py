from datetime import date

import pytest
from sqlalchemy import event

from backend.database.schema import deals, events
from backend.deals.forecast import expected
from backend.deals.lifecycle import DEFAULTS, targets, transition
from backend.deals.ordering import insert
from backend.http import Problem


def test_SPEC_001_050_055_058():
    assert list(DEFAULTS.values()) == [5, 15, 50, 70, 100, 0]
    stages = list(DEFAULTS)
    for i, s in enumerate(stages):
        for last in stages[:4] if i == 5 else [None]:
            valid = (
                [stages[i + 1], "lost"]
                if i < 4
                else ["negotiation" if i == 4 else last]
            )
            assert targets(s, last) == valid
            row = {"stage": s, "last_open_stage": last, "probability": 45}
            for dest in stages:
                if s == dest:
                    continue
                if dest in valid:
                    result = transition(
                        row, {"stage": dest, "probability": 13}, date.today()
                    )
                    assert result["probability"] == DEFAULTS[dest]
                    assert result["last_open_stage"] == (
                        s if dest in stages[4:] else None
                    )
                else:
                    with pytest.raises(Problem):
                        transition(row, {"stage": dest}, date.today())


def test_SPEC_080_089():
    assert expected(10, 5) * 2 == 2
    assert insert(list("ABCD"), "B", 2) == list("ACBD")
    for pos in range(4):
        assert insert(list("ABCD"), "B", pos)[pos] == "B"
    assert insert([], 1, 0) == [1]
    for pos in (-1, 4):
        with pytest.raises(Problem):
            insert(list("ABCD"), "B", pos)


def create(api):
    person = api.post("/api/contacts", json={"name": "Ada"}).json()
    data = {
        "name": "Example",
        "main_contact_id": person["id"],
        "organization_id": person["organization_id"],
        "value_cents": 1000000,
        "expected_close_date": "2026-12-28",
    }
    return data


def test_SPEC_059_088_move_requires_matching_source_when_supplied(api):
    deal = api.post("/api/deals", json=create(api)).json()
    path = f"/api/deals/{deal['id']}"
    moved = api.patch(path, json={"expected_stage": "new", "stage": "lost"})
    assert moved.status_code == 200
    before = api.get(path + "/timeline").json()
    stale = api.patch(
        path,
        json={"expected_stage": "new", "stage": "new", "position": 0, "name": "Stale"},
    )
    assert stale.status_code == 409
    assert stale.json()["error"]["code"] == "stale_stage"
    assert api.get(path).json() == moved.json()
    assert api.get(path + "/timeline").json() == before


def test_SPEC_072_054_088_091_112(api):
    data = create(api)
    for invalid in [
        {"value_cents": -1},
        {"value_cents": 1.1},
        {"stage": "won"},
        {"probability": 101},
        {"expected_close_date": "bad"},
        {"main_contact_id": 1},
        {"position": 0},
    ]:
        assert api.post("/api/deals", json=data | invalid).status_code == 422
    row = api.post("/api/deals", json=data).json()
    assert row["probability"] == 5 and row["late"]
    url = "/api/deals/" + str(row["id"])
    assert api.patch(url, json={"stage": "won"}).status_code == 409
    assert api.patch(url, json={"position": 1}).status_code == 422
    assert api.patch(url, json={"probability": 45}).json()["probability"] == 45
    assert api.patch(url, json={"name": "Updated"}).json()["probability"] == 45

    def fail(*args):
        raise RuntimeError("Injected")

    engine = api.app.state.db

    def snapshot():
        with engine.connect() as c:
            return [c.execute(t.select()).all() for t in [deals, events]]

    before = snapshot()

    def intercept(conn, clause, *args):
        if getattr(clause, "table", None) is events:
            fail()

    event.listen(engine, "before_execute", intercept)
    with pytest.raises(RuntimeError):
        api.patch(url, json={"stage": "qualified"})
    event.remove(engine, "before_execute", intercept)
    assert before == snapshot()
    for s in ["qualified", "proposal", "negotiation", "won"]:
        result = api.patch(url, json={"stage": s, "probability": 35}).json()
        assert result["probability"] == DEFAULTS[s]
    assert result["actual_close_date"] == "2026-12-29"
    assert api.patch(url, json={"probability": 2}).status_code == 422
    assert api.patch(url, json={"stage": "negotiation"}).json()["late"]
