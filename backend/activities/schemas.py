from typing import Literal

from pydantic import MISSING, AwareDatetime, StrictBool, StrictInt, field_validator

from backend.http import Day, Input

ActivityType = Literal["note", "call", "email"]


class ActivityFields(Input):
    occurred_at: AwareDatetime | MISSING = MISSING
    follow_up_date: Day | None = None
    done: StrictBool = False

    @field_validator("occurred_at", mode="before")
    @classmethod
    def timestamp(cls, v: object) -> str:
        if not isinstance(v, str) or v[10:11].upper() != "T":
            raise ValueError("Use an ISO 8601 timestamp with a UTC offset")
        return v


class Edit(ActivityFields):
    type: ActivityType | MISSING = MISSING
    description: str | MISSING = MISSING
    expected_follow_up_date: Day | None = None


class Create(ActivityFields):
    type: ActivityType
    description: str
    contact_id: StrictInt | None = None
    deal_id: StrictInt | None = None
