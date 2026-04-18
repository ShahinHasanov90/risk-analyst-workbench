import type { CaseEvent } from "../types";

interface Props {
  events: CaseEvent[];
}

const ACTION_LABEL: Record<string, string> = {
  mark_for_inspection: "Marked for inspection",
  release: "Released",
  request_documents: "Documents requested",
  escalate: "Escalated",
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function CaseTimeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-slate-500">No actions recorded yet for this declaration.</p>
    );
  }
  const sorted = [...events].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <ol className="space-y-3 border-l border-slate-200 pl-4">
      {sorted.map((event) => (
        <li key={event.id} className="relative">
          <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500" />
          <div className="text-sm font-medium text-slate-800">
            {ACTION_LABEL[event.action] ?? event.action}
          </div>
          <div className="text-xs text-slate-500">
            {formatTime(event.created_at)} by {event.actor}
          </div>
          {event.note ? (
            <div className="mt-1 rounded bg-slate-50 px-2 py-1 text-xs text-slate-700">
              {event.note}
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
