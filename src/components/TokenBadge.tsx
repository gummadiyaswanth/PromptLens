"use client";

import { formatCost } from "@/lib/utils";
import { MODEL_LABELS, type TargetModel } from "@/lib/types";

interface Props {
  tokenCount: number;
  estimatedCostUSD: number;
  contextWindowPercent: number;
  targetModel: TargetModel;
  loading?: boolean;
}

export default function TokenBadge({ tokenCount, estimatedCostUSD, contextWindowPercent, targetModel, loading }: Props) {
  const barColor =
    contextWindowPercent > 80 ? "#f87171"
    : contextWindowPercent > 50 ? "#fbbf24"
    : "#4ade80";

  return (
    <div className="flex items-center gap-3 flex-wrap text-xs"
      style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
      {loading ? (
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: "var(--blue-bright)" }} />
          <span style={{ color: "var(--text-tertiary)" }}>counting…</span>
        </span>
      ) : (
        <>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ background: "var(--blue-bright)" }} />
            <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>
              {tokenCount.toLocaleString()}
            </strong>
            <span>tok</span>
          </span>

          {tokenCount > 0 && (
            <>
              <span style={{ color: "var(--border-default)" }}>·</span>
              <span>
                <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                  {formatCost(estimatedCostUSD)}
                </strong>
                {" "}<span style={{ color: "var(--text-tertiary)" }}>{MODEL_LABELS[targetModel]}</span>
              </span>
              <span style={{ color: "var(--border-default)" }}>·</span>
              <span className="flex items-center gap-1.5">
                <div className="w-16 h-1 rounded-full overflow-hidden"
                  style={{ background: "rgba(96,165,250,0.08)" }}>
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(contextWindowPercent, 100)}%`, background: barColor }} />
                </div>
                <span>{contextWindowPercent}%</span>
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}
