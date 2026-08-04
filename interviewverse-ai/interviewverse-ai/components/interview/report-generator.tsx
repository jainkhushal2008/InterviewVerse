"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function ReportGenerator({ interviewId }: { interviewId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("Analyzing your answers...");

  useEffect(() => {
    let cancelled = false;

    async function generate(attempt = 0) {
      const res = await fetch("/api/interview/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interviewId }),
      });

      if (res.status === 425 && attempt < 5) {
        // Scoring still in flight — brief retry backoff
        setStatus("Finishing up scoring your last few answers...");
        setTimeout(() => !cancelled && generate(attempt + 1), 2000);
        return;
      }

      if (res.ok) {
        if (!cancelled) router.refresh();
        return;
      }

      if (!cancelled) setStatus("Something went wrong generating your report. Please try again.");
    }

    void generate();
    return () => {
      cancelled = true;
    };
  }, [interviewId, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      <p className="text-sm text-muted-foreground max-w-xs">{status}</p>
    </div>
  );
}
