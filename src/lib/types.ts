export type Framework = "CO-STAR" | "RISEN" | "RTF";
export type TargetModel = "claude-haiku-4-5" | "claude-sonnet-4-6" | "gpt-4o" | "gpt-4o-mini" | "gemini-1.5-pro";

export type PromptCategory =
  | "Coding"
  | "Creative Writing"
  | "Research & Analysis"
  | "Technical Docs"
  | "Data & SQL"
  | "Marketing & Copy"
  | "Conversational"
  | "General";

export const CATEGORY_COLORS: Record<PromptCategory, { bg: string; text: string; border: string }> = {
  "Coding":              { bg: "bg-blue-500/10",   text: "text-blue-400",   border: "border-blue-500/30" },
  "Creative Writing":    { bg: "bg-violet-500/10", text: "text-violet-400", border: "border-violet-500/30" },
  "Research & Analysis": { bg: "bg-cyan-500/10",   text: "text-cyan-400",   border: "border-cyan-500/30" },
  "Technical Docs":      { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/30" },
  "Data & SQL":          { bg: "bg-emerald-500/10",text: "text-emerald-400",border: "border-emerald-500/30" },
  "Marketing & Copy":    { bg: "bg-pink-500/10",   text: "text-pink-400",   border: "border-pink-500/30" },
  "Conversational":      { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/30" },
  "General":             { bg: "bg-gray-500/10",   text: "text-gray-400",   border: "border-gray-500/30" },
};

export interface FrameworkScore {
  framework: Framework;
  score: number;
  breakdown: Record<string, { score: number; feedback: string }>;
}

export interface AnalysisResult {
  isNsfw?: boolean;
  category: PromptCategory;
  overallScore: number;
  frameworks: FrameworkScore[];
  tokenCount: number;
  estimatedCostUSD: number;
  contextWindowPercent: number;
  strengths: string[];
  improvements: string[];
  tokenReductionTips: string[];
  improvedPrompt: string;
}

export interface PromptVersion {
  id: string;
  versionNumber: number;
  prompt: string;
  analysis: AnalysisResult;
  createdAt: number;
}

export interface Session {
  id: string;
  name: string;
  versions: PromptVersion[];
  createdAt: number;
  category: PromptCategory;
}

export const ALL_CATEGORIES: PromptCategory[] = [
  "Coding", "Creative Writing", "Research & Analysis", "Technical Docs",
  "Data & SQL", "Marketing & Copy", "Conversational", "General",
];

export const MODEL_CONTEXT_WINDOWS: Record<TargetModel, number> = {
  "claude-haiku-4-5": 200000,
  "claude-sonnet-4-6": 200000,
  "gpt-4o": 128000,
  "gpt-4o-mini": 128000,
  "gemini-1.5-pro": 1000000,
};

export const MODEL_COST_PER_1K_INPUT: Record<TargetModel, number> = {
  "claude-haiku-4-5": 0.0008,
  "claude-sonnet-4-6": 0.003,
  "gpt-4o": 0.005,
  "gpt-4o-mini": 0.00015,
  "gemini-1.5-pro": 0.00125,
};

export const MODEL_LABELS: Record<TargetModel, string> = {
  "claude-haiku-4-5": "Claude Haiku 4.5",
  "claude-sonnet-4-6": "Claude Sonnet 4.6",
  "gpt-4o": "GPT-4o",
  "gpt-4o-mini": "GPT-4o mini",
  "gemini-1.5-pro": "Gemini 1.5 Pro",
};
