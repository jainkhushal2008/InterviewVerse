import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { aiComplete, safeParseJSON, type ChatMessage } from "@/lib/ai/provider";
import { buildInterviewerSystemPrompt, buildScoringSystemPrompt } from "@/lib/ai/prompts";

const messageSchema = z.object({
  interviewId: z.string().uuid(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() })),
  candidateAnswer: z.string().min(1).max(6000).optional(), // omitted on the very first call
  currentQuestionId: z.string().uuid().optional(), // the question the candidateAnswer is responding to
  isFinalTurn: z.boolean().default(false),
});

const MAX_TURNS_HINT = 10; // soft guide for the model on when to consider wrapping up

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const parsed = messageSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { interviewId, history, candidateAnswer, currentQuestionId, isFinalTurn } = parsed.data;

  const { data: interview, error: interviewErr } = await supabase
    .from("interviews")
    .select("*")
    .eq("id", interviewId)
    .eq("user_id", user.id)
    .single();

  if (interviewErr || !interview) {
    return NextResponse.json({ error: "Interview not found" }, { status: 404 });
  }

  const service = createServiceClient();

  // Persist the candidate's answer to the previous question, if any, and
  // kick off async scoring (fire-and-forget from the client's perspective,
  // but awaited here so the report has data by the time the interview ends).
  if (candidateAnswer && currentQuestionId) {
    const { data: answerRow } = await service
      .from("answers")
      .insert({
        interview_id: interviewId,
        question_id: currentQuestionId,
        user_id: user.id,
        transcript: candidateAnswer,
        words_per_minute: estimateWpm(candidateAnswer),
        filler_word_count: countFillers(candidateAnswer),
      })
      .select()
      .single();

    if (answerRow) {
      scoreAnswerAsync(service, answerRow.id, currentQuestionId, candidateAnswer, interview.ai_provider);
    }
  }

  if (interview.status === "draft") {
    await service.from("interviews").update({ status: "in_progress", started_at: new Date().toISOString() }).eq("id", interviewId);
  }

  const system = buildInterviewerSystemPrompt({
    title: interview.title,
    category: interview.category,
    company: interview.company,
    role: interview.role,
    difficulty: interview.difficulty,
    language: interview.language,
    style: interview.style,
    jobDescription: interview.job_description,
    extraNotes: interview.extra_notes,
  });

  const turnCount = history.filter((h) => h.role === "assistant").length;
  const messages: ChatMessage[] = [
    ...history,
    ...(candidateAnswer ? [{ role: "user" as const, content: candidateAnswer }] : []),
  ];

  const closingInstruction =
    isFinalTurn || turnCount >= MAX_TURNS_HINT
      ? "\n\nThis is the final turn. Close the interview warmly now instead of asking another question."
      : "";

  const aiText = await aiComplete({
    provider: interview.ai_provider as "anthropic" | "openai",
    system: system + closingInstruction,
    messages: messages.length ? messages : [{ role: "user", content: "Begin the interview." }],
    maxTokens: 500,
  });

  let newQuestionId: string | null = null;
  const isClosing = isFinalTurn || turnCount >= MAX_TURNS_HINT;

  if (!isClosing) {
    const { data: q } = await service
      .from("questions")
      .insert({
        interview_id: interviewId,
        type: inferQuestionType(interview.style),
        difficulty: interview.difficulty,
        prompt: aiText,
        order_index: turnCount + 1,
        is_global: false,
      })
      .select()
      .single();
    newQuestionId = q?.id ?? null;
  } else {
    await service
      .from("interviews")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", interviewId);
  }

  return NextResponse.json({
    message: aiText,
    questionId: newQuestionId,
    isClosing,
  });
}

function estimateWpm(text: string) {
  const words = text.trim().split(/\s+/).length;
  // Rough estimate assuming ~30s average response time when not tracked client-side
  return Math.round(words / 0.5);
}

function countFillers(text: string) {
  const fillers = ["um", "uh", "like", "you know", "basically", "actually", "i mean"];
  const lower = text.toLowerCase();
  return fillers.reduce((count, f) => count + (lower.split(f).length - 1), 0);
}

function inferQuestionType(style: string) {
  const map: Record<string, string> = {
    technical: "technical",
    hr: "hr",
    case_study: "case_study",
    rapid_fire: "situational",
  };
  return map[style] ?? "behavioral";
}

async function scoreAnswerAsync(
  service: ReturnType<typeof createServiceClient>,
  answerId: string,
  questionId: string,
  answerText: string,
  provider: string
) {
  try {
    const { data: question } = await service.from("questions").select("prompt").eq("id", questionId).single();
    const raw = await aiComplete({
      provider: provider as "anthropic" | "openai",
      system: buildScoringSystemPrompt(),
      messages: [
        {
          role: "user",
          content: `Question: ${question?.prompt ?? "N/A"}\n\nCandidate's answer: ${answerText}`,
        },
      ],
      maxTokens: 900,
      jsonMode: true,
    });

    const parsedScore = safeParseJSON(raw, {
      communication: 70, confidence: 70, grammar: 70, vocabulary: 70,
      technical_depth: 70, problem_solving: 70, leadership: 60, overall: 70,
      strengths: [], weaknesses: [], missed_opportunities: [], better_sample_answer: "",
    });

    await service.from("scores").insert({
      answer_id: answerId,
      communication: parsedScore.communication,
      confidence: parsedScore.confidence,
      grammar: parsedScore.grammar,
      vocabulary: parsedScore.vocabulary,
      technical_depth: parsedScore.technical_depth,
      problem_solving: parsedScore.problem_solving,
      leadership: parsedScore.leadership,
      overall: parsedScore.overall,
      strengths: parsedScore.strengths,
      weaknesses: parsedScore.weaknesses,
      missed_opportunities: parsedScore.missed_opportunities,
      better_sample_answer: parsedScore.better_sample_answer,
      raw_ai_response: parsedScore,
    });
  } catch (err) {
    console.error("Scoring failed for answer", answerId, err);
  }
}
