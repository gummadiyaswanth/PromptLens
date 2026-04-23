"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FrameworkScore, Framework } from "@/lib/types";
import { ChevronDown, Info } from "lucide-react";

interface Props { framework: FrameworkScore; }

function scoreToColor(score: number): string {
  if (score >= 7.5) return "#f5a623";
  if (score >= 5.5) return "#60a5fa";
  if (score >= 3.5) return "#f97316";
  return "#f87171";
}

/* ── Framework knowledge base ── */
const FRAMEWORK_INFO: Record<Framework, {
  expansion: string;
  summary: string;
  strengths: string[];
  bestFor: string[];
  avoid: string;
}> = {
  "CO-STAR": {
    expansion: "Context · Objective · Style · Tone · Audience · Response",
    summary:
      "CO-STAR structures prompts around the full communication context — not just what you want, but who it's for and how it should feel. It excels at prompts where voice and audience matter as much as content.",
    strengths: [
      "Tells the model exactly who it's writing for",
      "Separates style (writing voice) from tone (emotional register)",
      "Produces consistently on-brand, audience-aware outputs",
    ],
    bestFor: ["Creative Writing", "Marketing & Copy", "Conversational", "Technical Docs"],
    avoid: "Overkill for one-line factual queries or pure data extraction tasks.",
  },
  "RISEN": {
    expansion: "Role · Instructions · Steps · End Goal · Narrowing",
    summary:
      "RISEN is execution-focused — it breaks prompts into a clear role, step-by-step instructions, a defined end goal, and a narrowing clause to eliminate ambiguity. It shines when the task has multiple phases or requires precise output control.",
    strengths: [
      "Step-by-step structure reduces hallucination on complex tasks",
      "Narrowing clause prevents scope creep in the response",
      "Role assignment primes the model's knowledge domain",
    ],
    bestFor: ["Coding", "Research & Analysis", "Data & SQL", "Technical Docs"],
    avoid: "Can feel rigid for open-ended creative or conversational prompts.",
  },
  "RTF": {
    expansion: "Role · Task · Format",
    summary:
      "RTF is the leanest of the three — three fields, no fluff. Ideal when you know exactly what you need and the main risk is getting output in the wrong shape. The Format field is its secret weapon for pipeline-ready output.",
    strengths: [
      "Fastest to write and iterate on",
      "Format field makes output immediately usable in pipelines",
      "Low overhead — nothing wasted in the token budget",
    ],
    bestFor: ["Coding", "Data & SQL", "Technical Docs", "Research & Analysis"],
    avoid: "Too minimal for nuanced tasks requiring audience awareness or multi-step reasoning.",
  },
};

const CATEGORY_CHIP: Record<string, { text: string; bg: string }> = {
  "Coding":              { text: "#93c5fd", bg: "rgba(147,197,253,0.1)" },
  "Creative Writing":    { text: "#c4b5fd", bg: "rgba(196,181,253,0.1)" },
  "Research & Analysis": { text: "#67e8f9", bg: "rgba(103,232,249,0.1)" },
  "Technical Docs":      { text: "#f5a623", bg: "rgba(245,166,35,0.1)"  },
  "Data & SQL":          { text: "#6ee7b7", bg: "rgba(110,231,183,0.1)" },
  "Marketing & Copy":    { text: "#f9a8d4", bg: "rgba(249,168,212,0.1)" },
  "Conversational":      { text: "#fde68a", bg: "rgba(253,230,138,0.1)" },
  "General":             { text: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
};

/* ── Portal tooltip — fixed positioning escapes all overflow:hidden ancestors ── */
function TooltipPortal({
  framework,
  anchorRect,
  onMouseEnter,
  onMouseLeave,
}: {
  framework: Framework;
  anchorRect: DOMRect;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const info = FRAMEWORK_INFO[framework];
  const TOOLTIP_WIDTH = 320;
  const GAP = 10;

  /* Position above anchor, nudge left if it would overflow right edge */
  const rawLeft = anchorRect.left;
  const left = Math.min(rawLeft, window.innerWidth - TOOLTIP_WIDTH - 12);
  const bottom = window.innerHeight - anchorRect.top + GAP;

  return createPortal(
    <div
      style={{
        position: "fixed",
        bottom,
        left,
        width: TOOLTIP_WIDTH,
        zIndex: 9999,
        pointerEvents: "auto",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={e => e.stopPropagation()}
    >
      <div
        className="rounded-xl p-4 space-y-3"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--blue-border)",
          boxShadow: "0 20px 60px rgba(4,9,26,0.85), 0 0 0 1px rgba(96,165,250,0.06)",
          animation: "fadeUp 0.18s ease both",
        }}
      >
        {/* Name + expansion */}
        <div>
          <span
            className="text-xs font-bold tracking-wider uppercase"
            style={{ color: "var(--accent)", fontFamily: "var(--font-display)" }}
          >
            {framework}
          </span>
          <p
            className="text-[10px] mt-0.5"
            style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)", letterSpacing: "0.03em" }}
          >
            {info.expansion}
          </p>
        </div>

        <div style={{ height: "1px", background: "var(--border-subtle)" }} />

        {/* Summary */}
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {info.summary}
        </p>

        {/* Strengths */}
        <div>
          <p
            className="text-[10px] font-semibold uppercase tracking-widest mb-1.5"
            style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}
          >
            Strengths
          </p>
          <ul className="space-y-1">
            {info.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                <span style={{ color: "var(--blue-bright)", marginTop: "1px", flexShrink: 0 }}>›</span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Best for */}
        <div>
          <p
            className="text-[10px] font-semibold uppercase tracking-widest mb-1.5"
            style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}
          >
            Best for
          </p>
          <div className="flex flex-wrap gap-1">
            {info.bestFor.map(cat => {
              const cc = CATEGORY_CHIP[cat] ?? { text: "#94a3b8", bg: "rgba(148,163,184,0.1)" };
              return (
                <span
                  key={cat}
                  className="text-[10px] rounded-full px-2 py-0.5"
                  style={{
                    color: cc.text,
                    background: cc.bg,
                    border: `1px solid ${cc.text}33`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {cat}
                </span>
              );
            })}
          </div>
        </div>

        {/* Avoid */}
        <div
          className="rounded-lg px-3 py-2 text-xs"
          style={{
            background: "rgba(248,113,113,0.05)",
            border: "1px solid rgba(248,113,113,0.12)",
            color: "#fca5a5",
          }}
        >
          <span
            style={{ fontFamily: "var(--font-mono)", fontSize: "10px", letterSpacing: "0.04em", fontWeight: 600 }}
          >
            AVOID:{" "}
          </span>
          {info.avoid}
        </div>
      </div>

      {/* Down-pointing caret */}
      <div
        style={{
          position: "absolute",
          bottom: -5,
          left: Math.max(anchorRect.left - left, 12),
          width: 10,
          height: 10,
          background: "var(--bg-surface)",
          borderRight: "1px solid var(--blue-border)",
          borderBottom: "1px solid var(--blue-border)",
          transform: "rotate(45deg)",
        }}
      />
    </div>,
    document.body
  );
}

