import { PromptCategory } from "@/lib/types";

const CATEGORY_CONFIG: Record<PromptCategory, { color: string; bg: string; border: string; icon: string }> = {
  "Coding":              { color: "#93c5fd", bg: "rgba(147,197,253,0.08)", border: "rgba(147,197,253,0.2)", icon: "⌨" },
  "Creative Writing":    { color: "#c4b5fd", bg: "rgba(196,181,253,0.08)", border: "rgba(196,181,253,0.2)", icon: "✦" },
  "Research & Analysis": { color: "#67e8f9", bg: "rgba(103,232,249,0.08)", border: "rgba(103,232,249,0.2)", icon: "◎" },
  "Technical Docs":      { color: "#f5a623", bg: "rgba(245,166,35,0.08)",  border: "rgba(245,166,35,0.2)",  icon: "⊟" },
  "Data & SQL":          { color: "#6ee7b7", bg: "rgba(110,231,183,0.08)", border: "rgba(110,231,183,0.2)", icon: "⋮" },
  "Marketing & Copy":    { color: "#f9a8d4", bg: "rgba(249,168,212,0.08)", border: "rgba(249,168,212,0.2)", icon: "◈" },
  "Conversational":      { color: "#fde68a", bg: "rgba(253,230,138,0.08)", border: "rgba(253,230,138,0.2)", icon: "◌" },
  "General":             { color: "#94a3b8", bg: "rgba(148,163,184,0.08)", border: "rgba(148,163,184,0.2)", icon: "·" },
};

interface Props {
  category: PromptCategory;
  size?: "sm" | "md";
}

export default function CategoryBadge({ category, size = "md" }: Props) {
  const cfg = CATEGORY_CONFIG[category];
  return (
    <span className="inline-flex items-center gap-1 rounded-full font-medium"
      style={{
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        fontSize: size === "sm" ? "10px" : "11px",
        padding: size === "sm" ? "2px 8px" : "3px 10px",
        fontFamily: "var(--font-body)",
        letterSpacing: "0.01em",
      }}>
      <span style={{ fontSize: size === "sm" ? "9px" : "10px" }}>{cfg.icon}</span>
      {category}
    </span>
  );
}
