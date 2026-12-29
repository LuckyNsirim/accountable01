from sqlalchemy import select

from backend.database.schema import contacts, deals, events
from backend.http import found

from .service import collection


def entries(c, owner=None, id=None):
    if owner:
        table = contacts if owner == "contact" else deals
        found(c.execute(select(table).where(table.c.id == id)).mappings().first())
    items = []
    for row in collection(c):
        kind = "contact" if row.contact_id else "deal"
        key = row.contact_id or row.deal_id
        if not owner or (kind == owner and key == id):
            items.append(dict(row, kind="activity", parent_type=kind, parent_id=key))
    if owner != "contact":
        q = select(events, deals.c.name.label("parent_name")).join(deals)
        if id:
            q = q.where(events.c.deal_id == id)
        for row in c.execute(q).mappings():
            items.append(
                dict(
                    row,
                    kind="stage_event",
                    parent_type="deal",
                    parent_id=row.deal_id,
                    description=f"Moved from {row.from_stage.title()} to {row.to_stage.title()}",
                )
            )
    return sorted(
        items,
        key=lambda r: (r["occurred_at"], r["kind"] == "stage_event", r["id"]),
        reverse=True,
    )


def feeds(c):
    all_items = entries(c)
    tasks = sorted(
        (r for r in all_items if r.get("follow_up_date") and not r["done"]),
        key=lambda r: (r["follow_up_date"], r["id"]),
    )
    return tasks, all_items[:10]
