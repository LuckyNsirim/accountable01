from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError
from test_deals import create

from backend.database.schema import activities, contacts, deals, events, organizations


def test_SPEC_100_105_omitted_fields_are_distinct_from_null(api: TestClient) -> None:
    data = create(api)
    deal = api.post("/api/deals", json=data).json()
    activity = api.post(
        "/api/activities",
        json={"type": "note", "description": "Check in", "deal_id": deal["id"]},
    ).json()
    assert activity["occurred_at"]
    for path, field in [
        (f"organizations/{data['organization_id']}", "name"),
        (f"contacts/{data['main_contact_id']}", "name"),
        (f"deals/{deal['id']}", "probability"),
        (f"activities/{activity['id']}", "occurred_at"),
        (f"activities/{activity['id']}", "description"),
    ]:
        url = f"/api/{path}"
        before = api.get(url).json()
        assert api.patch(url, json={}).json() == before
        invalid = api.patch(url, json={field: None})
        assert invalid.status_code == 422
        assert field in invalid.json()["error"]["fields"]
        assert api.get(url).json() == before


def test_SPEC_077_079_101_103_104_105(api):
    data = create(api)
    url = "/api/deals"
    res = api.post(url, json=data)
    assert res.status_code == 201
    d = res.json()
    for key in [
        "id",
        "main_contact_id",
        "organization_id",
        "value_cents",
        "probability",
        "position",
        "expected_cents",
    ]:
        assert type(d[key]) is int
    assert d["main_contact_name"] == "Ada"
    item = url + "/" + str(d["id"])
    assert api.get(item).json() == d
    assert api.get(
        url,
        params={
            "organization_id": d["organization_id"],
            "main_contact_id": d["main_contact_id"],
        },
    ).json() == {"items": [d]}
    assert api.get(url, params={"main_contact_id": 999}).json() == {"items": []}
    for patch in [
        {"id": 2},
        {"name": None},
        {"last_open_stage": "new"},
        {"expected_cents": 10},
        {"value_cents": "2"},
        {"probability": True},
    ]:
        assert api.patch(item, json=patch).status_code == 422
    data["expected_close_date"] = date.fromisoformat(data["expected_close_date"])
    for statement in [
        organizations.delete(),
        contacts.delete(),
        deals.insert().values(**data, stage="new", position=0, probability=5),
        events.insert().values(
            deal_id=d["id"], from_stage="new", to_stage="new", occurred_at="2026-01-01"
        ),
        activities.insert().values(
            type="note", description="Bad", done=False, occurred_at="2026-01-01"
        ),
    ]:
        with pytest.raises(IntegrityError), api.app.state.db.begin() as c:
            c.execute(statement)
    assert api.get(item).json() == d


def test_SPEC_083_074_068_equal_timestamp(api):
    d = api.post("/api/deals", json=create(api)).json()
    url = "/api/deals/" + str(d["id"])
    api.patch(url, json={"stage": "qualified"})
    stamp = api.get(url + "/timeline").json()["items"][0]["occurred_at"]
    for description in ["first", "second"]:
        assert (
            api.post(
                "/api/activities",
                json={
                    "deal_id": d["id"],
                    "type": "note",
                    "description": description,
                    "occurred_at": stamp,
                },
            ).status_code
            == 201
        )
    assert [i["description"] for i in api.get(url + "/timeline").json()["items"]] == [
        "Moved from New to Qualified",
        "second",
        "first",
    ]


@pytest.mark.parametrize("source", ["new", "qualified", "proposal", "negotiation"])
def test_SPEC_051_055_058_132_loss(api, source):
    d = api.post("/api/deals", json=create(api)).json()
    url = "/api/deals/" + str(d["id"])
    for s in ["qualified", "proposal", "negotiation"]:
        if d["stage"] == source:
            break
        d = api.patch(url, json={"stage": s}).json()
    lost = api.patch(url, json={"stage": "lost"}).json()
    assert lost["allowed_targets"] == [source] and lost["last_open_stage"] == source
    for s in ["new", "qualified", "proposal", "negotiation", "won"]:
        if s != source:
            assert api.patch(url, json={"stage": s}).status_code == 409
    reopened = api.patch(url, json={"stage": source}).json()
    assert reopened == d
    assert not any(m["won_count"] for m in api.get("/api/dashboard").json()["months"])


def test_SPEC_064_065_088_112_closed_and_reordered(api):
    data = create(api)
    d = api.post("/api/deals", json=data).json()
    url = "/api/deals/" + str(d["id"])
    api.patch(url, json={"stage": "qualified"})
    api.patch(url, json={"stage": "proposal", "probability": 13})
    res = api.patch(url, json={"stage": "won"})
    assert res.status_code == 409
    assert res.json()["error"]["fields"] == {"stage": "Choose Negotiation or Lost."}
    api.patch(url, json={"probability": 45})
    before = api.get(url + "/timeline").json()
    assert api.patch(url, json={"position": 0}).json()["probability"] == 45
    assert api.get(url + "/timeline").json() == before
    api.patch(url, json={"stage": "lost"})
    assert api.delete("/api/contacts/" + str(d["main_contact_id"])).status_code == 409
    impact = api.delete("/api/organizations/" + str(d["organization_id"])).json()[
        "error"
    ]["impact"]
    assert {b["resource"] for b in impact["blockers"]} == {"contacts", "deals"}
