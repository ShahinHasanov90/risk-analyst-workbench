export type DeclarationStatus =
  | "pending_review"
  | "under_inspection"
  | "released"
  | "docs_requested"
  | "escalated";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export type CaseAction =
  | "mark_for_inspection"
  | "release"
  | "request_documents"
  | "escalate";

export interface LineItem {
  hs_code: string;
  description: string;
  quantity: number;
  unit: string;
  declared_value: number;
}

export interface Declaration {
  id: string;
  reference: string;
  importer_name: string;
  importer_tin: string;
  origin_country: string;
  destination_office: string;
  status: DeclarationStatus;
  risk_score: number;
  risk_level: RiskLevel;
  risk_flags: string[];
  declared_total: number;
  currency: string;
  arrival_date: string;
  submitted_at: string;
  line_items: LineItem[];
  related_case_ids: string[];
}

export interface CaseEvent {
  id: string;
  declaration_id: string;
  action: string;
  note: string | null;
  actor: string;
  created_at: string;
}

export interface DeclarationListResponse {
  items: Declaration[];
  total: number;
  page: number;
  page_size: number;
}

export interface DeclarationDetail {
  declaration: Declaration;
  events: CaseEvent[];
  related: Declaration[];
}

export interface DeclarationFilters {
  status?: DeclarationStatus;
  risk_score_gte?: number;
  importer?: string;
  page?: number;
  page_size?: number;
}

export interface ActionPayload {
  action: CaseAction;
  note?: string;
  actor?: string;
}
