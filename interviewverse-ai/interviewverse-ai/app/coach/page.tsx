"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const MODES = [
  { id: "general", label: "General" },
  { id: "resume", label: "Improve Resume" },
  { id: "linkedin", label: "Improve LinkedIn" },
  { id: "salary", label: "Salary Negotiation" },
  { id: "mock_hr", label: "Mock HR" },
  { id: "mock_manager", label: "Mock Manager" },
  { id: "mock_ceo", label: "Mock CEO" },
] as const;

export default function CoachPage() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("general");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  async function handleSend() {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, mode, message: text }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
        setSessionId(data.sessionId);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <header className="border-b border-border p-4">
        <h1 className="font-semibold flex items-center gap-2"><MessageSquare className="h-4 w-4" /> AI Coach</h1>
        <div className="flex flex-wrap gap-2 mt-3">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); setSessionId(undefined); setMessages([]); }}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                mode === m.id ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary-500/40"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-2xl w-full mx-auto">
        {!messages.length && (
          <p className="text-sm text-muted-foreground text-center mt-12">
            Ask anything — improve a bullet point, prep for a tough question, or start a mock round.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
            <div className={`rounded-2xl px-4 py-3 text-sm max-w-md leading-relaxed ${m.role === "user" ? "bg-primary-600 text-white" : "bg-card border border-border"}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border p-4">
        <div className="max-w-2xl mx-auto flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your coach..."
            className="min-h-[52px] max-h-40 resize-none"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          />
          <Button size="icon" variant="gradient" onClick={handleSend} disabled={loading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
