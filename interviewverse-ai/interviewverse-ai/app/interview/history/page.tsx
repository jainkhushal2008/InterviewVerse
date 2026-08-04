import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { scoreToColor } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Interview History" };

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: interviews } = await supabase
    .from("interviews")
    .select("id, title, category, style, status, created_at, reports(overall_score)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold tracking-tight mb-1">Interview History</h1>
      <p className="text-sm text-muted-foreground mb-8">Every practice session, in one place.</p>

      <div className="space-y-3">
        {!interviews?.length && <p className="text-sm text-muted-foreground">No interviews yet.</p>}
        {interviews?.map((iv: any) => (
          <Link
            key={iv.id}
            href={iv.status === "completed" ? `/interview/${iv.id}/report` : `/interview/${iv.id}/session`}
            className="flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-primary-500/40 transition-colors"
          >
            <div>
              <p className="font-medium text-sm">{iv.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{iv.category} · {new Date(iv.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-3">
              {iv.reports?.[0]?.overall_score != null ? (
                <span className={`text-sm font-semibold ${scoreToColor(iv.reports[0].overall_score)}`}>{iv.reports[0].overall_score}/100</span>
              ) : (
                <Badge variant={iv.status === "in_progress" ? "warning" : "secondary"}>{iv.status.replace("_", " ")}</Badge>
              )}
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
