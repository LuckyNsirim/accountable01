from typing import Literal

from pydantic import MISSING, EmailStr, StrictInt

from backend.http import Input


class ContactFields(Input):
    status: Literal["lead", "qualified", "customer"] = "lead"
    organization_id: StrictInt | None = None
    job_title: str | None = None
    email: EmailStr | None = None
    phone: str | None = None


class Edit(ContactFields):
    name: str | MISSING = MISSING


class Create(ContactFields):
    name: str
