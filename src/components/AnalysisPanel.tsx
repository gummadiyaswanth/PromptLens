"use client";

import { useState } from "react";
import { AnalysisResult, type TargetModel } from "@/lib/types";
import ScoreGauge from "./ScoreGauge";
import FrameworkPanel from "./FrameworkPanel";
import TokenBadge from "./TokenBadge";
import CategoryBadge from "./CategoryBadge";
import { CheckCircle2, AlertTriangle, Zap, Sparkles, Copy, Check, ArrowRight, ShieldAlert } from "lucide-react";

interface Props {
  analysis: AnalysisResult;
  targetModel: TargetModel;
  versionNumber: number;
  onUseImproved?: (prompt: string) => void;
}

interface SectionProps {
  icon: React.ReactNode;
  label: string;
  accentColor: string;
  delay?: string;
  children: React.ReactNode;
}

function Section({ icon, label, accentColor, delay = "0s", children }: SectionProps) {
  return (
    <div className="fade-up" style={{ animationDelay: delay }}>
      <div className="flex items-center gap-2 mb-3">
        <span style={{ color: accentColor }}>{icon}</span>
        <span className="text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
          {label}
        </span>
        <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
      </div>
      {children}
    </div>
  );
}

export default function AnalysisPanel({ analysis, targetModel, versionNumber, onUseImproved }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(analysis.improvedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>

      {/* Header */}
      <div className="flex items-start justify-between px-6 py-5 gap-6"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{
                background: "var(--accent-dim)",
                border: "1px solid var(--accent-border)",
                color: "var(--accent)",
                fontFamily: "var(--font-mono)",
              }}>
              v{versionNumber}
            </span>
            <CategoryBadge category={analysis.category} />
            {analysis.isNsfw && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wider"
                style={{
                  background: "rgba(239,68,68,0.12)",
                  border: "1px solid rgba(239,68,68,0.35)",
                  color: "#f87171",
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.06em",
                }}
              >
                <ShieldAlert size={10} />
                NSFW
              </span>
            )}
          </div>
          <TokenBadge
            tokenCount={analysis.tokenCount}
            estimatedCostUSD={analysis.estimatedCostUSD}
            contextWindowPercent={analysis.contextWindowPercent}
            targetModel={targetModel}
          />
        </div>
        <ScoreGauge score={analysis.overallScore} size="lg" />
      </div>

      {/* Body */}
      <div className="px-6 py-6 space-y-7">

        <Section icon={<Zap size={12} />} label="Framework Analysis" accentColor="var(--blue-bright)" delay="0.05s">
          <div className="space-y-3">
            {analysis.frameworks.map(f => (
              <FrameworkPanel key={f.framework} framework={f} />
            ))}
          </div>
        </Section>

        <Section icon={<CheckCircle2 size={12} />} label="Strengths" accentColor="#4ade80" delay="0.1s">
          <ul className="space-y-2">
            {analysis.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm"
                style={{ color: "var(--text-secondary)" }}>
                <span className="mt-0.5 shrink-0 text-xs" style={{ color: "#4ade80" }}>✓</span>
                {s}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={<AlertTriangle size={12} />} label="Improvements" accentColor="#fbbf24" delay="0.15s">
          <ul className="space-y-2">
            {analysis.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm"
                style={{ color: "var(--text-secondary)" }}>
                <span className="mt-0.5 shrink-0" style={{ color: "#fbbf24" }}>→</span>
                {s}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={<Zap size={12} />} label="Token Reduction" accentColor="#f97316" delay="0.2s">
          <ul className="space-y-2">
            {analysis.tokenReductionTips.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm"
                style={{ color: "var(--text-secondary)" }}>
                <span className="mt-0.5 shrink-0" style={{ color: "#f97316" }}>⚡</span>
                {s}
              </li>
            ))}
          </ul>
        </Section>

        {analysis.isNsfw ? (
          /* NSFW notice — replaces the improved-prompt section */
          <div className="fade-up rounded-xl p-4" style={{ animationDelay: "0.25s",
            background: "rgba(239,68,68,0.05)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderLeft: "3px solid #ef4444",
          }}>
            <div className="flex items-start gap-3">
              <ShieldAlert size={16} className="shrink-0 mt-0.5" style={{ color: "#f87171" }} />
              <div className="space-y-1">
                <p className="text-sm font-semibold" style={{ color: "#fca5a5", fontFamily: "var(--font-display)" }}>
                  NSFW prompt detected
                </p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  We've scored your prompt across all frameworks above, but refinement and AI-improved suggestions
                  aren't available for NSFW content. For this type of content, please use a tool
                  specifically designed to handle it safely and responsibly.
                </p>
              </div>
            </div>
          </div>
        ) : analysis.improvedPrompt ? (
          <div className="fade-up" style={{ animationDelay: "0.25s" }}>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={12} style={{ color: "var(--accent)" }} />
              <span className="text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                AI-Improved Version
              </span>
              <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
            </div>
            <div className="rounded-xl p-4"
              style={{
                background: "rgba(245,166,35,0.04)",
                border: "1px solid var(--border-subtle)",
                borderLeft: "3px solid var(--accent)",
              }}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.8rem",
                }}>
                {analysis.improvedPrompt}
              </p>
              <div className="flex items-center gap-4 mt-4 pt-3"
                style={{ borderTop: "1px solid var(--border-subtle)" }}>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-xs font-medium transition-colors"
                  style={{ color: copied ? "#4ade80" : "var(--text-secondary)" }}>
                  {copied ? <Check size={11} /> : <Copy size={11} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                {onUseImproved && (
                  <button
                    onClick={() => onUseImproved(analysis.improvedPrompt)}
                    className="flex items-center gap-1.5 text-xs font-semibold transition-all"
                    style={{ color: "var(--accent)", fontFamily: "var(--font-display)" }}>
                    Use as next version <ArrowRight size={11} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
