from fastapi import APIRouter

from backend.http import DB

from .queries import board

router = APIRouter()


@router.get("/api/pipeline")
def pipeline(c: DB):
    return board(c)
