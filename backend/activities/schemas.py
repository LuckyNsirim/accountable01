from datetime import date
from typing import Literal

from pydantic import AwareDatetime, StrictBool, StrictInt, field_validator

from backend.http import Input


class Edit(Input):
    type: Literal["note", "call", "email"] = None
    description: str = None
    occurred_at: AwareDatetime = None
    follow_up_date: date | None = None
    done: StrictBool = False

    @field_validator("follow_up_date", mode="before")
    @classmethod
    def calendar(cls, v):
        if v is not None and (not isinstance(v, str) or len(v) != 10):
            raise ValueError("Use YYYY-MM-DD")
        return v


class Create(Edit):
    type: Literal["note", "call", "email"]
    description: str
    contact_id: StrictInt | None = None
    deal_id: StrictInt | None = None
