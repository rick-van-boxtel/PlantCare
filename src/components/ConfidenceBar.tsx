"use client";

import { clsx } from "clsx";

interface ConfidenceBarProps {
  probability: number; // 0–1
  showLabel?: boolean;
  size?: "sm" | "md";
}

function getConfidenceColor(p: number): string {
  if (p >= 0.75) return "bg-emerald-500";
  if (p >= 0.45) return "bg-amber-400";
  return "bg-red-400";
}

function getConfidenceLabel(p: number): string {
  if (p >= 0.85) return "High confidence";
  if (p >= 0.65) return "Good match";
  if (p >= 0.40) return "Possible match";
  return "Low confidence";
}

export function ConfidenceBar({
  probability,
  showLabel = true,
  size = "md",
}: ConfidenceBarProps) {
  const pct = Math.round(probability * 100);
  const barColor = getConfidenceColor(probability);

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-gray-500">{getConfidenceLabel(probability)}</span>
          <span
            className={clsx(
              "text-xs font-semibold tabular-nums",
              probability >= 0.75
                ? "text-emerald-600"
                : probability >= 0.45
                ? "text-amber-600"
                : "text-red-500"
            )}
          >
            {pct}%
          </span>
        </div>
      )}
      <div
        className={clsx(
          "w-full bg-gray-100 rounded-full overflow-hidden",
          size === "sm" ? "h-1.5" : "h-2"
        )}
      >
        <div
          className={clsx("h-full rounded-full transition-all duration-500", barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
