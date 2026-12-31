from test_deals import create


def test_SPEC_108_081_090(api):
    data = create(api)

    def board():
        return api.get("/api/pipeline").json()

    assert len(board()["columns"]) == 6
    ids = [
        api.post("/api/deals", json=data | {"name": k, "value_cents": 10}).json()["id"]
        for k in "ABCD"
    ]
    assert board()["summary"] == {
        "open_count": 4,
        "open_value_cents": 40,
        "expected_cents": 4,
    }
    url = "/api/deals/" + str(ids[1])
    api.patch(url, json={"position": 2})
    assert [d["name"] for d in board()["columns"][0]["cards"]] == list("ACBD")
    assert api.delete(url + "?confirmed_counts=0,0,0").status_code == 204
    assert [d["position"] for d in board()["columns"][0]["cards"]] == [0, 1, 2]
    api.patch("/api/deals/" + str(ids[0]), json={"stage": "lost"})
    assert board()["summary"]["open_count"] == 2
    assert board()["columns"][-1]["expected_cents"] == 0
