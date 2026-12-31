from sqlalchemy import func, select

from backend.database import impact as deletion
from backend.database.schema import contacts, deals
from backend.database.schema import organizations as org
from backend.http import found


def linked(table):
    return (
        select(func.count())
        .select_from(table)
        .where(table.c.organization_id == org.c.id)
        .scalar_subquery()
    )


query = select(
    org, linked(contacts).label("contact_count"), linked(deals).label("deal_count")
)


def collection(c):
    return c.execute(query).mappings().all()


def detail(c, id):
    return found(c.execute(query.where(org.c.id == id)).mappings().first())


def save(c, id, data):
    if id is None:
        id = c.execute(org.insert().values(**data)).inserted_primary_key[0]
    elif data:
        c.execute(org.update().where(org.c.id == id).values(**data))
    return detail(c, id)


def impact(c, id):
    row = detail(c, id)
    return deletion.impact(
        c,
        [
            {
                "count": row[key + "_count"],
                "route": f"/{key}s?organization_id={id}",
                "resource": key + "s",
            }
            for key in ("contact", "deal")
            if row[key + "_count"]
        ],
    )


def remove(c, id):
    deletion.check_allowed(impact(c, id))
    c.execute(org.delete().where(org.c.id == id))
