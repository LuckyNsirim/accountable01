from pydantic import HttpUrl, TypeAdapter, field_validator

from backend.http import Input


class Edit(Input):
    name: str = None
    website: str | None = None
    industry: str | None = None
    notes: str | None = None

    @field_validator("website")
    @classmethod
    def valid(cls, v):
        if v:
            TypeAdapter(HttpUrl).validate_python(v)
        return v


class Create(Edit):
    name: str
