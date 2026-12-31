from sqlalchemy import select

from backend.database import impact as deletion
from backend.database.schema import activities, deals
from backend.database.schema import contacts as t
from backend.database.schema import organizations as org
from backend.http import Problem, found

query = select(t, org.c.name.label("organization_name")).join(org)


def collection(c, organization_id=None):
    return (
        c.execute(
            query
            if organization_id is None
            else query.where(t.c.organization_id == organization_id)
        )
        .mappings()
        .all()
    )


def detail(c, id):
    return found(c.execute(query.where(t.c.id == id)).mappings().first())


def membership(c, id, company):
    if c.scalar(select(t.c.organization_id).where(t.c.id == id)) != company:
        raise Problem("Choose a contact from this organization.", "main_contact_id")


def save(c, id, data):
    old = detail(c, id) if id else {}
    if "organization_id" in data:
        company = data["organization_id"]
        if company is None:
            company = next(
                (
                    r.id
                    for r in c.execute(select(org))
                    if r.name.strip().casefold() == "independant"
                ),
                None,
            )
            if not company:
                company = c.execute(
                    org.insert().values(name="independant")
                ).inserted_primary_key[0]
            data["organization_id"] = company
        elif not c.scalar(select(org.c.id).where(org.c.id == company)):
            raise Problem("Choose an existing organization.", "organization_id")
        if id and company != old["organization_id"]:
            deletion.check_allowed(impact(c, id))
    if id is None:
        id = c.execute(t.insert().values(**data)).inserted_primary_key[0]
    elif data:
        c.execute(t.update().where(t.c.id == id).values(**data))
    return detail(c, id)


def impact(c, id):
    detail(c, id)
    n = deletion.count(c, deals, deals.c.main_contact_id == id)
    return deletion.impact(
        c,
        [{"resource": "deals", "count": n, "route": f"/deals?main_contact_id={id}"}]
        if n
        else [],
        activities.c.contact_id == id,
    )


def remove(c, id, confirmed_counts=None):
    deletion.check(impact(c, id), confirmed_counts)
    c.execute(t.delete().where(t.c.id == id))
