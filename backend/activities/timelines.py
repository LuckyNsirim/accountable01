from fastapi import APIRouter

from backend.http import DB

from .history import entries

router = APIRouter()


@router.get("/api/contacts/{id}/timeline")
def contact(id: int, c: DB):
    return {"items": entries(c, "contact", id)}


@router.get("/api/deals/{id}/timeline")
def deal(id: int, c: DB):
    return {"items": entries(c, "deal", id)}
