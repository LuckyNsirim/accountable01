import pytest


@pytest.mark.parametrize(
    "url,data",
    [
        ("organizations", {"name": " "}),
        ("organizations", {"name": "X", "website": "www"}),
        ("contacts", {"name": "A", "email": "oops"}),
        ("contacts", {"name": "A", "organization_id": -1}),
    ],
)
def test_SPEC_069_070_071(api, url, data):
    assert api.post("/api/" + url, json=data).status_code == 422


def test_SPEC_076_078_102_107(api):
    url = "/api/contacts"
    a = api.post(url, json={"name": " <Ana> ", "phone": "012-345"}).json()
    assert (
        a["name"] == "<Ana>"
        and a["organization_name"] == "independant"
        and a["status"] == "lead"
    )
    b = api.post(url, json={"name": "B", "organization_id": None}).json()
    assert a["organization_id"] == b["organization_id"]
    org = "/api/organizations/" + str(a["organization_id"])
    assert api.delete(org).json()["error"]["impact"]["blockers"][0]["count"] == 2
    for item in [a, b]:
        u = url + "/" + str(item["id"])
        assert api.patch(u, json={"phone": None}).json()["phone"] is None
        assert api.delete(u).status_code == 409
        assert api.delete(u + "?confirmed_counts=0,0,0").status_code == 204
    assert api.delete(org).status_code == 204
    assert (
        api.post(url, json={"name": "New"}).json()["organization_id"]
        != a["organization_id"]
    )
