import os
import sqlite3
import tempfile
import threading
from contextlib import contextmanager
from functools import cache

from sqlalchemy import URL, column, create_engine, event, select, table

from .schema import metadata

lock = threading.Lock()


def connect(path):
    engine = create_engine(
        URL.create("sqlite", database=str(path)),
        hide_parameters=True,
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(engine, "connect")
    def configure(db, _):
        db.setconfig(sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY, True)
        db.autocommit = False

    return engine


@contextmanager
def transaction(engine):
    with lock, engine.begin() as c:
        yield c


def signature(c):
    # Compare the complete schema, including the named version check, indexes
    # and foreign keys, before permitting any writes to a pre-existing file.
    catalog = table("sqlite_master", column("name"), column("sql"))
    return c.execute(
        select(catalog)
        .where(~catalog.c.name.startswith("sqlite_", autoescape=True))
        .order_by(catalog.c.name)
    ).all()


@cache
def supported():
    reference = connect(":memory:")
    try:
        with reference.begin() as c:
            metadata.create_all(c)
            return signature(c)
    finally:
        reference.dispose()


def initialize(path, seed):
    tmp = None
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        if not path.exists():
            fd, tmp = tempfile.mkstemp(dir=path.parent)
            os.close(fd)
            db = connect(tmp)
            try:
                with transaction(db) as c:
                    metadata.create_all(c)
                    seed(c)
            finally:
                db.dispose()
            os.link(tmp, path)
        engine = connect(path)
        with engine.connect() as c:
            if signature(c) != supported():
                raise ValueError("Unsupported schema")
            if not os.access(path, os.W_OK):
                raise PermissionError(path)
        return engine
    except Exception as exc:
        if "engine" in locals():
            engine.dispose()
        raise RuntimeError(
            f"Cannot open {path}. Check permissions or restore a compatible backup."
        ) from exc
    finally:
        if tmp:
            os.unlink(tmp)
