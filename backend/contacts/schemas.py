from typing import Literal

from pydantic import EmailStr, StrictInt

from backend.http import Input


class Edit(Input):
    name: str = None
    status: Literal["lead", "qualified", "customer"] = "lead"
    organization_id: StrictInt | None = None
    job_title: str | None = None
    email: EmailStr | None = None
    phone: str | None = None


class Create(Edit):
    name: str
