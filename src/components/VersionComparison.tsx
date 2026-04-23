"use client";

import { PromptVersion } from "@/lib/types";
import ScoreGauge from "./ScoreGauge";
import { X } from "lucide-react";

interface Props {
  versionA: PromptVersion;
  versionB: PromptVersion;
  onClose: () => void;
}

function diffWords(a: string, b: string) {
  const wordsA = a.split(/(\s+)/);
  const wordsB = b.split(/(\s+)/);
  const setA = new Set(wordsA);
  const setB = new Set(wordsB);

  const renderSide = (words: string[], otherSet: Set<string>, added: boolean) =>
    words.map((word, i) => {
      if (/^\s+$/.test(word)) return <span key={i}>{word}</span>;
      const highlight = added ? !setA.has(word) : !setB.has(word);
      return (
        <span key={i} style={highlight ? {
          background: added ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)",
          color: added ? "#86efac" : "#fca5a5",
          borderRadius: "2px",
          padding: "0 1px",
        } : {}}>
          {word}
        </span>
      );
    });

  return {
    renderA: renderSide(wordsA, setB, false),
    renderB: renderSide(wordsB, setA, true),
  };
}

function scoreToColor(score: number): string {
  if (score >= 7.5) return "#f5a623";
  if (score >= 5.5) return "#60a5fa";
  if (score >= 3.5) return "#f97316";
  return "#f87171";
}

export default function VersionComparison({ versionA, versionB, onClose }: Props) {
  const scoreDelta = versionB.analysis.overallScore - versionA.analysis.overallScore;
  const tokenDelta = versionB.analysis.tokenCount - versionA.analysis.tokenCount;
  const { renderA, renderB } = diffWords(versionA.prompt, versionB.prompt);

  const metrics = [
    { label: "Overall Score", a: versionA.analysis.overallScore.toFixed(1), b: versionB.analysis.overallScore.toFixed(1), delta: scoreDelta, unit: "pts", higherIsBetter: true },
    { label: "Token Count",   a: versionA.analysis.tokenCount.toLocaleString(), b: versionB.analysis.tokenCount.toLocaleString(), delta: tokenDelta, unit: "tok", higherIsBetter: false },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(4,9,26,0.85)", backdropFilter: "blur(10px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(96,165,250,0.05)",
        }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}>
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold"
              style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
              Version Comparison
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(167,139,250,0.1)",
                border: "1px solid rgba(167,139,250,0.2)",
                color: "#a78bfa",
                fontFamily: "var(--font-mono)",
              }}>
              v{versionA.versionNumber} → v{versionB.versionNumber}
            </span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 transition-colors"
            style={{ color: "var(--text-tertiary)" }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--text-tertiary)"}>
            <X size={18} />
          </button>
        </div>

        {/* Metrics */}
        <div className="px-6 py-4 grid grid-cols-2 gap-6"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}>
          {metrics.map(m => {
            const improved = m.higherIsBetter ? m.delta > 0 : m.delta < 0;
            const deltaColor = m.delta === 0 ? "var(--text-tertiary)" : improved ? "#4ade80" : "#f87171";
            return (
              <div key={m.label} className="flex items-center justify-between">
                <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{m.label}</span>
                <div className="flex items-center gap-2" style={{ fontFamily: "var(--font-mono)" }}>
                  <span className="text-sm" style={{ color: "var(--text-tertiary)" }}>{m.a}</span>
                  <span style={{ color: "var(--text-tertiary)" }}>→</span>
                  <span className="text-sm font-semibold" style={{ color: scoreToColor(versionB.analysis.overallScore) }}>{m.b}</span>
                  {m.delta !== 0 && (
                    <span className="text-xs" style={{ color: deltaColor }}>
                      ({m.delta > 0 ? "+" : ""}{typeof m.delta === "number" && !Number.isInteger(m.delta) ? m.delta.toFixed(1) : m.delta} {m.unit})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Side-by-side */}
        <div className="grid grid-cols-2 divide-x" style={{ borderColor: "var(--border-subtle)" }}>
          {[
            { version: versionA, render: renderA, label: "Before" },
            { version: versionB, render: renderB, label: "After" },
          ].map(({ version, render, label }, i) => (
            <div key={version.id} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold"
                    style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                    v{version.versionNumber}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded"
                    style={{
                      background: i === 0 ? "rgba(248,113,113,0.08)" : "rgba(74,222,128,0.08)",
                      color: i === 0 ? "#fca5a5" : "#86efac",
                      border: `1px solid ${i === 0 ? "rgba(248,113,113,0.2)" : "rgba(74,222,128,0.2)"}`,
                      fontFamily: "var(--font-mono)",
                    }}>
                    {label}
                  </span>
                </div>
                <ScoreGauge score={version.analysis.overallScore} size="sm" />
              </div>

              <div className="text-xs leading-relaxed whitespace-pre-wrap rounded-xl p-4"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-secondary)",
                  fontFamily: "var(--font-mono)",
                  maxHeight: "260px",
                  overflowY: "auto",
                }}>
                {render}
              </div>

              <div className="space-y-1.5">
                {version.analysis.frameworks.map(f => (
                  <div key={f.framework} className="flex items-center justify-between text-xs">
                    <span style={{ color: "var(--text-tertiary)" }}>{f.framework}</span>
                    <span style={{ color: scoreToColor(f.score), fontFamily: "var(--font-mono)", fontWeight: 600 }}>
                      {f.score.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
