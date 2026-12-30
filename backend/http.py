import re
from datetime import date
from typing import Annotated

from fastapi import Depends, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, BeforeValidator, ConfigDict, field_validator
from sqlalchemy import Connection

from backend.config import path
from backend.database.connection import transaction


def calendar_day(value):
    if not isinstance(value, str) or not re.fullmatch(
        r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value
    ):
        raise ValueError("Use YYYY-MM-DD")
    return value


Day = Annotated[date, BeforeValidator(calendar_day)]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")

    @field_validator("*", mode="before")
    @classmethod
    def clean(cls, v):
        return (v.strip() or None) if isinstance(v, str) else v


class Problem(Exception):
    def __init__(self, message, field=None, status=422, code="invalid_fields", **extra):
        self.status = status
        self.body = {
            "code": code,
            "message": message,
            "fields": {field: message} if field else {},
        } | extra


def found(row):
    if row is None:
        raise Problem("This record is unavailable.", status=404, code="missing")
    return dict(row)


def database(request: Request):
    with transaction(request.app.state.db) as c:
        yield c


DB = Annotated[Connection, Depends(database, scope="function")]


def handlers(app):
    @app.exception_handler(Problem)
    async def problem(_, exc):
        return JSONResponse({"error": exc.body}, exc.status)

    @app.exception_handler(RequestValidationError)
    async def validation(_, exc):
        return JSONResponse(
            {
                "error": {
                    "code": "invalid_fields",
                    "message": "Check the highlighted fields.",
                    "fields": {str(e["loc"][-1]): e["msg"] for e in exc.errors()},
                }
            },
            422,
        )

    @app.exception_handler(Exception)
    async def unexpected(_, exc):
        return JSONResponse(
            {
                "error": {
                    "code": "unavailable",
                    "message": f"Unable to save or read records. Check access to {path()}.",
                }
            },
            500,
        )
