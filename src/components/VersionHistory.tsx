"use client";

import { PromptVersion } from "@/lib/types";
import ScoreGauge from "./ScoreGauge";
import CategoryBadge from "./CategoryBadge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Props {
  versions: PromptVersion[];
  activeVersionId: string | null;
  onSelect: (id: string) => void;
  onCompare: (id: string) => void;
  comparingId: string | null;
}

function scoreToColor(score: number): string {
  if (score >= 7.5) return "#f5a623";
  if (score >= 5.5) return "#60a5fa";
  if (score >= 3.5) return "#f97316";
  return "#f87171";
}

export default function VersionHistory({ versions, activeVersionId, onSelect, onCompare, comparingId }: Props) {
  if (versions.length === 0) return null;
  const reversed = [...versions].reverse();

  return (
    <div className="fade-up">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
          Version History
        </span>
        <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
        <span className="text-[10px] tabular-nums"
          style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
          {versions.length}v
        </span>
      </div>

      <div className="relative">
        {reversed.length > 1 && (
          <div className="absolute left-[1.35rem] top-8 bottom-8 w-px"
            style={{ background: "linear-gradient(to bottom, var(--blue-mid), transparent)" }}
          />
        )}

        <div className="space-y-2">
          {reversed.map((v, idx, arr) => {
            const prev = arr[idx + 1];
            const delta = prev ? v.analysis.overallScore - prev.analysis.overallScore : null;
            const isActive = v.id === activeVersionId;
            const isComparing = v.id === comparingId;
            const color = scoreToColor(v.analysis.overallScore);

            return (
              <div key={v.id} className="flex gap-3">
                {/* Timeline dot */}
                <div className="flex flex-col items-center shrink-0 pt-3.5">
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all z-10"
                    style={{
                      background: isActive ? "var(--bg-base)" : "var(--bg-elevated)",
                      borderColor: isActive ? color : isComparing ? "#a78bfa" : "var(--border-default)",
                      boxShadow: isActive ? `0 0 12px ${color}55` : "none",
                    }}>
                    {isActive && (
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                    )}
                  </div>
                </div>

                {/* Card */}
                <div className="flex-1 rounded-xl p-3 cursor-pointer transition-all"
                  style={{
                    background: isActive
                      ? "rgba(245,166,35,0.04)"
                      : isComparing
                      ? "rgba(167,139,250,0.05)"
                      : "var(--bg-elevated)",
                    border: isActive
                      ? `1px solid rgba(245,166,35,0.22)`
                      : isComparing
                      ? `1px solid rgba(167,139,250,0.25)`
                      : `1px solid var(--border-subtle)`,
                    borderLeft: isActive
                      ? `3px solid ${color}`
                      : isComparing
                      ? "3px solid #a78bfa"
                      : "1px solid var(--border-subtle)",
                  }}
                  onClick={() => onSelect(v.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold"
                        style={{
                          color: isActive ? color : "var(--text-tertiary)",
                          fontFamily: "var(--font-mono)",
                        }}>
                        v{v.versionNumber}
                      </span>
                      <CategoryBadge category={v.analysis.category} size="sm" />
                      {delta !== null && (
                        <span className="flex items-center gap-0.5 text-xs font-medium"
                          style={{
                            color: delta > 0 ? "#4ade80" : delta < 0 ? "#f87171" : "var(--text-tertiary)",
                            fontFamily: "var(--font-mono)",
                          }}>
                          {delta > 0 ? <TrendingUp size={9} /> : delta < 0 ? <TrendingDown size={9} /> : <Minus size={9} />}
                          {delta > 0 ? "+" : ""}{delta.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <ScoreGauge score={v.analysis.overallScore} size="sm" />
                  </div>

                  <p className="text-xs line-clamp-2 leading-relaxed"
                    style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                    {v.prompt.slice(0, 120)}{v.prompt.length > 120 ? "…" : ""}
                  </p>

                  <div className="flex items-center justify-between mt-2 pt-2"
                    style={{ borderTop: "1px solid var(--border-subtle)" }}>
                    <span className="text-xs"
                      style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                      {v.analysis.tokenCount.toLocaleString()} tok
                    </span>
                    {versions.length > 1 && !isComparing && (
                      <button
                        onClick={e => { e.stopPropagation(); onCompare(v.id); }}
                        className="text-xs transition-colors"
                        style={{ color: "var(--text-tertiary)" }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#a78bfa"}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--text-tertiary)"}
                      >
                        Compare →
                      </button>
                    )}
                    {isComparing && (
                      <span className="text-xs font-medium" style={{ color: "#a78bfa" }}>Comparing</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
