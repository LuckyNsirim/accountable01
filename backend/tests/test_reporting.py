from test_deals import create

from backend.dashboard.queries import months


def test_SPEC_031_030_084():
    from datetime import date

    assert [m["month"] for m in months([], date(2027, 1, 1))] == [
        "2026-08",
        "2026-09",
        "2026-10",
        "2026-11",
        "2026-12",
        "2027-01",
    ]


def test_SPEC_002_056_057_058_061_083_109_110_111(api):
    def dash():
        r = api.get("/api/dashboard").json()
        assert api.get("/api/pipeline").json()["summary"] == r["summary"]
        return r

    assert not any(m["won_count"] for m in dash()["months"])
    deal = api.post("/api/deals", json=create(api)).json()
    url = "/api/deals/" + str(deal["id"])

    def timeline():
        return api.get(url + "/timeline").json()["items"]

    assert timeline() == []
    item = api.post(
        "/api/activities",
        json={
            "description": "Call",
            "deal_id": deal["id"],
            "type": "call",
            "follow_up_date": "2026-12-29",
        },
    ).json()
    for stage in ["qualified", "proposal", "negotiation", "won"]:
        assert api.patch(url, json={"stage": stage}).status_code == 200
    assert dash()["months"][-1]["won_cents"] == 1000000
    assert dash()["follow_ups"][0]["id"] == item["id"]
    assert len(timeline()) == 5
    stamp = timeline()[0]["occurred_at"]
    api.patch(url, json={"actual_close_date": "2026-11-11", "value_cents": 10})
    assert (
        dash()["months"][-2]["won_cents"] == 10
        and dash()["months"][-1]["won_count"] == 0
    )
    assert timeline()[0]["occurred_at"] == stamp
    api.patch(url, json={"stage": "negotiation"})
    assert dash()["months"][-2]["won_count"] == 0
    assert dash()["summary"]["expected_cents"] == 7
    assert api.patch(url, json={"stage": "lost"}).status_code == 200
    assert dash()["summary"]["open_value_cents"] == 0
    assert api.get(url + "/deletion-impact").json() == {
        "allowed": True,
        "blockers": [],
        "activities": 1,
        "stage_events": 6,
        "unfinished_tasks": 1,
    }
    assert api.delete(url).status_code == 409
    assert len(timeline()) == 7
    assert api.delete(url + "?confirmed_counts=1,6,1").status_code == 204
    assert not dash()["recent"] and not dash()["follow_ups"]


def test_SPEC_063_073_083_105_107_113(api):
    data = create(api)
    parent = data["main_contact_id"]
    p = "/api/contacts/" + str(parent)
    body = {"description": " hello ", "type": "note", "contact_id": parent}
    a = "/api/activities"
    for bad in [
        {"contact_id": None},
        {"deal_id": 1},
        {"done": True},
        {"done": True, "follow_up_date": "2026-12-29"},
        {"description": "  "},
        {"type": "meeting"},
    ]:
        assert api.post(a, json=body | bad).status_code == 422
    for i in range(12):
        r = api.post(
            a,
            json=body
            | {
                "occurred_at": "2026-12-28T15:00:00+02:00",
                "follow_up_date": f"2026-12-{20 + i}",
            },
        )
        assert r.status_code == 201
    url = a + "/" + str(r.json()["id"])

    def patch(**kwargs):
        return api.patch(url, json=kwargs).json()

    assert api.patch(url, json={"contact_id": parent}).status_code == 422
    assert patch(done=True)["done"]
    assert patch(description="Updated")["done"]
    assert not patch(follow_up_date="2026-11-01")["done"]
    conflict = api.patch(
        url, json={"expected_follow_up_date": "2026-12-31", "done": True}
    )
    assert conflict.status_code == 409
    assert conflict.json()["error"]["code"] == "stale_follow_up"
    assert patch(expected_follow_up_date="2026-11-01", done=True)["done"]
    assert not patch(expected_follow_up_date="2026-11-01", done=False)["done"]
    report = api.get("/api/dashboard").json()
    assert (
        len(report["recent"]) == 10 and report["recent"][0]["description"] == "Updated"
    )
    assert report["follow_ups"][0]["description"] == "Updated"
    assert not patch(follow_up_date=None)["done"]
    assert api.get(p + "/deletion-impact").json()["allowed"]
    deal = api.post("/api/deals", json=data).json()
    assert api.delete(p).status_code == 409
    assert (
        api.patch(
            p,
            json={
                "organization_id": api.post(
                    "/api/organizations", json={"name": "Other"}
                ).json()["id"]
            },
        ).status_code
        == 409
    )
    assert (
        api.delete(f"/api/deals/{deal['id']}?confirmed_counts=0,0,0").status_code == 204
    )
    assert api.delete(p).status_code == 409
    assert api.delete(url).status_code == 409
    assert api.get(url).status_code == 200
    assert api.delete(p + "?confirmed_counts=12,0,11").status_code == 204
    assert api.get(url).status_code == 404
    assert api.get(a).json() == {"items": []}
    assert api.post("/api/stage_events", json={}).status_code in [404, 405]


def test_SPEC_062_new_activity_requires_fresh_confirmation(api):
    contact = create(api)["main_contact_id"]
    url = f"/api/contacts/{contact}"
    body = {"contact_id": contact, "type": "note", "description": "New"}
    assert api.post("/api/activities", json=body).status_code == 201
    response = api.delete(url + "?confirmed_counts=0,0,0")
    assert response.status_code == 409
    assert response.json()["error"]["impact"]["activities"] == 1
    assert api.delete(url + "?confirmed_counts=1,0,0").status_code == 204
