import os
from contextlib import asynccontextmanager

from fastapi import FastAPI

from backend.activities.routes import router as activities
from backend.activities.timelines import router as timelines
from backend.config import path, today
from backend.contacts.routes import router as contacts
from backend.dashboard.routes import router as dashboard
from backend.database.connection import initialize
from backend.database.seed import seed
from backend.deals.lifecycle import DEFAULTS
from backend.deals.routes import router as deals
from backend.http import handlers
from backend.organizations.routes import router as organizations
from backend.pipeline.routes import router as pipeline


@asynccontextmanager
async def lifespan(app):
    print("Database", path(), flush=True)
    app.state.db = initialize(path(), seed)
    try:
        yield
    finally:
        app.state.db.dispose()


app = FastAPI(lifespan=lifespan)
handlers(app)
for router in (
    organizations,
    contacts,
    deals,
    pipeline,
    activities,
    timelines,
    dashboard,
):
    app.include_router(router)


@app.get("/api/health")
def health():
    return {"today": today(), "probabilities": DEFAULTS, "pid": os.getenv("CRM_RUN")}
