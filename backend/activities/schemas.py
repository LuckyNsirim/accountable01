from typing import Literal

from pydantic import AwareDatetime, StrictBool, StrictInt, field_validator

from backend.http import Day, Input


class Edit(Input):
    type: Literal["note", "call", "email"] = None
    description: str = None
    occurred_at: AwareDatetime = None
    follow_up_date: Day | None = None
    done: StrictBool = False

    @field_validator("occurred_at", mode="before")
    @classmethod
    def timestamp(cls, v):
        if not isinstance(v, str) or v[10:11].upper() != "T":
            raise ValueError("Use an ISO 8601 timestamp with a UTC offset")
        return v


class Create(Edit):
    type: Literal["note", "call", "email"]
    description: str
    contact_id: StrictInt | None = None
    deal_id: StrictInt | None = None
