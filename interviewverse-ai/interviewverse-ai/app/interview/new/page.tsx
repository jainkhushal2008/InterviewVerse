"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

const CATEGORIES = [
  "Software Engineering", "Product Management", "Finance", "Consulting", "Marketing", "Sales",
  "Data Science", "HR", "Operations", "Healthcare", "Government Jobs", "College Interviews",
  "MBA", "Medical", "Engineering", "Law", "Visa Interviews", "UPSC", "IAS", "SSC", "Banking",
  "Study Abroad", "Scholarships", "Military", "Startup Pitch", "Investor Pitch", "Podcast Guest",
  "Public Speaking", "Group Discussion", "Mock Viva", "School Admissions", "Custom",
];
const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;
const LANGUAGES = ["English", "Hindi", "Hinglish", "Spanish", "French", "German", "Chinese", "Japanese"];
const DURATIONS = [10, 20, 30, 45, 60];
const STYLES = [
  "friendly", "professional", "strict", "aggressive", "technical",
  "hr", "panel", "rapid_fire", "case_study", "custom",
] as const;

export default function NewInterviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "", category: CATEGORIES[0], company: "", college: "", role: "",
    difficulty: "medium" as (typeof DIFFICULTIES)[number],
    language: "English", plannedDurationMinutes: 20,
    style: "professional" as (typeof STYLES)[number],
    jobDescription: "", linkedinUrl: "", portfolioUrl: "", extraNotes: "",
    aiProvider: "anthropic" as "anthropic" | "openai",
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/interview/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not create interview. Check your inputs.");
      return;
    }
    router.push(`/interview/${data.interview.id}/session`);
  }

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Create a new interview</h1>
        <p className="text-sm text-muted-foreground mt-1">The more context you give, the sharper the AI's questions.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="title">Interview Title</Label>
              <Input id="title" required placeholder="e.g. Backend Engineer @ Product Startup" value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select id="category" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={form.category} onChange={(e) => set("category", e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Role</Label>
                <Input id="role" placeholder="e.g. SDE-1, Marketing Analyst" value={form.role} onChange={(e) => set("role", e.target.value)} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="company">Company</Label>
                <Input id="company" placeholder="Optional" value={form.company} onChange={(e) => set("company", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="college">College</Label>
                <Input id="college" placeholder="Optional (for admissions interviews)" value={form.college} onChange={(e) => set("college", e.target.value)} />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Difficulty</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm capitalize" value={form.difficulty} onChange={(e) => set("difficulty", e.target.value as any)}>
                  {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Language</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={form.language} onChange={(e) => set("language", e.target.value)}>
                  {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Duration (min)</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={form.plannedDurationMinutes} onChange={(e) => set("plannedDurationMinutes", Number(e.target.value))}>
                  {DURATIONS.map((d) => <option key={d} value={d}>{d} minutes</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Interview Style</Label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => set("style", s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                      form.style === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary-500/40"
                    }`}
                  >
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>AI Provider</Label>
              <div className="flex gap-2">
                {(["anthropic", "openai"] as const).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => set("aiProvider", p)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      form.aiProvider === p ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary-500/40"
                    }`}
                  >
                    {p === "anthropic" ? "Claude" : "GPT"}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-5">
            <p className="text-sm font-medium">Context (optional, improves question quality)</p>
            <div className="space-y-1.5">
              <Label htmlFor="jd">Job Description</Label>
              <Textarea id="jd" placeholder="Paste the JD here..." value={form.jobDescription} onChange={(e) => set("jobDescription", e.target.value)} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="li">LinkedIn URL</Label>
                <Input id="li" type="url" placeholder="https://linkedin.com/in/..." value={form.linkedinUrl} onChange={(e) => set("linkedinUrl", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf">Portfolio URL</Label>
                <Input id="pf" type="url" placeholder="https://..." value={form.portfolioUrl} onChange={(e) => set("portfolioUrl", e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Extra Notes</Label>
              <Textarea id="notes" placeholder="Anything else the interviewer should know..." value={form.extraNotes} onChange={(e) => set("extraNotes", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading || !form.title}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Generate Questions & Start
        </Button>
      </form>
    </div>
  );
}
