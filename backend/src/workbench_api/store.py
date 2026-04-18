from __future__ import annotations

from threading import RLock
from typing import Optional

from .exceptions import DeclarationNotFound
from .models import CaseEvent, Declaration, DeclarationStatus
from .seed import build_seed


class Store:
    def __init__(self, declarations: Optional[list[Declaration]] = None) -> None:
        self._lock = RLock()
        self._declarations: dict[str, Declaration] = {}
        self._events: list[CaseEvent] = []
        for d in declarations or build_seed():
            self._declarations[d.id] = d

    def list(
        self,
        status: Optional[DeclarationStatus] = None,
        risk_score_gte: Optional[int] = None,
        importer: Optional[str] = None,
        page: int = 1,
        page_size: int = 25,
    ) -> tuple[list[Declaration], int]:
        with self._lock:
            items = list(self._declarations.values())

        if status is not None:
            items = [d for d in items if d.status == status]
        if risk_score_gte is not None:
            items = [d for d in items if d.risk_score >= risk_score_gte]
        if importer:
            needle = importer.lower()
            items = [d for d in items if needle in d.importer_name.lower()]

        items.sort(key=lambda d: (-d.risk_score, d.submitted_at))
        total = len(items)
        start = max(0, (page - 1) * page_size)
        return items[start : start + page_size], total

    def get(self, declaration_id: str) -> Declaration:
        with self._lock:
            d = self._declarations.get(declaration_id)
        if d is None:
            raise DeclarationNotFound(declaration_id)
        return d

    def update(self, declaration: Declaration) -> Declaration:
        with self._lock:
            self._declarations[declaration.id] = declaration
        return declaration

    def add_event(self, event: CaseEvent) -> CaseEvent:
        with self._lock:
            self._events.append(event)
        return event

    def events_for(self, declaration_id: str) -> list[CaseEvent]:
        with self._lock:
            return [e for e in self._events if e.declaration_id == declaration_id]

    def related(self, declaration: Declaration) -> list[Declaration]:
        with self._lock:
            return [
                self._declarations[i]
                for i in declaration.related_case_ids
                if i in self._declarations
            ]


_singleton: Optional[Store] = None


def get_store() -> Store:
    global _singleton
    if _singleton is None:
        _singleton = Store()
    return _singleton


def reset_store(store: Optional[Store] = None) -> Store:
    global _singleton
    _singleton = store or Store()
    return _singleton
