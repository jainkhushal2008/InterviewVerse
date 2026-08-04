import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy } from "lucide-react";

export const metadata = { title: "Leaderboard" };

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: rows } = await supabase
    .from("v_leaderboard_global")
    .select("*")
    .order("rank", { ascending: true })
    .limit(50);

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
        <Trophy className="h-6 w-6 text-warning" /> Global Leaderboard
      </h1>
      <p className="text-sm text-muted-foreground mb-8">Ranked by XP earned across all practice sessions.</p>

      <Card>
        <CardContent className="p-0 divide-y divide-border">
          {!rows?.length && <p className="text-sm text-muted-foreground p-6">No ranked candidates yet — be the first!</p>}
          {rows?.map((r: any) => (
            <div key={r.user_id} className={`flex items-center justify-between px-5 py-3.5 ${r.user_id === user.id ? "bg-primary-50 dark:bg-primary-500/10" : ""}`}>
              <div className="flex items-center gap-4">
                <span className="w-6 text-sm font-semibold text-muted-foreground">{r.rank}</span>
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center text-white text-xs font-semibold">
                  {(r.full_name ?? "U").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{r.full_name ?? "Anonymous Candidate"}</p>
                  <p className="text-xs text-muted-foreground">{r.college || r.country || ""}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{r.xp} XP</p>
                <p className="text-xs text-muted-foreground">Lvl {r.level} · {r.total_interviews} interviews</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
