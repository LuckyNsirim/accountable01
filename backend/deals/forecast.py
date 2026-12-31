from typing import TypedDict

from backend.database.schema import OPEN, STAGES

from .lifecycle import DEFAULTS


class Card(TypedDict):
    stage: str
    value_cents: int
    expected_cents: int


class Column(TypedDict):
    stage: str
    default_probability: int
    count: int
    value_cents: int
    expected_cents: int
    cards: list[Card]


def expected(value: int, probability: int) -> int:
    return (value * probability + 50) // 100


def summarize(rows: list[Card]) -> tuple[dict[str, int], list[Column]]:
    columns: list[Column] = []
    for stage in STAGES:
        cards = [d for d in rows if d["stage"] == stage]
        columns.append(
            {
                "stage": stage,
                "default_probability": DEFAULTS[stage],
                "count": len(cards),
                "value_cents": sum(d["value_cents"] for d in cards),
                "expected_cents": sum(d["expected_cents"] for d in cards),
                "cards": cards,
            }
        )
    active = columns[: len(OPEN)]
    summary = {
        "open_count": sum(d["count"] for d in active),
        "open_value_cents": sum(d["value_cents"] for d in active),
        "expected_cents": sum(d["expected_cents"] for d in active),
    }
    return summary, columns
