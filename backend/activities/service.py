from datetime import UTC

from sqlalchemy import func, select

from backend.config import now
from backend.database import impact as deletion
from backend.database.schema import activities as t
from backend.database.schema import contacts, deals
from backend.http import Problem, found

query = (
    select(t, func.coalesce(contacts.c.name, deals.c.name).label("parent_name"))
    .select_from(t)
    .outerjoin(contacts, t.c.contact_id == contacts.c.id)
    .outerjoin(deals, t.c.deal_id == deals.c.id)
)


def collection(c):
    return c.execute(query).mappings().all()


def detail(c, id):
    return found(c.execute(query.where(t.c.id == id)).mappings().first())


def save(c, id, data):
    if id is None:
        contact, deal = data["contact_id"], data["deal_id"]
        if (contact is None) == (deal is None):
            raise Problem("Choose exactly one parent.", "contact_id")
        parent = contacts if contact is not None else deals
        if not c.scalar(
            select(parent.c.id).where(
                parent.c.id == (contact if contact is not None else deal)
            )
        ):
            raise Problem(
                "Parent is unavailable.",
                "contact_id" if contact is not None else "deal_id",
            )
        if "occurred_at" not in data:
            data["occurred_at"] = now()
        old = {}
    else:
        old = detail(c, id)
        expected = data.pop("expected_follow_up_date", old["follow_up_date"])
        if expected != old["follow_up_date"]:
            raise Problem(
                "The follow-up date changed. Review the updated task before saving.",
                status=409,
                code="stale_follow_up",
            )
    if "occurred_at" in data:
        data["occurred_at"] = data["occurred_at"].astimezone(UTC).isoformat()
    due = data.get("follow_up_date", old.get("follow_up_date"))
    if id and due != old["follow_up_date"]:
        data["done"] = False
    if data.get("done") and not due:
        raise Problem("Choose a date before completing a follow-up.", "follow_up_date")
    if id is None and data.get("done"):
        raise Problem("Save the follow-up before marking it done.", "done")
    if id is None:
        id = c.execute(t.insert().values(**data)).inserted_primary_key[0]
    elif data:
        c.execute(t.update().where(t.c.id == id).values(**data))
    return detail(c, id)


def impact(c, id):
    detail(c, id)
    return deletion.impact(c, owned=t.c.id == id)


def remove(c, id, confirmed_counts=None):
    deletion.check(impact(c, id), confirmed_counts)
    c.execute(t.delete().where(t.c.id == id))
