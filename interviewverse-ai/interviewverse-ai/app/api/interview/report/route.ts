import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { aiComplete, safeParseJSON } from "@/lib/ai/provider";
import { buildReportSystemPrompt } from "@/lib/ai/prompts";

const schema = z.object({ interviewId: z.string().uuid() });

const DIMENSIONS = [
  "communication", "confidence", "grammar", "vocabulary",
  "technical_depth", "problem_solving", "leadership",
] as const;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { interviewId } = parsed.data;

  const service = createServiceClient();

  const { data: interview } = await service
    .from("interviews")
    .select("*")
    .eq("id", interviewId)
    .eq("user_id", user.id)
    .single();
  if (!interview) return NextResponse.json({ error: "Interview not found" }, { status: 404 });

  // Wait briefly for any in-flight async scoring to land, then pull everything.
  const { data: answers } = await service
    .from("answers")
    .select("id, transcript, question_id, questions(prompt), scores(*)")
    .eq("interview_id", interviewId)
    .order("created_at", { ascending: true });

  const scored = (answers ?? []).filter((a: any) => a.scores);
  if (scored.length === 0) {
    return NextResponse.json({ error: "No scored answers yet. Try again in a moment." }, { status: 425 });
  }

  const averages = Object.fromEntries(
    DIMENSIONS.map((dim) => [
      dim,
      round1(scored.reduce((sum: number, a: any) => sum + (a.scores[dim] ?? 0), 0) / scored.length),
    ])
  );
  const overallScore = round1(
    scored.reduce((sum: number, a: any) => sum + (a.scores.overall ?? 0), 0) / scored.length
  );
  const confidenceTimeline = scored.map((a: any, i: number) => ({
    questionIndex: i + 1,
    score: a.scores.confidence,
  }));

  const transcriptSummary = scored
    .map(
      (a: any, i: number) =>
        `Q${i + 1}: ${a.questions?.prompt ?? ""}\nA${i + 1}: ${a.transcript}\nScore: ${a.scores.overall}`
    )
    .join("\n\n");

  const raw = await aiComplete({
    provider: interview.ai_provider,
    system: buildReportSystemPrompt(),
    messages: [{ role: "user", content: transcriptSummary.slice(0, 12000) }],
    maxTokens: 1200,
    jsonMode: true,
  });

  const synthesis = safeParseJSON(raw, {
    strong_points: [] as string[],
    weak_points: [] as string[],
    missed_opportunities: [] as string[],
    improvement_plan: "",
    recommended_courses: [] as { title: string; reason: string }[],
    confidence_timeline_note: "",
  });

  const { data: report, error } = await service
    .from("reports")
    .upsert(
      {
        interview_id: interviewId,
        user_id: user.id,
        overall_score: overallScore,
        communication_avg: averages.communication,
        confidence_avg: averages.confidence,
        grammar_avg: averages.grammar,
        vocabulary_avg: averages.vocabulary,
        technical_depth_avg: averages.technical_depth,
        problem_solving_avg: averages.problem_solving,
        leadership_avg: averages.leadership,
        confidence_timeline: confidenceTimeline,
        strong_points: synthesis.strong_points,
        weak_points: synthesis.weak_points,
        missed_opportunities: synthesis.missed_opportunities,
        improvement_plan: synthesis.improvement_plan,
        recommended_courses: synthesis.recommended_courses,
      },
      { onConflict: "interview_id" }
    )
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await service.from("notifications").insert({
    user_id: user.id,
    type: "interview",
    title: "Your interview report is ready",
    body: `You scored ${overallScore}/100 on "${interview.title}".`,
    link: `/interview/${interviewId}/report`,
  });

  return NextResponse.json({ report });
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