export default function FrameworkPanel({ framework }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const infoRef = useRef<HTMLSpanElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const color = scoreToColor(framework.score);
  const pct = (framework.score / 10) * 100;

  const openTooltip = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (infoRef.current) setAnchorRect(infoRef.current.getBoundingClientRect());
    setTooltipOpen(true);
  };

  const closeTooltip = () => {
    hideTimer.current = setTimeout(() => setTooltipOpen(false), 100);
  };

  return (
    <div
      className="rounded-xl transition-all"
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-subtle)",
        borderLeft: `3px solid ${color}`,
      }}
    >
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        onClick={() => setExpanded(p => !p)}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Name + info icon */}
          <div className="flex items-center gap-1.5">
            <span
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}
            >
              {framework.framework}
            </span>
            <span
              ref={infoRef}
              onMouseEnter={openTooltip}
              onMouseLeave={closeTooltip}
              onClick={e => e.stopPropagation()}
              style={{ display: "inline-flex", alignItems: "center", cursor: "help" }}
            >
              <Info
                size={13}
                style={{
                  color: tooltipOpen ? "var(--blue-bright)" : "var(--text-tertiary)",
                  transition: "color 0.15s ease",
                }}
              />
            </span>
          </div>

          {/* Mini score bar */}
          <div
            className="flex-1 max-w-[90px] h-1 rounded-full overflow-hidden"
            style={{ background: "rgba(96,165,250,0.08)" }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                background: color,
                transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)",
                boxShadow: `0 0 6px ${color}44`,
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 ml-3 shrink-0">
          <span
            className="text-base font-bold"
            style={{ color, fontFamily: "var(--font-mono)", letterSpacing: "-0.03em" }}
          >
            {framework.score.toFixed(1)}
          </span>
          <ChevronDown
            size={13}
            style={{
              color: "var(--text-tertiary)",
              transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
            }}
          />
        </div>
      </button>

      {/* Portal tooltip */}
      {mounted && tooltipOpen && anchorRect && (
        <TooltipPortal
          framework={framework.framework}
          anchorRect={anchorRect}
          onMouseEnter={openTooltip}
          onMouseLeave={closeTooltip}
        />
      )}

      {/* Expanded breakdown */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
          <div className="pt-3 space-y-3">
            {Object.entries(framework.breakdown).map(([key, val]) => {
              const bc = scoreToColor(val.score);
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{key}</span>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: bc, fontFamily: "var(--font-mono)" }}
                    >
                      {val.score}/10
                    </span>
                  </div>
                  <div
                    className="h-1 rounded-full overflow-hidden"
                    style={{ background: "rgba(96,165,250,0.06)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${val.score * 10}%`, background: bc, transition: "width 0.5s ease" }}
                    />
                  </div>
                  <p className="text-xs mt-1" style={{ color: "var(--text-tertiary)" }}>{val.feedback}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
