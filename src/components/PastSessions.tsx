"use client";

import { useState } from "react";
import { Session, PromptCategory, CATEGORY_COLORS } from "@/lib/types";
import CategoryBadge from "./CategoryBadge";
import { ChevronDown, ChevronRight, Archive } from "lucide-react";

interface Props {
  sessions: Session[];
  onRestore: (session: Session) => void;
}

function scoreToColor(score: number): string {
  if (score >= 7.5) return "#f5a623";
  if (score >= 5.5) return "#60a5fa";
  if (score >= 3.5) return "#f97316";
  return "#f87171";
}

export default function PastSessions({ sessions, onRestore }: Props) {
  const [expanded, setExpanded] = useState(true);
  const [activeFilter, setActiveFilter] = useState<PromptCategory | null>(null);

  if (sessions.length === 0) return (
    <div className="rounded-xl p-5 text-center"
      style={{ border: "1px dashed var(--border-subtle)" }}>
      <Archive size={16} className="mx-auto mb-2 opacity-20"
        style={{ color: "var(--text-tertiary)" }} />
      <p className="text-xs" style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
        Past sessions appear here
      </p>
    </div>
  );

  const usedCategories = [...new Set(sessions.map(s => s.category))];
  const filtered = activeFilter ? sessions.filter(s => s.category === activeFilter) : sessions;

  return (
    <div className="fade-up">
      <button
        onClick={() => setExpanded(p => !p)}
        className="flex items-center justify-between w-full px-1 mb-3 group">
        <div className="flex items-center gap-2 flex-1">
          <span className="text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
            Past Sessions
          </span>
          <span className="text-[10px] rounded-full px-1.5 py-0.5 tabular-nums"
            style={{
              background: "var(--bg-elevated)",
              color: "var(--text-tertiary)",
              border: "1px solid var(--border-subtle)",
              fontFamily: "var(--font-mono)",
            }}>
            {sessions.length}
          </span>
          <div className="h-px flex-1" style={{ background: "var(--border-subtle)" }} />
        </div>
        {expanded
          ? <ChevronDown size={11} style={{ color: "var(--text-tertiary)" }} />
          : <ChevronRight size={11} style={{ color: "var(--text-tertiary)" }} />}
      </button>

      {expanded && (
        <>
          {usedCategories.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              <button
                onClick={() => setActiveFilter(null)}
                className="text-[10px] px-2.5 py-1 rounded-full transition-all"
                style={{
                  background: activeFilter === null ? "rgba(96,165,250,0.12)" : "transparent",
                  border: `1px solid ${activeFilter === null ? "rgba(96,165,250,0.3)" : "var(--border-subtle)"}`,
                  color: activeFilter === null ? "var(--blue-bright)" : "var(--text-tertiary)",
                  fontFamily: "var(--font-mono)",
                }}>
                All
              </button>
              {usedCategories.map(cat => {
                const isActive = activeFilter === cat;
                const { bg, text, border } = CATEGORY_COLORS[cat];
                return (
                  <button key={cat}
                    onClick={() => setActiveFilter(isActive ? null : cat)}
                    className={`text-[10px] px-2.5 py-1 rounded-full border transition-all ${isActive ? `${bg} ${text} ${border}` : ""}`}
                    style={!isActive ? {
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-tertiary)",
                      fontFamily: "var(--font-mono)",
                    } : { fontFamily: "var(--font-mono)" }}>
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-2">
            {[...filtered].reverse().map(session => {
              const bestScore = Math.max(...session.versions.map(v => v.analysis.overallScore));
              const latestScore = session.versions[session.versions.length - 1].analysis.overallScore;

              return (
                <div key={session.id}
                  onClick={() => onRestore(session)}
                  className="rounded-xl p-3.5 cursor-pointer transition-all group"
                  style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = "var(--blue-border)";
                    (e.currentTarget as HTMLElement).style.background = "var(--bg-hover)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = "var(--border-subtle)";
                    (e.currentTarget as HTMLElement).style.background = "var(--bg-elevated)";
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-xs font-medium truncate flex-1"
                      style={{ color: "var(--text-primary)" }}>
                      {session.name}
                    </p>
                    <CategoryBadge category={session.category} size="sm" />
                  </div>

                  <p className="text-xs line-clamp-1 mb-3"
                    style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                    {session.versions[0].prompt.slice(0, 80)}…
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs"
                        style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                        {session.versions.length}v
                      </span>
                      <span className="text-xs" style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                        best <strong style={{ color: scoreToColor(bestScore) }}>{bestScore.toFixed(1)}</strong>
                      </span>
                      <span className="text-xs" style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                        latest <strong style={{ color: scoreToColor(latestScore) }}>{latestScore.toFixed(1)}</strong>
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold transition-colors opacity-0 group-hover:opacity-100"
                      style={{ color: "var(--accent)", fontFamily: "var(--font-display)" }}>
                      Restore →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
