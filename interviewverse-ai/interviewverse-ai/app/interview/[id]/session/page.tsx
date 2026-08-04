"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Send, Mic, Square, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDuration } from "@/lib/utils";

interface Turn {
  role: "user" | "assistant";
  content: string;
  questionId?: string | null;
}

export default function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void sendTurn(undefined, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendTurn(candidateAnswer: string | undefined, questionId: string | null) {
    setLoading(true);
    try {
      const res = await fetch("/api/interview/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId: id,
          history: turns.map((t) => ({ role: t.role, content: t.content })),
          candidateAnswer,
          currentQuestionId: questionId ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");

      setTurns((prev) => [...prev, { role: "assistant", content: data.message, questionId: data.questionId }]);
      setCurrentQuestionId(data.questionId);
      if (data.isClosing) setIsClosing(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    if (!input.trim() || loading) return;
    const answer = input.trim();
    setInput("");
    setTurns((prev) => [...prev, { role: "user", content: answer }]);
    await sendTurn(answer, currentQuestionId);
  }

  async function handleFinish() {
    router.push(`/interview/${id}/report`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <header className="border-b border-border bg-card/80 backdrop-blur-lg sticky top-0 z-10">
        <div className="container flex items-center justify-between py-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" /> Live Interview
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" /> {formatDuration(elapsed)}
          </div>
        </div>
      </header>

      <div className="flex-1 container max-w-2xl py-8 space-y-5">
        {turns.map((t, i) => (
          <div key={i} className={`flex gap-3 ${t.role === "user" ? "justify-end" : ""}`}>
            {t.role === "assistant" && (
              <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">AI</div>
            )}
            <div
              className={`rounded-2xl px-4 py-3 text-sm max-w-md leading-relaxed ${
                t.role === "user" ? "bg-primary-600 text-white rounded-tr-sm" : "bg-card border border-border rounded-tl-sm"
              }`}
            >
              {t.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">AI</div>
            <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-4 py-3 text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking of a follow-up…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border bg-card sticky bottom-0">
        <div className="container max-w-2xl py-4">
          {isClosing ? (
            <Button variant="gradient" size="lg" className="w-full" onClick={handleFinish}>
              View My Report
            </Button>
          ) : (
            <div className="flex items-end gap-2">
              <Textarea
                placeholder="Type your answer..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="min-h-[52px] max-h-40 resize-none"
                disabled={loading}
              />
              <Button size="icon" variant="outline" title="Voice input (architecture ready)" disabled>
                <Mic className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="gradient" onClick={handleSend} disabled={loading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mt-2 text-center">
            Press Enter to send · Shift+Enter for a new line
          </p>
        </div>
      </div>
    </div>
  );
}
