from backend.config import today
from backend.deals.forecast import summarize
from backend.deals.service import collection


def board(c):
    day = today()
    summary, columns = summarize(collection(c, day=day))
    return {"today": day, "summary": summary, "columns": columns}
