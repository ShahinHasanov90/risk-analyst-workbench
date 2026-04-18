import { useState } from "react";

import { DeclarationTable } from "../components/DeclarationTable";
import { FilterBar } from "../components/FilterBar";
import { useDeclarations } from "../api/declarations";
import type { DeclarationFilters } from "../types";
import { DeclarationDetailsPanel } from "./DeclarationDetailsPanel";

const DEFAULT_FILTERS: DeclarationFilters = {
  status: "pending_review",
  risk_score_gte: 70,
  page: 1,
  page_size: 25,
};

export function DeclarationsPage() {
  const [filters, setFilters] = useState<DeclarationFilters>(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useDeclarations(filters);
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const pageSize = filters.page_size ?? 25;
  const page = filters.page ?? 1;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4 p-4 lg:p-6">
      <header className="flex items-baseline justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Risk Analyst Workbench</h1>
          <p className="text-sm text-slate-500">
            Triage today's high-risk customs declarations.
          </p>
        </div>
        <div className="text-xs text-slate-500">
          {isFetching ? "Refreshing..." : `Page ${page} of ${pageCount}`}
        </div>
      </header>

      <FilterBar value={filters} onChange={setFilters} total={total} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex flex-col gap-3">
          <DeclarationTable
            rows={rows}
            selectedId={selectedId}
            onSelect={setSelectedId}
            loading={isLoading}
          />

          <div className="flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              className="rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setFilters({ ...filters, page: page - 1 })}
            >
              Previous
            </button>
            <span>
              Showing {(page - 1) * pageSize + Math.min(1, rows.length)}-
              {(page - 1) * pageSize + rows.length} of {total}
            </span>
            <button
              type="button"
              className="rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40"
              disabled={page >= pageCount}
              onClick={() => setFilters({ ...filters, page: page + 1 })}
            >
              Next
            </button>
          </div>
        </div>

        <DeclarationDetailsPanel
          declarationId={selectedId}
          onClose={() => setSelectedId(null)}
          onSelectRelated={setSelectedId}
        />
      </div>
    </div>
  );
}
