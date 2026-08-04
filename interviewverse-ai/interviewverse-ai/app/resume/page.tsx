"use client";

import { useState } from "react";
import { Upload, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (!file) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jd);
    formData.append("provider", "anthropic");

    const res = await fetch("/api/resume/analyze", { method: "POST", body: formData });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Analysis failed");
    setResult(data.analysis);
  }

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold tracking-tight mb-1">Resume Analyzer</h1>
      <p className="text-sm text-muted-foreground mb-8">Upload a PDF resume for an ATS score, keyword gaps, and rewrite suggestions.</p>

      <Card className="mb-6">
        <CardContent className="p-6 space-y-4">
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-10 cursor-pointer hover:border-primary-500/40 transition-colors">
            <Upload className="h-6 w-6 text-muted-foreground" />
            <span className="text-sm font-medium">{file ? file.name : "Click to upload your resume (PDF)"}</span>
            <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          <Textarea placeholder="Paste target job description (optional, improves accuracy)" value={jd} onChange={(e) => setJd(e.target.value)} />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button variant="gradient" className="w-full" onClick={handleAnalyze} disabled={!file || loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            Analyze Resume
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-xs text-muted-foreground mb-2">ATS Score</p>
              <p className="text-5xl font-bold">{result.ats_score}<span className="text-lg text-muted-foreground">/100</span></p>
              <Progress value={result.ats_score} className="mt-4" />
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Keywords Found</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {result.keywords_found?.map((k: string) => (
                  <span key={k} className="rounded-full bg-success/10 text-success text-xs px-2.5 py-1">{k}</span>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Missing Keywords</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {result.keywords_missing?.map((k: string) => (
                  <span key={k} className="rounded-full bg-destructive/10 text-destructive text-xs px-2.5 py-1">{k}</span>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Achievements & Projects</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{result.achievements_feedback}</p>
              <p>{result.projects_feedback}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
