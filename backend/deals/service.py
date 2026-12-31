from sqlalchemy import select

from backend.config import now, today
from backend.contacts.service import membership
from backend.database import impact as deletion
from backend.database.schema import activities, contacts, events, organizations
from backend.database.schema import deals as t
from backend.http import Problem, found

from .forecast import expected
from .lifecycle import targets, transition
from .ordering import insert, lane, rewrite

query = (
    select(
        t,
        organizations.c.name.label("organization_name"),
        contacts.c.name.label("main_contact_name"),
    )
    .join(organizations, t.c.organization_id == organizations.c.id)
    .join(contacts, t.c.main_contact_id == contacts.c.id)
)


def enrich(d, day):
    return dict(
        d,
        expected_cents=expected(d["value_cents"], d["probability"]),
        display_date=d["actual_close_date"] or d["expected_close_date"],
        late=d["actual_close_date"] is None and d["expected_close_date"] < day,
        allowed_targets=targets(d["stage"], d["last_open_stage"]),
    )


def collection(c, organization_id=None, main_contact_id=None, day=None):
    day = day or today()
    q = query.order_by(t.c.position)
    if organization_id is not None:
        q = q.where(t.c.organization_id == organization_id)
    if main_contact_id is not None:
        q = q.where(t.c.main_contact_id == main_contact_id)
    return [enrich(row, day) for row in c.execute(q).mappings()]


def detail(c, id, day=None):
    return enrich(
        found(c.execute(query.where(t.c.id == id)).mappings().first()), day or today()
    )


def save(c, id, data):
    day = today()
    old = detail(c, id, day) if id is not None else {}
    if id is not None and data.pop("expected_stage", old["stage"]) != old["stage"]:
        raise Problem(
            "This deal changed stage. Review the updated board before moving it.",
            status=409,
            code="stale_stage",
        )
    merged = old | data
    membership(c, merged["main_contact_id"], merged["organization_id"])
    if id is None:
        id = c.execute(
            t.insert().values(**data, position=len(lane(c, "new")))
        ).inserted_primary_key[0]
    else:
        changes = transition(old, data, day)
        source, dest = old["stage"], merged["stage"]
        if source != dest or "position" in data:
            orders = {source: [x for x in lane(c, source) if x != id]}
            orders[dest] = insert(lane(c, dest), id, data.get("position"))
            rewrite(c, orders, id, changes)
        elif changes:
            c.execute(t.update().where(t.c.id == id).values(**changes))
        if source != dest:
            c.execute(
                events.insert().values(
                    deal_id=id,
                    from_stage=source,
                    to_stage=dest,
                    occurred_at=now().isoformat(),
                )
            )
    return detail(c, id, day)


def impact(c, id):
    detail(c, id)
    return deletion.impact(
        c, owned=activities.c.deal_id == id, history=events.c.deal_id == id
    )


def remove(c, id, confirmed_counts=None):
    deletion.check(impact(c, id), confirmed_counts)
    stage = detail(c, id)["stage"]
    c.execute(t.delete().where(t.c.id == id))
    rewrite(c, {stage: lane(c, stage)})
