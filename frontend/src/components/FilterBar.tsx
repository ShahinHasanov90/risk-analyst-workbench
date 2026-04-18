import type { DeclarationFilters, DeclarationStatus } from "../types";

const STATUSES: { value: DeclarationStatus; label: string }[] = [
  { value: "pending_review", label: "Pending review" },
  { value: "under_inspection", label: "Under inspection" },
  { value: "docs_requested", label: "Docs requested" },
  { value: "escalated", label: "Escalated" },
  { value: "released", label: "Released" },
];

const THRESHOLDS = [0, 40, 70, 85];

interface Props {
  value: DeclarationFilters;
  onChange: (next: DeclarationFilters) => void;
  total: number;
}

export function FilterBar({ value, onChange, total }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col">
        <label className="text-xs font-medium text-slate-500">Status</label>
        <select
          className="mt-1 rounded border border-slate-300 bg-white px-2 py-1 text-sm"
          value={value.status ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              status: (event.target.value || undefined) as DeclarationStatus | undefined,
              page: 1,
            })
          }
        >
          <option value="">Any</option>
          {STATUSES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col">
        <label className="text-xs font-medium text-slate-500">Min risk score</label>
        <select
          className="mt-1 rounded border border-slate-300 bg-white px-2 py-1 text-sm"
          value={value.risk_score_gte ?? 0}
          onChange={(event) =>
            onChange({
              ...value,
              risk_score_gte: Number(event.target.value) || undefined,
              page: 1,
            })
          }
        >
          {THRESHOLDS.map((threshold) => (
            <option key={threshold} value={threshold}>
              {threshold === 0 ? "Any" : `>= ${threshold}`}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col">
        <label className="text-xs font-medium text-slate-500">Importer</label>
        <input
          type="search"
          placeholder="Search name"
          className="mt-1 rounded border border-slate-300 bg-white px-2 py-1 text-sm"
          value={value.importer ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              importer: event.target.value || undefined,
              page: 1,
            })
          }
        />
      </div>

      <div className="ml-auto text-sm text-slate-500">
        <span className="font-semibold text-slate-800">{total}</span> matching declarations
      </div>
    </div>
  );
}
