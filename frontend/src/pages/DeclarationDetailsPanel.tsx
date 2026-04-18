import { useState } from "react";

import { ActionButtons } from "../components/ActionButtons";
import { CaseTimeline } from "../components/CaseTimeline";
import { RiskBadge } from "../components/RiskBadge";
import { useDeclaration, useDeclarationAction } from "../api/declarations";
import type { CaseAction } from "../types";

interface Props {
  declarationId: string | null;
  onClose: () => void;
  onSelectRelated: (id: string) => void;
}

export function DeclarationDetailsPanel({ declarationId, onClose, onSelectRelated }: Props) {
  const { data, isLoading, isError } = useDeclaration(declarationId);
  const action = useDeclarationAction(declarationId);
  const [note, setNote] = useState("");

  if (!declarationId) {
    return (
      <aside className="flex h-full min-h-[480px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
        Select a declaration to investigate.
      </aside>
    );
  }

  if (isLoading || !data) {
    return (
      <aside className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Loading case file...
      </aside>
    );
  }

  if (isError) {
    return (
      <aside className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm">
        Failed to load declaration. Please retry.
      </aside>
    );
  }

  const d = data.declaration;

  const onActionClick = (next: CaseAction) => {
    action.mutate(
      { action: next, note: note.trim() || undefined },
      {
        onSuccess: () => setNote(""),
      },
    );
  };

  return (
    <aside className="flex h-full flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex items-start justify-between">
        <div>
          <div className="font-mono text-xs text-slate-500">{d.reference}</div>
          <h2 className="text-lg font-semibold text-slate-900">{d.importer_name}</h2>
          <div className="text-xs text-slate-500">
            {d.importer_tin} - origin {d.origin_country} - office {d.destination_office}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-500 hover:bg-slate-50"
        >
          Close
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <RiskBadge level={d.risk_level} score={d.risk_score} />
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
          {d.status.replace("_", " ")}
        </span>
        <span className="text-xs text-slate-500">
          Declared {d.declared_total.toLocaleString("en-US")} {d.currency}
        </span>
      </div>

      {d.risk_flags.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {d.risk_flags.map((flag) => (
            <span
              key={flag}
              className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs text-rose-700"
            >
              {flag}
            </span>
          ))}
        </div>
      ) : null}

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Line items
        </h3>
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="text-left">HS</th>
              <th className="text-left">Description</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Value</th>
            </tr>
          </thead>
          <tbody>
            {d.line_items.map((item, index) => (
              <tr key={`${item.hs_code}-${index}`} className="border-t border-slate-100">
                <td className="py-1 font-mono text-xs">{item.hs_code}</td>
                <td className="py-1">{item.description}</td>
                <td className="py-1 text-right tabular-nums">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-1 text-right tabular-nums">
                  {item.declared_value.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</h3>
        <textarea
          placeholder="Optional note for the case file"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="mb-2 w-full rounded border border-slate-300 px-2 py-1 text-sm"
          rows={2}
        />
        <ActionButtons
          status={d.status}
          pending={action.isPending}
          onAction={onActionClick}
        />
        {action.isError ? (
          <div className="mt-2 text-xs text-rose-600">
            {action.error instanceof Error ? action.error.message : "Action failed"}
          </div>
        ) : null}
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Case timeline
        </h3>
        <CaseTimeline events={data.events} />
      </section>

      {data.related.length > 0 ? (
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Related cases (same importer)
          </h3>
          <ul className="space-y-1 text-sm">
            {data.related.map((related) => (
              <li key={related.id}>
                <button
                  type="button"
                  onClick={() => onSelectRelated(related.id)}
                  className="flex w-full items-center justify-between rounded border border-slate-200 px-2 py-1 text-left hover:bg-slate-50"
                >
                  <span className="font-mono text-xs text-slate-700">{related.reference}</span>
                  <RiskBadge level={related.risk_level} score={related.risk_score} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </aside>
  );
}
