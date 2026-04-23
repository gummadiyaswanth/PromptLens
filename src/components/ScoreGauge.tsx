"use client";

interface Props {
  score: number;
  size?: "sm" | "lg";
  label?: string;
}

function scoreToColor(score: number): string {
  if (score >= 7.5) return "#f5a623";   // gold — excellent
  if (score >= 5.5) return "#60a5fa";   // bright blue — good
  if (score >= 3.5) return "#f97316";   // orange — fair
  return "#f87171";                      // red — poor
}

function scoreToLabel(score: number): string {
  if (score >= 8)   return "Excellent";
  if (score >= 6.5) return "Good";
  if (score >= 5)   return "Fair";
  if (score >= 3)   return "Weak";
  return "Poor";
}

export default function ScoreGauge({ score, size = "lg", label }: Props) {
  const pct = (score / 10) * 100;

  /* ── Small variant ── */
  if (size === "sm") {
    const r = 18, stroke = 3;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    const dim = (r + stroke) * 2;
    const color = scoreToColor(score);

    return (
      <div className="flex flex-col items-center gap-0.5">
        <div className="relative" style={{ width: dim, height: dim }}>
          <svg width={dim} height={dim} className="-rotate-90">
            <circle cx={dim/2} cy={dim/2} r={r} fill="none"
              stroke="rgba(96,165,250,0.08)" strokeWidth={stroke} />
            <circle cx={dim/2} cy={dim/2} r={r} fill="none"
              stroke={color} strokeWidth={stroke}
              strokeDasharray={circ} strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1)" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-semibold"
              style={{ color, fontFamily: "var(--font-mono)" }}>
              {score.toFixed(1)}
            </span>
          </div>
        </div>
        {label && <span className="text-[9px]" style={{ color: "var(--text-tertiary)" }}>{label}</span>}
      </div>
    );
  }

  /* ── Large — precision instrument dial ── */
  const r = 52, stroke = 7;
  const circ = 2 * Math.PI * r;
  const dim = (r + stroke + 14) * 2;
  const cx = dim / 2, cy = dim / 2;
  const color = scoreToColor(score);

  /* 270° arc: starts at 225° left of top (-225°), sweeps clockwise */
  const arcStart = -225 * (Math.PI / 180);
  const arcSweep = 270 * (Math.PI / 180);
  const arcLen   = (270 / 360) * circ;
  const arcGap   = circ - arcLen;

  /* Tick marks — 11 ticks spanning the 270° arc */
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const angleDeg = (i / 10) * 270 - 225;
    const rad = angleDeg * (Math.PI / 180);
    const outerR = r + stroke + 8;
    const innerR = r + stroke + 3;
    return {
      x1: cx + innerR * Math.cos(rad),
      y1: cy + innerR * Math.sin(rad),
      x2: cx + outerR * Math.cos(rad),
      y2: cy + outerR * Math.sin(rad),
      major: i % 5 === 0,
      lit: i <= Math.round(score),
    };
  });

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90">
          {/* Track */}
          <circle cx={cx} cy={cy} r={r} fill="none"
            stroke="rgba(96,165,250,0.07)" strokeWidth={stroke}
            strokeDasharray={`${arcLen} ${arcGap}`}
            strokeDashoffset={arcGap / 2}
            strokeLinecap="round"
          />
          {/* Value arc */}
          <circle cx={cx} cy={cy} r={r} fill="none"
            stroke={color} strokeWidth={stroke}
            strokeDasharray={`${(pct / 100) * arcLen} ${circ}`}
            strokeDashoffset={arcGap / 2}
            strokeLinecap="round"
            style={{
              transition: "stroke-dasharray 0.85s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease",
              filter: `drop-shadow(0 0 10px ${color}66)`,
            }}
          />
          {/* Ticks */}
          {ticks.map((t, i) => (
            <line key={i}
              x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
              stroke={t.lit ? color : "rgba(96,165,250,0.12)"}
              strokeWidth={t.major ? 1.5 : 0.8}
              strokeLinecap="round"
              opacity={t.major ? 0.75 : 0.4}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-bold leading-none"
            style={{
              color,
              fontSize: "1.75rem",
              fontFamily: "var(--font-mono)",
              letterSpacing: "-0.04em",
              textShadow: `0 0 24px ${color}55`,
            }}
          >
            {score.toFixed(1)}
          </span>
          <span className="text-xs mt-0.5" style={{ color: "var(--text-tertiary)", fontFamily: "var(--font-mono)" }}>
            / 10
          </span>
        </div>
      </div>
      <span className="text-sm font-semibold tracking-wide"
        style={{ color, fontFamily: "var(--font-display)" }}>
        {scoreToLabel(score)}
      </span>
      {label && <span className="text-xs text-center" style={{ color: "var(--text-tertiary)" }}>{label}</span>}
    </div>
  );
}
