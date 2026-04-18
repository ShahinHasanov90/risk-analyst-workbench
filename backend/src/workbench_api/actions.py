from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Optional
from uuid import uuid4

from .exceptions import IllegalTransition, InvalidAction
from .models import CaseEvent, Declaration, DeclarationStatus


class CaseAction(str, Enum):
    MARK_FOR_INSPECTION = "mark_for_inspection"
    RELEASE = "release"
    REQUEST_DOCUMENTS = "request_documents"
    ESCALATE = "escalate"


TRANSITIONS: dict[CaseAction, DeclarationStatus] = {
    CaseAction.MARK_FOR_INSPECTION: DeclarationStatus.UNDER_INSPECTION,
    CaseAction.RELEASE: DeclarationStatus.RELEASED,
    CaseAction.REQUEST_DOCUMENTS: DeclarationStatus.DOCS_REQUESTED,
    CaseAction.ESCALATE: DeclarationStatus.ESCALATED,
}


TERMINAL_STATES = {DeclarationStatus.RELEASED}


def parse_action(value: str) -> CaseAction:
    try:
        return CaseAction(value)
    except ValueError as exc:
        raise InvalidAction(value) from exc


def apply_action(
    declaration: Declaration,
    action: CaseAction,
    actor: str,
    note: Optional[str] = None,
) -> tuple[Declaration, CaseEvent]:
    if declaration.status in TERMINAL_STATES:
        raise IllegalTransition(declaration.status.value, action.value)

    next_status = TRANSITIONS[action]
    updated = declaration.model_copy(update={"status": next_status})

    event = CaseEvent(
        id=str(uuid4()),
        declaration_id=declaration.id,
        action=action.value,
        note=note,
        actor=actor,
        created_at=datetime.now(timezone.utc),
    )
    return updated, event
