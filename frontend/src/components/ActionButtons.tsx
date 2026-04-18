import clsx from "clsx";

import type { CaseAction, DeclarationStatus } from "../types";

interface Props {
  status: DeclarationStatus;
  pending: boolean;
  onAction: (action: CaseAction) => void;
}

const BUTTONS: { action: CaseAction; label: string; tone: "default" | "warn" | "success" | "danger" }[] = [
  { action: "mark_for_inspection", label: "Mark for inspection", tone: "warn" },
  { action: "request_documents", label: "Request documents", tone: "default" },
  { action: "release", label: "Release", tone: "success" },
  { action: "escalate", label: "Escalate", tone: "danger" },
];

const TONE_CLASSES: Record<string, string> = {
  default: "bg-slate-800 hover:bg-slate-700 text-white",
  warn: "bg-amber-600 hover:bg-amber-500 text-white",
  success: "bg-emerald-600 hover:bg-emerald-500 text-white",
  danger: "bg-rose-600 hover:bg-rose-500 text-white",
};

export function ActionButtons({ status, pending, onAction }: Props) {
  const disabled = pending || status === "released";
  return (
    <div className="flex flex-wrap gap-2">
      {BUTTONS.map((button) => (
        <button
          key={button.action}
          type="button"
          disabled={disabled}
          onClick={() => onAction(button.action)}
          className={clsx(
            "rounded-md px-3 py-1.5 text-sm font-medium shadow-sm transition-colors",
            TONE_CLASSES[button.tone],
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          {button.label}
        </button>
      ))}
    </div>
  );
}
