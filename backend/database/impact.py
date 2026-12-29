from sqlalchemy import func, select

from backend.http import Problem

from .schema import activities, events


def count(c, table, where):
    return c.scalar(select(func.count()).select_from(table).where(where))


def impact(c, blockers=None, owned=False, history=False):
    blockers = blockers or []
    return {
        "allowed": not blockers,
        "blockers": blockers,
        "activities": count(c, activities, owned),
        "stage_events": count(c, events, history),
        "unfinished_tasks": count(
            c,
            activities,
            owned & (activities.c.follow_up_date.is_not(None) & ~activities.c.done),
        )
        if owned is not False
        else 0,
    }


def check(result):
    if not result["allowed"]:
        raise Problem(
            "Reassign or delete the linked records first.",
            status=409,
            code="linked",
            impact=result,
        )
