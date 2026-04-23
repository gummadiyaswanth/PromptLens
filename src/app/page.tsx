"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  PromptVersion, AnalysisResult, Session,
  type TargetModel, MODEL_LABELS,
} from "@/lib/types";
import AnalysisPanel from "@/components/AnalysisPanel";
import VersionHistory from "@/components/VersionHistory";
import VersionComparison from "@/components/VersionComparison";
import PastSessions from "@/components/PastSessions";
import TokenBadge from "@/components/TokenBadge";
import Logo from "@/components/Logo";
import { Loader2, Zap, ChevronDown, Plus } from "lucide-react";

const SESSIONS_KEY = "promptlens_sessions";
const CURRENT_KEY = "promptlens_current";

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function sessionNameFromPrompt(prompt: string): string {
  const words = prompt.trim().split(/\s+/).slice(0, 7).join(" ");
  return words.length < prompt.trim().length ? words + "…" : words;
}

function loadPastSessions(): Session[] {
  try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) ?? "[]"); } catch { return []; }
}
function savePastSessions(sessions: Session[]) {
  try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions)); } catch {}
}
function loadCurrentVersions(): PromptVersion[] {
  try { return JSON.parse(localStorage.getItem(CURRENT_KEY) ?? "[]"); } catch { return []; }
}
function saveCurrentVersions(versions: PromptVersion[]) {
  try { localStorage.setItem(CURRENT_KEY, JSON.stringify(versions)); } catch {}
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [targetModel, setTargetModel] = useState<TargetModel>("claude-haiku-4-5");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentVersions, setCurrentVersions] = useState<PromptVersion[]>([]);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  const [comparingId, setComparingId] = useState<string | null>(null);
  const [pastSessions, setPastSessions] = useState<Session[]>([]);

  const [liveTokenCount, setLiveTokenCount] = useState(0);
  const [liveTokenCost, setLiveTokenCost] = useState(0);
  const [liveTokenPct, setLiveTokenPct] = useState(0);
  const [tokenLoading, setTokenLoading] = useState(false);

  const tokenDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const versions = loadCurrentVersions();
    const sessions = loadPastSessions();
    setCurrentVersions(versions);
    setPastSessions(sessions);
    if (versions.length > 0) {
      setActiveVersionId(versions[versions.length - 1].id);
      setPrompt(versions[versions.length - 1].prompt);
    }
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (!analyzing && prompt.trim()) analyzePrompt();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  useEffect(() => {
    if (tokenDebounceRef.current) clearTimeout(tokenDebounceRef.current);
    if (!prompt.trim()) {
      setLiveTokenCount(0); setLiveTokenCost(0); setLiveTokenPct(0); return;
    }
    tokenDebounceRef.current = setTimeout(async () => {
      setTokenLoading(true);
      try {
        const res = await fetch("/api/count-tokens", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, targetModel }),
        });
        const data = await res.json();
        setLiveTokenCount(data.tokenCount ?? 0);
        setLiveTokenCost(data.estimatedCostUSD ?? 0);
        setLiveTokenPct(data.contextWindowPercent ?? 0);
      } finally {
        setTokenLoading(false);
      }
    }, 600);
    return () => { if (tokenDebounceRef.current) clearTimeout(tokenDebounceRef.current); };
  }, [prompt, targetModel]);

  const activeVersion = currentVersions.find((v) => v.id === activeVersionId) ?? null;
  const comparingVersion = comparingId ? currentVersions.find((v) => v.id === comparingId) ?? null : null;

  const analyzePrompt = useCallback(async () => {
    if (!prompt.trim()) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, targetModel }),
      });
      const data: AnalysisResult & { error?: string } = await res.json();
      if (data.error) throw new Error(data.error);

      const newVersion: PromptVersion = {
        id: generateId(),
        versionNumber: currentVersions.length + 1,
        prompt,
        analysis: data,
        createdAt: Date.now(),
      };

      const updated = [...currentVersions, newVersion];
      setCurrentVersions(updated);
      saveCurrentVersions(updated);
      setActiveVersionId(newVersion.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Check your API key.");
    } finally {
      setAnalyzing(false);
    }
  }, [prompt, targetModel, currentVersions]);

  const startNewSession = useCallback(() => {
    if (currentVersions.length === 0) return;
    const session: Session = {
      id: generateId(),
      name: sessionNameFromPrompt(currentVersions[0].prompt),
      versions: currentVersions,
      createdAt: currentVersions[0].createdAt,
      category: currentVersions[currentVersions.length - 1].analysis.category,
    };
    const updated = [...pastSessions, session];
    setPastSessions(updated);
    savePastSessions(updated);
    setCurrentVersions([]);
    saveCurrentVersions([]);
    setActiveVersionId(null);
    setComparingId(null);
    setPrompt("");
    textareaRef.current?.focus();
  }, [currentVersions, pastSessions]);

  const restoreSession = useCallback((session: Session) => {
    if (currentVersions.length > 0) {
      const archived: Session = {
        id: generateId(),
        name: sessionNameFromPrompt(currentVersions[0].prompt),
        versions: currentVersions,
        createdAt: currentVersions[0].createdAt,
        category: currentVersions[currentVersions.length - 1].analysis.category,
      };
      const withArchived = [...pastSessions.filter((s) => s.id !== session.id), archived];
      setPastSessions(withArchived);
      savePastSessions(withArchived);
    } else {
      const filtered = pastSessions.filter((s) => s.id !== session.id);
      setPastSessions(filtered);
      savePastSessions(filtered);
    }
    setCurrentVersions(session.versions);
    saveCurrentVersions(session.versions);
    const last = session.versions[session.versions.length - 1];
    setActiveVersionId(last.id);
    setPrompt(last.prompt);
    setComparingId(null);
  }, [currentVersions, pastSessions]);

  const clearAll = useCallback(() => {
    setCurrentVersions([]); saveCurrentVersions([]);
    setPastSessions([]); savePastSessions([]);
    setActiveVersionId(null); setComparingId(null); setPrompt("");
  }, []);

  const handleUseImproved = useCallback((improved: string) => {
    setPrompt(improved);
    textareaRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const showComparison = comparingId && activeVersion && comparingVersion && comparingId !== activeVersionId;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}>

      {/* Navbar */}
      <header
        className="accent-top-border sticky top-0 z-40 flex items-center justify-between px-6 py-3.5"
        style={{
          background: "rgba(7,7,13,0.85)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-3">
          <Logo size={34} />
          <div>
            <span
              className="text-base font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
            >
              PromptLens
            </span>
            <p className="text-[10px] leading-none mt-0.5" style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
              by Yaswanth Gummadi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={startNewSession}
            disabled={currentVersions.length === 0}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all disabled:opacity-25 disabled:cursor-not-allowed"
            style={{
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              fontFamily: "var(--font-body)",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--accent-border)";
              (e.currentTarget as HTMLElement).style.color = "var(--accent)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border-default)";
              (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
            }}
          >
            <Plus size={11} /> New Session
          </button>
          {(currentVersions.length > 0 || pastSessions.length > 0) && (
            <button
              onClick={clearAll}
              className="text-xs transition-colors"
              style={{ color: "var(--text-tertiary)" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#f87171"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--text-tertiary)"}
            >
              Clear all
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 relative z-10">

        {/* Left: Editor + Analysis */}
        <div className="space-y-5">

          {/* First-visit tagline */}
          {currentVersions.length === 0 && !analyzing && (
            <p
              className="text-sm text-center fade-up"
              style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-body)" }}
            >
              Paste any prompt. Get a score, framework analysis, and an AI-improved version in seconds.
            </p>
          )}

          {/* Prompt editor card */}
          <div
            className="rounded-2xl overflow-hidden fade-up"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}
          >
            {/* Card header */}
            <div
              className="flex items-center justify-between px-5 py-3.5"
              style={{ borderBottom: "1px solid var(--border-subtle)" }}
            >
              <span
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}
              >
                {currentVersions.length === 0
                  ? "Analyze with →"
                  : `Session · ${currentVersions.length} version${currentVersions.length > 1 ? "s" : ""}`}
              </span>
              <div className="flex items-center gap-2">
                {currentVersions.length > 0 && (
                  <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>for</span>
                )}
                <div className="relative">
                  <select
                    value={targetModel}
                    onChange={(e) => setTargetModel(e.target.value as TargetModel)}
                    className="appearance-none text-xs rounded-lg px-3 py-1.5 pr-7 transition-all cursor-pointer focus:outline-none"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border-default)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {(Object.entries(MODEL_LABELS) as [TargetModel, string][]).map(([k, v]) => (
                      <option key={k} value={k} style={{ background: "#070f24" }}>{v}</option>
                    ))}
                  </select>
                  <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-tertiary)" }} />
                </div>
              </div>
            </div>

            {/* Textarea */}
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Paste or write your prompt here…"
                rows={10}
                className="prompt-editor w-full bg-transparent px-5 py-5 text-sm resize-none leading-relaxed min-h-[220px]"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-mono)",
                  caretColor: "var(--accent)",
                }}
              />
              {/* Subtle left focus indicator */}
              <div
                className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full transition-all duration-300"
                style={{ background: prompt.length > 0 ? "var(--blue-bright)" : "transparent", opacity: 0.6 }}
              />
            </div>

            {/* Card footer */}
            <div
              className="flex items-center justify-between px-5 py-3.5"
              style={{ borderTop: "1px solid var(--border-subtle)" }}
            >
              <div className="space-y-1.5">
                <TokenBadge
                  tokenCount={liveTokenCount}
                  estimatedCostUSD={liveTokenCost}
                  contextWindowPercent={liveTokenPct}
                  targetModel={targetModel}
                  loading={tokenLoading}
                />
                <p className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>
                  <kbd>Ctrl+Enter</kbd> to analyze
                </p>
              </div>

              <button
                onClick={analyzePrompt}
                disabled={analyzing || !prompt.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-35 disabled:cursor-not-allowed"
                style={{
                  background: analyzing || !prompt.trim() ? "var(--bg-elevated)" : "var(--accent)",
                  color: analyzing || !prompt.trim() ? "var(--text-secondary)" : "#04091a",
                  fontFamily: "var(--font-display)",
                  letterSpacing: "0.01em",
                  boxShadow: analyzing || !prompt.trim() ? "none" : "0 0 28px rgba(245,166,35,0.35)",
                }}
              >
                {analyzing ? (
                  <><Loader2 size={13} className="animate-spin" /> Analyzing…</>
                ) : (
                  <><Zap size={13} /> {currentVersions.length === 0 ? "Analyze" : `Analyze v${currentVersions.length + 1}`}</>
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              className="rounded-xl px-4 py-3 text-sm fade-up"
              style={{
                background: "rgba(248,113,113,0.06)",
                border: "1px solid rgba(248,113,113,0.2)",
                color: "#fca5a5",
              }}
            >
              {error}
            </div>
          )}

          {/* Analysis result */}
          {activeVersion ? (
            <div className="fade-up-1">
              <AnalysisPanel
                analysis={activeVersion.analysis}
                targetModel={targetModel}
                versionNumber={activeVersion.versionNumber}
                onUseImproved={handleUseImproved}
              />
            </div>
          ) : !analyzing && (
            <div
              className="rounded-2xl p-16 text-center fade-up-2"
              style={{
                border: "1px dashed var(--border-default)",
                background: "transparent",
              }}
            >
<p className="text-sm mb-1" style={{ color: "var(--text-secondary)" }}>
                Enter a prompt above and click <strong style={{ color: "var(--accent)" }}>Analyze</strong>
              </p>
              <p className="text-xs" style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
                CO-STAR · RISEN · RTF · Token cost · Auto category
              </p>
            </div>
          )}
        </div>

        {/* Right: Sidebar */}
        <div className="lg:sticky lg:top-[4.5rem] lg:self-start space-y-5 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-thin pr-1">
          {currentVersions.length > 0 && (
            <VersionHistory
              versions={currentVersions}
              activeVersionId={activeVersionId}
              onSelect={(id) => {
                setActiveVersionId(id);
                const v = currentVersions.find((x) => x.id === id);
                if (v) setPrompt(v.prompt);
              }}
              onCompare={(id) => setComparingId((prev) => (prev === id ? null : id))}
              comparingId={comparingId}
            />
          )}
          <PastSessions sessions={pastSessions} onRestore={restoreSession} />
        </div>
      </main>

      {showComparison && (
        <VersionComparison
          versionA={comparingVersion!}
          versionB={activeVersion}
          onClose={() => setComparingId(null)}
        />
      )}
    </div>
  );
}
