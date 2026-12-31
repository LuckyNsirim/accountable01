import pytest
from sqlalchemy.exc import OperationalError
from test_deals import create

from backend.database.connection import connect
from backend.database.schema import metadata, organizations


def test_SPEC_120_failed_write_hides_parameters():
    engine = connect(":memory:")
    with engine.begin() as c:
        metadata.create_all(c)
        c.exec_driver_sql("PRAGMA query_only = ON")
        with pytest.raises(OperationalError) as error:
            c.execute(
                organizations.insert().values(name="Private firm", notes="Private note")
            )
        assert "Private" not in str(error.value)


@pytest.mark.parametrize(
    "field,value",
    [
        ("expected_close_date", "1704067200"),
        ("follow_up_date", "1704067200"),
        ("occurred_at", 1704067200),
        ("occurred_at", "1704067200"),
    ],
)
def test_SPEC_100_reject_unix_time(api, field, value):
    deal = create(api)
    if field == "expected_close_date":
        response = api.post("/api/deals", json={**deal, field: value})
    else:
        response = api.post(
            "/api/activities",
            json={
                "contact_id": deal["main_contact_id"],
                "type": "note",
                "description": "Call",
                field: value,
            },
        )
    assert response.status_code == 422
    assert field in response.json()["error"]["fields"]
