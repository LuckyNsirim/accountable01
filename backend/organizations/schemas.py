from pydantic import MISSING, HttpUrl, TypeAdapter, field_validator

from backend.http import Input


class OrganizationFields(Input):
    website: str | None = None
    industry: str | None = None
    notes: str | None = None

    @field_validator("website")
    @classmethod
    def valid(cls, v: str | None) -> str | None:
        if v:
            TypeAdapter(HttpUrl).validate_python(v)
        return v


class Edit(OrganizationFields):
    name: str | MISSING = MISSING


class Create(OrganizationFields):
    name: str
