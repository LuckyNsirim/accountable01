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


def check_allowed(result):
    if not result["allowed"]:
        raise Problem(
            "Reassign or delete the linked records first.",
            status=409,
            code="linked",
            impact=result,
        )


def check(result, confirmed_counts):
    check_allowed(result)
    counts = ",".join(
        str(result[key]) for key in ("activities", "stage_events", "unfinished_tasks")
    )
    if counts != confirmed_counts:
        raise Problem(
            "Review and confirm the current counts before deleting."
            if confirmed_counts is None
            else "Deletion details changed. Review the updated counts before deleting.",
            status=409,
            code="impact_changed",
            impact=result,
        )
