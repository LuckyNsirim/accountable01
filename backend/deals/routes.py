from fastapi import APIRouter

from backend.http import DB

from . import service
from .schemas import Create, Edit

router = APIRouter(prefix="/api/deals")


@router.get("")
def collection(
    c: DB, organization_id: int | None = None, main_contact_id: int | None = None
):
    return {
        "items": service.collection(
            c, organization_id=organization_id, main_contact_id=main_contact_id
        )
    }


@router.post("", status_code=201)
def create(data: Create, c: DB):
    return service.save(c, None, data.model_dump())


@router.get("/{id}")
def detail(id: int, c: DB):
    return service.detail(c, id)


@router.patch("/{id}")
def edit(id: int, data: Edit, c: DB):
    return service.save(c, id, data.model_dump(exclude_unset=True))


@router.get("/{id}/deletion-impact")
def impact(id: int, c: DB):
    return service.impact(c, id)


@router.delete("/{id}", status_code=204)
def remove(id: int, c: DB, confirmed_counts: str | None = None):
    service.remove(c, id, confirmed_counts)
