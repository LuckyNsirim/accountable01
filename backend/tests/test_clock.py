from test_deals import create


def test_SPEC_075_082_midnight(api, monkeypatch):
    deal = api.post(
        "/api/deals", json={**create(api), "expected_close_date": "2026-12-29"}
    ).json()
    assert not deal["late"]
    monkeypatch.setenv("CRM_DATE", "2026-12-30")
    assert api.get("/api/pipeline").json()["columns"][0]["cards"][0]["late"]
    r = api.post(
        "/api/activities",
        json={
            "deal_id": deal["id"],
            "description": "Midnight",
            "type": "email",
            "occurred_at": "2027-01-01T00:15:00+02:00",
        },
    )
    assert r.json()["occurred_at"] == "2026-12-31T22:15:00+00:00"
