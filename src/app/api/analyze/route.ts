import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { ANALYSIS_SYSTEM_PROMPT } from "@/lib/analysis-prompt";
import { MODEL_CONTEXT_WINDOWS, MODEL_COST_PER_1K_INPUT, type TargetModel } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { prompt, targetModel } = (await req.json()) as {
      prompt: string;
      targetModel: TargetModel;
    };

    if (!prompt || prompt.trim().length === 0) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      system: [
        {
          type: "text",
          text: ANALYSIS_SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content: `Analyze this prompt:\n\n<prompt>\n${prompt}\n</prompt>`,
        },
      ],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text : "";

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Could not parse analysis response");
      parsed = JSON.parse(jsonMatch[0]);
    }

    const inputTokens = message.usage.input_tokens;
    const contextWindow = MODEL_CONTEXT_WINDOWS[targetModel];
    const costPer1k = MODEL_COST_PER_1K_INPUT[targetModel];
    const estimatedCostUSD = (inputTokens / 1000) * costPer1k;
    const contextWindowPercent = Math.round((inputTokens / contextWindow) * 100 * 10) / 10;

    return NextResponse.json({
      ...parsed,
      tokenCount: inputTokens,
      estimatedCostUSD,
      contextWindowPercent,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
