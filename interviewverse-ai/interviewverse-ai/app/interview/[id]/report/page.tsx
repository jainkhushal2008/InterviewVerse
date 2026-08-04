import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { scoreToColor, scoreToLabel } from "@/lib/utils";
import Link from "next/link";
import { CheckCircle2, XCircle, Lightbulb, Download, RotateCcw } from "lucide-react";
import { ReportGenerator } from "@/components/interview/report-generator";

const DIMENSION_LABELS: Record<string, string> = {
  communication_avg: "Communication",
  confidence_avg: "Confidence",
  grammar_avg: "Grammar",
  vocabulary_avg: "Vocabulary",
  technical_depth_avg: "Technical Depth",
  problem_solving_avg: "Problem Solving",
  leadership_avg: "Leadership",
};

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: interview } = await supabase.from("interviews").select("*").eq("id", id).eq("user_id", user.id).single();
  if (!interview) redirect("/dashboard");

  const { data: report } = await supabase.from("reports").select("*").eq("interview_id", id).maybeSingle();

  if (!report) {
    return <ReportGenerator interviewId={id} />;
  }

  return (
    <div className="min-h-screen bg-secondary/20">
      <div className="container max-w-4xl py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs text-muted-foreground">{interview.category} · {interview.role || "General"}</p>
            <h1 className="text-2xl font-bold tracking-tight">{interview.title}</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> PDF</Button>
            <Button asChild variant="gradient" size="sm">
              <Link href="/interview/new"><RotateCcw className="h-4 w-4" /> Practice Again</Link>
            </Button>
          </div>
        </div>

        <Card className="mb-6 overflow-hidden">
          <div className="bg-gradient-to-br from-primary-700 to-purple-800 p-8 text-center text-white">
            <p className="text-sm text-primary-100 mb-2">Overall Score</p>
            <p className="text-6xl font-bold">{report.overall_score}<span className="text-2xl text-primary-200">/100</span></p>
            <p className="mt-2 text-sm font-medium text-primary-100">{scoreToLabel(report.overall_score)}</p>
          </div>
        </Card>

        <Card className="mb-6">
          <CardHeader><CardTitle>Score Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(DIMENSION_LABELS).map(([key, label]) => {
              const value = (report as any)[key] ?? 0;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium">{label}</span>
                    <span className={scoreToColor(value)}>{value}/100</span>
                  </div>
                  <Progress value={value} />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Strong Points</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {(report.strong_points ?? []).map((p: string, i: number) => <li key={i}>• {p}</li>)}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><XCircle className="h-4 w-4 text-destructive" /> Weak Points</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {(report.weak_points ?? []).map((p: string, i: number) => <li key={i}>• {p}</li>)}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Lightbulb className="h-4 w-4 text-warning" /> Missed Opportunities</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {(report.missed_opportunities ?? []).map((p: string, i: number) => <li key={i}>• {p}</li>)}
            </ul>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader><CardTitle className="text-base">Your Improvement Plan</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">{report.improvement_plan}</p>
          </CardContent>
        </Card>

        {!!(report.recommended_courses as any[])?.length && (
          <Card>
            <CardHeader><CardTitle className="text-base">Recommended Next Steps</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {(report.recommended_courses as any[]).map((c, i) => (
                <div key={i} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-medium">{c.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
