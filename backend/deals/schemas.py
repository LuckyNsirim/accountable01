from typing import Literal

from pydantic import Field, StrictInt

from backend.http import Day, Input

Stage = Literal["new", "qualified", "proposal", "negotiation", "won", "lost"]


class Edit(Input):
    name: str = None
    organization_id: StrictInt = None
    main_contact_id: StrictInt = None
    value_cents: StrictInt = Field(default=None, ge=0, le=9007199254740991)
    expected_close_date: Day = None
    actual_close_date: Day = None
    stage: Stage = None
    expected_stage: Stage = None
    position: StrictInt = Field(default=None, ge=0)
    probability: StrictInt = Field(default=None, ge=0, le=100)


class Create(Input):
    name: str
    organization_id: StrictInt
    main_contact_id: StrictInt
    value_cents: StrictInt = Field(ge=0, le=9007199254740991)
    expected_close_date: Day
    stage: Literal["new"] = "new"
    probability: StrictInt = Field(default=5, ge=5, le=5)
