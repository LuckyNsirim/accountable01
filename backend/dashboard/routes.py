from fastapi import APIRouter

from backend.http import DB

from .queries import report

router = APIRouter()


@router.get("/api/dashboard")
def dashboard(c: DB):
    return report(c)
