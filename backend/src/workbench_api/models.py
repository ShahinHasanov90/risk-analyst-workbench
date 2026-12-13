from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class DeclarationStatus(str, Enum):
    PENDING_REVIEW = "pending_review"
    UNDER_INSPECTION = "under_inspection"
    RELEASED = "released"
    DOCS_REQUESTED = "docs_requested"
    ESCALATED = "escalated"


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class LineItem(BaseModel):
    hs_code: str
    description: str
    quantity: float
    unit: str
    declared_value: float


class Declaration(BaseModel):
    id: str
    reference: str
    importer_name: str
    importer_tin: str
    origin_country: str
    destination_office: str
    status: DeclarationStatus
    risk_score: int = Field(ge=0, le=100)
    risk_level: RiskLevel
    risk_flags: list[str] = Field(default_factory=list)
    declared_total: float
    currency: str = "USD"
    arrival_date: datetime
    submitted_at: datetime
    line_items: list[LineItem] = Field(default_factory=list)
    related_case_ids: list[str] = Field(default_factory=list)


class CaseEvent(BaseModel):
    id: str
    declaration_id: str
    action: str
    note: Optional[str] = None
    actor: str
    created_at: datetime


class DeclarationListResponse(BaseModel):
    items: list[Declaration]
    total: int
    page: int
    page_size: int


class DeclarationDetail(BaseModel):
    declaration: Declaration
    events: list[CaseEvent]
    related: list[Declaration]


class ActionRequest(BaseModel):
    action: str
    note: Optional[str] = None
    actor: str = "analyst@workbench.local"
