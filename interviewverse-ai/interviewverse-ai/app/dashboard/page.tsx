import Link from "next/link";
import { Flame, TrendingUp, Award, Plus, ArrowRight, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { scoreToColor } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: summary } = await supabase.from("v_dashboard_summary").select("*").eq("user_id", user!.id).single();
  const { data: recentInterviews } = await supabase
    .from("interviews")
    .select("id, title, category, status, created_at, reports(overall_score)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: resumeStatus } = await supabase
    .from("resume_uploads")
    .select("ats_score, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const stats = [
    { label: "Current Streak", value: `${summary?.current_streak ?? 0} days`, icon: Flame, color: "text-orange-500" },
    { label: "Total Interviews", value: summary?.total_interviews ?? 0, icon: TrendingUp, color: "text-primary-500" },
    { label: "Average Score", value: summary?.average_score ? `${summary.average_score}/100` : "—", icon: Award, color: "text-success" },
  ];

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back{summary?.full_name ? `, ${summary.full_name.split(" ")[0]}` : ""}</h1>
          <p className="text-sm text-muted-foreground mt-1">Here's how your prep is going.</p>
        </div>
        <Button asChild variant="gradient">
          <Link href="/interview/new"><Plus className="h-4 w-4" /> New Interview</Link>
        </Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </div>
              <div className={`h-10 w-10 rounded-xl bg-secondary flex items-center justify-center ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Practice</CardTitle>
            <Link href="/interview/history" className="text-xs text-primary-500 font-medium hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {!recentInterviews?.length && (
              <EmptyState
                title="No interviews yet"
                desc="Your first mock interview takes about 2 minutes to set up."
                cta="Start your first interview"
                href="/interview/new"
              />
            )}
            {recentInterviews?.map((iv: any) => (
              <Link
                key={iv.id}
                href={iv.status === "completed" ? `/interview/${iv.id}/report` : `/interview/${iv.id}/session`}
                className="flex items-center justify-between rounded-xl border border-border p-4 hover:border-primary-500/40 transition-colors"
              >
                <div>
                  <p className="font-medium text-sm">{iv.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{iv.category}</p>
                </div>
                <div className="flex items-center gap-3">
                  {iv.reports?.[0]?.overall_score != null ? (
                    <span className={`text-sm font-semibold ${scoreToColor(iv.reports[0].overall_score)}`}>
                      {iv.reports[0].overall_score}/100
                    </span>
                  ) : (
                    <Badge variant={iv.status === "in_progress" ? "warning" : "secondary"}>{iv.status.replace("_", " ")}</Badge>
                  )}
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Resume Status</CardTitle></CardHeader>
            <CardContent>
              {resumeStatus ? (
                <div>
                  <p className="text-3xl font-bold">{resumeStatus.ats_score}<span className="text-sm text-muted-foreground">/100</span></p>
                  <p className="text-xs text-muted-foreground mt-1">ATS Score · last analyzed</p>
                  <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                    <Link href="/resume">Re-analyze</Link>
                  </Button>
                </div>
              ) : (
                <EmptyState compact title="No resume analyzed" desc="Upload your resume to get an ATS score." cta="Analyze resume" href="/resume" icon={FileText} />
              )}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary-600 to-purple-700 border-0 text-white">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-1">Talk to your AI Coach</h3>
              <p className="text-xs text-primary-100 mb-4">Get help with negotiation, resume wording, or a surprise mock round.</p>
              <Button asChild size="sm" className="bg-white text-primary-700 hover:bg-white/90 w-full">
                <Link href="/coach">Open Coach</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  title, desc, cta, href, compact, icon: Icon = Plus,
}: { title: string; desc: string; cta: string; href: string; compact?: boolean; icon?: any }) {
  return (
    <div className={`text-center ${compact ? "py-6" : "py-12"}`}>
      <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="font-medium text-sm">{title}</p>
      <p className="text-xs text-muted-foreground mt-1 mb-4 max-w-xs mx-auto">{desc}</p>
      <Button asChild size="sm" variant="gradient">
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}
