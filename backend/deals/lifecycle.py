from backend.database.schema import OPEN, STAGES
from backend.http import Problem

DEFAULTS = dict(zip(STAGES, [5, 15, 50, 70, 100, 0]))


def targets(stage, last=None):
    if stage in OPEN:
        return [STAGES[OPEN.index(stage) + 1], "lost"]
    return ["negotiation" if stage == "won" else last]


def transition(row, data, day):
    source = row["stage"]
    dest = data.get("stage", source)
    if source not in OPEN and data.get(
        "expected_close_date", row.get("expected_close_date")
    ) != row.get("expected_close_date"):
        raise Problem(
            "Reopen before changing the expected date.", "expected_close_date"
        )
    if dest != source:
        choices = targets(source, row["last_open_stage"])
        if dest not in choices:
            message = "Choose " + " or ".join(x.title() for x in choices) + "."
            raise Problem(
                "Move this deal to Negotiation before marking it Won."
                if dest == "won"
                else message,
                status=409,
                code="invalid_transition",
                fields={"stage": message},
            )
        return dict(
            data,
            probability=DEFAULTS[dest],
            last_open_stage=source if dest not in OPEN else None,
            actual_close_date=day if dest not in OPEN else None,
        )
    if source not in OPEN and "probability" in data:
        raise Problem("Closed probabilities are fixed.", "probability")
    if source in OPEN and "actual_close_date" in data:
        raise Problem("Only closed deals have an actual date.", "actual_close_date")
    return data
