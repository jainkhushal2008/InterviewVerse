import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const createInterviewSchema = z.object({
  title: z.string().min(3).max(120),
  category: z.string().min(2),
  company: z.string().optional(),
  college: z.string().optional(),
  role: z.string().optional(),
  difficulty: z.enum(["easy", "medium", "hard", "expert"]),
  language: z.string().default("English"),
  style: z.enum([
    "friendly", "professional", "strict", "aggressive", "technical",
    "hr", "panel", "rapid_fire", "case_study", "custom",
  ]),
  mode: z.enum(["text", "voice", "video"]).default("text"),
  plannedDurationMinutes: z.number().min(5).max(180),
  jobDescription: z.string().optional(),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
  extraNotes: z.string().max(2000).optional(),
  aiProvider: z.enum(["anthropic", "openai"]).default("anthropic"),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createInterviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const input = parsed.data;

  const { data: interview, error } = await supabase
    .from("interviews")
    .insert({
      user_id: user.id,
      title: input.title,
      category: input.category,
      company: input.company || null,
      college: input.college || null,
      role: input.role || null,
      difficulty: input.difficulty,
      language: input.language,
      style: input.style,
      mode: input.mode,
      planned_duration_minutes: input.plannedDurationMinutes,
      job_description: input.jobDescription || null,
      linkedin_url: input.linkedinUrl || null,
      portfolio_url: input.portfolioUrl || null,
      extra_notes: input.extraNotes || null,
      ai_provider: input.aiProvider,
      status: "draft",
    })
    .select()
    .single();

  if (error) {
    // Quota-exceeded errors bubble up from the DB trigger with a friendly message
    return NextResponse.json({ error: error.message }, { status: 409 });
  }

  await supabase.from("activity_logs").insert({
    user_id: user.id,
    action: "interview_created",
    metadata: { interview_id: interview.id, category: input.category },
  });

  return NextResponse.json({ interview });
}
