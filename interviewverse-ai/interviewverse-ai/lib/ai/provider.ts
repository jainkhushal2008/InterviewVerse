import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

export type AIProvider = "anthropic" | "openai";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface CompleteOptions {
  provider: AIProvider;
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
  jsonMode?: boolean;
}

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

/**
 * Unified completion call across providers. Used by every AI feature:
 * question generation, follow-up logic, scoring, resume analysis, AI coach.
 */
export async function aiComplete({
  provider,
  system,
  messages,
  maxTokens = 1500,
  jsonMode = false,
}: CompleteOptions): Promise<string> {
  const effectiveProvider = resolveProvider(provider);

  if (effectiveProvider === "anthropic") {
    if (!anthropic) throw new Error("ANTHROPIC_API_KEY is not configured");
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      system: jsonMode ? `${system}\n\nRespond with ONLY valid JSON. No markdown, no preamble.` : system,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });
    const textBlock = response.content.find((b) => b.type === "text");
    return textBlock && "text" in textBlock ? textBlock.text : "";
  }

  if (!openai) throw new Error("OPENAI_API_KEY is not configured");
  const completion = await openai.chat.completions.create({
    model: "gpt-4.1",
    max_tokens: maxTokens,
    response_format: jsonMode ? { type: "json_object" } : undefined,
    messages: [
      { role: "system", content: system },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
  });
  return completion.choices[0]?.message?.content ?? "";
}

/** Falls back to whichever provider actually has a configured key. */
function resolveProvider(requested: AIProvider): AIProvider {
  if (requested === "anthropic" && anthropic) return "anthropic";
  if (requested === "openai" && openai) return "openai";
  if (anthropic) return "anthropic";
  if (openai) return "openai";
  throw new Error("No AI provider configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY.");
}

export function safeParseJSON<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json\n?|```/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}
