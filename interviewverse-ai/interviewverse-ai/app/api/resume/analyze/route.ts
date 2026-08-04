import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { aiComplete, safeParseJSON } from "@/lib/ai/provider";
import { buildResumeAnalysisPrompt } from "@/lib/ai/prompts";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("resume") as File | null;
  const jobDescription = (formData.get("jobDescription") as string) || "";
  const provider = ((formData.get("provider") as string) || "anthropic") as "anthropic" | "openai";

  if (!file) return NextResponse.json({ error: "No resume file provided" }, { status: 400 });
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Only PDF resumes are supported" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Upload to private storage bucket under the user's folder
  const path = `${user.id}/${Date.now()}-${file.name}`;
  const { error: uploadError } = await supabase.storage.from("resumes").upload(path, buffer, {
    contentType: "application/pdf",
    upsert: false,
  });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  // Extract text
  const pdfParse = (await import("pdf-parse")).default;
  const parsed = await pdfParse(buffer);
  const resumeText = parsed.text.slice(0, 15000);

  const raw = await aiComplete({
    provider,
    system: buildResumeAnalysisPrompt(),
    messages: [
      {
        role: "user",
        content: `Resume text:\n${resumeText}\n\n${
          jobDescription ? `Target job description:\n${jobDescription}` : "No specific job description provided — evaluate generally."
        }`,
      },
    ],
    maxTokens: 1500,
    jsonMode: true,
  });

  const analysis = safeParseJSON(raw, {
    ats_score: 60,
    keywords_found: [] as string[],
    keywords_missing: [] as string[],
    grammar_issues: [] as { issue: string; suggestion: string }[],
    formatting_issues: [] as { issue: string; suggestion: string }[],
    achievements_feedback: "",
    projects_feedback: "",
    overall_summary: "",
  });

  const { data: fileUrlData } = supabase.storage.from("resumes").getPublicUrl(path);

  const { data: record, error } = await supabase
    .from("resume_uploads")
    .insert({
      user_id: user.id,
      file_url: fileUrlData.publicUrl,
      file_name: file.name,
      ats_score: analysis.ats_score,
      keywords_found: analysis.keywords_found,
      keywords_missing: analysis.keywords_missing,
      grammar_issues: analysis.grammar_issues,
      formatting_issues: analysis.formatting_issues,
      achievements_feedback: analysis.achievements_feedback,
      projects_feedback: analysis.projects_feedback,
      raw_ai_response: analysis,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ analysis: record });
}
