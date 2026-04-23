import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { MODEL_CONTEXT_WINDOWS, MODEL_COST_PER_1K_INPUT, type TargetModel } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { prompt, targetModel } = (await req.json()) as {
      prompt: string;
      targetModel: TargetModel;
    };

    if (!prompt) return NextResponse.json({ tokenCount: 0, estimatedCostUSD: 0, contextWindowPercent: 0 });

    const result = await anthropic.messages.countTokens({
      model: "claude-haiku-4-5-20251001",
      messages: [{ role: "user", content: prompt }],
    });

    const tokenCount = result.input_tokens;
    const contextWindow = MODEL_CONTEXT_WINDOWS[targetModel];
    const costPer1k = MODEL_COST_PER_1K_INPUT[targetModel];
    const estimatedCostUSD = (tokenCount / 1000) * costPer1k;
    const contextWindowPercent = Math.round((tokenCount / contextWindow) * 100 * 10) / 10;

    return NextResponse.json({ tokenCount, estimatedCostUSD, contextWindowPercent });
  } catch (error) {
    console.error("Token count error:", error);
    return NextResponse.json({ error: "Token count failed" }, { status: 500 });
  }
}
