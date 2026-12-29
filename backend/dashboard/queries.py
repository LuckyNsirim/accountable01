from backend.activities.history import feeds
from backend.config import today
from backend.deals.forecast import summarize
from backend.deals.service import collection


def months(rows, day):
    result = []
    for offset in range(-5, 1):
        year, index = divmod(day.year * 12 + day.month - 1 + offset, 12)
        month = f"{year:04}-{index + 1:02}"
        wins = [
            r
            for r in rows
            if r["stage"] == "won"
            and r["actual_close_date"].isoformat().startswith(month)
        ]
        result.append(
            {
                "month": month,
                "won_count": len(wins),
                "won_cents": sum(r["value_cents"] for r in wins),
            }
        )
    return result


def report(c):
    day = today()
    rows = collection(c, day=day)
    summary, columns = summarize(rows)
    tasks, recent = feeds(c)
    return {
        "today": day,
        "summary": summary,
        "months": months(rows, day),
        "stages": [
            {k: r[k] for k in ("stage", "count", "value_cents")} for r in columns[:4]
        ],
        "follow_ups": tasks,
        "recent": recent,
    }
