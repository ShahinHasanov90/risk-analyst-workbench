import clsx from "clsx";

import type { RiskLevel } from "../types";

const STYLES: Record<RiskLevel, string> = {
  low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  critical: "bg-rose-100 text-rose-800 border-rose-200",
};

interface Props {
  level: RiskLevel;
  score: number;
}

export function RiskBadge({ level, score }: Props) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        STYLES[level],
      )}
    >
      <span className="uppercase">{level}</span>
      <span className="tabular-nums opacity-70">{score}</span>
    </span>
  );
}
