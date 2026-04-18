import clsx from "clsx";

import type { Declaration, DeclarationStatus } from "../types";
import { RiskBadge } from "./RiskBadge";

const STATUS_LABEL: Record<DeclarationStatus, string> = {
  pending_review: "Pending review",
  under_inspection: "Under inspection",
  released: "Released",
  docs_requested: "Docs requested",
  escalated: "Escalated",
};

interface Props {
  rows: Declaration[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
}

export function DeclarationTable({ rows, selectedId, onSelect, loading }: Props) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2 text-left">Reference</th>
            <th className="px-3 py-2 text-left">Importer</th>
            <th className="px-3 py-2 text-left">Origin</th>
            <th className="px-3 py-2 text-left">Risk</th>
            <th className="px-3 py-2 text-left">Status</th>
            <th className="px-3 py-2 text-right">Declared</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const selected = row.id === selectedId;
            return (
              <tr
                key={row.id}
                onClick={() => onSelect(row.id)}
                className={clsx(
                  "cursor-pointer border-t border-slate-100 transition-colors",
                  selected ? "bg-brand-50" : "hover:bg-slate-50",
                )}
              >
                <td className="px-3 py-2 font-mono text-xs text-slate-700">{row.reference}</td>
                <td className="px-3 py-2">
                  <div className="font-medium text-slate-900">{row.importer_name}</div>
                  <div className="text-xs text-slate-500">{row.importer_tin}</div>
                </td>
                <td className="px-3 py-2">{row.origin_country}</td>
                <td className="px-3 py-2">
                  <RiskBadge level={row.risk_level} score={row.risk_score} />
                </td>
                <td className="px-3 py-2 text-slate-700">{STATUS_LABEL[row.status]}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {row.declared_total.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}{" "}
                  {row.currency}
                </td>
              </tr>
            );
          })}
          {!loading && rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                No declarations match the current filters.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
      {loading ? (
        <div className="border-t border-slate-100 px-3 py-2 text-center text-xs text-slate-400">
          Loading...
        </div>
      ) : null}
    </div>
  );
}
