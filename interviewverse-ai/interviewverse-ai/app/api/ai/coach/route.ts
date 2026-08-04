import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { aiComplete } from "@/lib/ai/provider";
import { buildCoachSystemPrompt } from "@/lib/ai/prompts";

const schema = z.object({
  sessionId: z.string().uuid().optional(),
  mode: z.enum(["general", "resume", "linkedin", "salary", "mock_hr", "mock_manager", "mock_ceo"]).default("general"),
  message: z.string().min(1).max(4000),
  provider: z.enum(["anthropic", "openai"]).default("anthropic"),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { sessionId, mode, message, provider } = parsed.data;

  let session;
  if (sessionId) {
    const { data } = await supabase.from("coach_sessions").select("*").eq("id", sessionId).eq("user_id", user.id).single();
    session = data;
  }
  if (!session) {
    const { data } = await supabase
      .from("coach_sessions")
      .insert({ user_id: user.id, mode, title: message.slice(0, 60), messages: [] })
      .select()
      .single();
    session = data;
  }

  const priorMessages = (session?.messages ?? []) as { role: "user" | "assistant"; content: string }[];

  const reply = await aiComplete({
    provider,
    system: buildCoachSystemPrompt(mode),
    messages: [...priorMessages, { role: "user", content: message }],
    maxTokens: 1000,
  });

  const updatedMessages = [
    ...priorMessages,
    { role: "user", content: message, created_at: new Date().toISOString() },
    { role: "assistant", content: reply, created_at: new Date().toISOString() },
  ];

  await supabase.from("coach_sessions").update({ messages: updatedMessages }).eq("id", session.id);

  return NextResponse.json({ reply, sessionId: session.id });
}
