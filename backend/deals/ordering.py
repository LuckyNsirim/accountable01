from sqlalchemy import select

from backend.database.schema import deals as t
from backend.http import Problem


def insert(ids, key, index):
    remaining = [i for i in ids if i != key]
    if index is None:
        index = len(remaining)
    if not 0 <= index <= len(remaining):
        raise Problem("Position is outside the lane.", "position")
    remaining.insert(index, key)
    return remaining


def lane(c, stage):
    return list(
        c.scalars(select(t.c.id).where(t.c.stage == stage).order_by(t.c.position))
    )


def rewrite(c, orders, moving=None, changes=None):
    ids = [i for order in orders.values() for i in order]
    if not ids:
        return
    c.execute(
        t.update().where(t.c.id.in_(ids)).values(position=t.c.position + len(ids) + 1)
    )
    for stage, order in orders.items():
        for index, key in enumerate(order):
            c.execute(
                t.update()
                .where(t.c.id == key)
                .values(
                    **dict(
                        changes if key == moving else {}, stage=stage, position=index
                    )
                )
            )
