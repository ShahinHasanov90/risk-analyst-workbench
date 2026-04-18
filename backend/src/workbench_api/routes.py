from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query

from .actions import apply_action, parse_action
from .models import (
    ActionRequest,
    CaseEvent,
    DeclarationDetail,
    DeclarationListResponse,
    DeclarationStatus,
)
from .store import Store, get_store

router = APIRouter(prefix="/declarations", tags=["declarations"])


@router.get("", response_model=DeclarationListResponse)
def list_declarations(
    status: Optional[DeclarationStatus] = None,
    risk_score_gte: Optional[int] = Query(default=None, ge=0, le=100),
    importer: Optional[str] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    store: Store = Depends(get_store),
) -> DeclarationListResponse:
    items, total = store.list(
        status=status,
        risk_score_gte=risk_score_gte,
        importer=importer,
        page=page,
        page_size=page_size,
    )
    return DeclarationListResponse(
        items=items, total=total, page=page, page_size=page_size
    )


@router.get("/{declaration_id}", response_model=DeclarationDetail)
def get_declaration(
    declaration_id: str,
    store: Store = Depends(get_store),
) -> DeclarationDetail:
    declaration = store.get(declaration_id)
    return DeclarationDetail(
        declaration=declaration,
        events=store.events_for(declaration_id),
        related=store.related(declaration),
    )


@router.post("/{declaration_id}/actions", response_model=CaseEvent, status_code=201)
def post_action(
    declaration_id: str,
    payload: ActionRequest,
    store: Store = Depends(get_store),
) -> CaseEvent:
    declaration = store.get(declaration_id)
    action = parse_action(payload.action)
    updated, event = apply_action(
        declaration=declaration,
        action=action,
        actor=payload.actor,
        note=payload.note,
    )
    store.update(updated)
    store.add_event(event)
    return event
