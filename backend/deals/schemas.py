from typing import Annotated, Literal

from pydantic import MISSING, Field, StrictInt

from backend.http import Day, Input

Stage = Literal["new", "qualified", "proposal", "negotiation", "won", "lost"]
Cents = Annotated[StrictInt, Field(ge=0, le=9007199254740991)]


class Edit(Input):
    name: str | MISSING = MISSING
    organization_id: StrictInt | MISSING = MISSING
    main_contact_id: StrictInt | MISSING = MISSING
    value_cents: Cents | MISSING = MISSING
    expected_close_date: Day | MISSING = MISSING
    actual_close_date: Day | MISSING = MISSING
    stage: Stage | MISSING = MISSING
    expected_stage: Stage | MISSING = MISSING
    position: Annotated[StrictInt, Field(ge=0)] | MISSING = MISSING
    probability: Annotated[StrictInt, Field(ge=0, le=100)] | MISSING = MISSING


class Create(Input):
    name: str
    organization_id: StrictInt
    main_contact_id: StrictInt
    value_cents: Cents
    expected_close_date: Day
    stage: Literal["new"] = "new"
    probability: StrictInt = Field(default=5, ge=5, le=5)
