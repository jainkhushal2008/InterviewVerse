import Link from "next/link";
import {
  ArrowRight, Mic, FileText, Trophy, Users, Sparkles, BarChart3,
  Briefcase, GraduationCap, Globe2, ShieldCheck, Zap, MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const CATEGORIES = [
  "Software Engineering", "Product Management", "Consulting", "Finance",
  "Marketing", "Data Science", "MBA Admissions", "UPSC & Civil Services",
  "Visa Interviews", "College Admissions", "Sales", "HR & Operations",
];

const FEATURES = [
  { icon: Mic, title: "Adaptive AI Interviewer", desc: "Every question is generated live from your previous answer — never scripted, never repeated." },
  { icon: BarChart3, title: "Deep Performance Analysis", desc: "Communication, confidence, technical depth, and 5 more dimensions scored after every session." },
  { icon: FileText, title: "Resume & LinkedIn Optimizer", desc: "ATS scoring, keyword gaps, and AI-rewritten bullet points in minutes." },
  { icon: MessageSquare, title: "24/7 AI Coach", desc: "Practice salary negotiation, mock HR rounds, or get unstuck on any concept." },
  { icon: Trophy, title: "Gamified Progress", desc: "XP, streaks, badges, and leaderboards keep practice consistent, not exhausting." },
  { icon: Globe2, title: "Any Interview, Any Language", desc: "From UPSC panels to startup pitch decks — in English, Hindi, Hinglish, and more." },
];

const STEPS = [
  { step: "01", title: "Create your interview", desc: "Pick a role, company, difficulty, and style — or upload a JD and resume for full context." },
  { step: "02", title: "Talk to your AI interviewer", desc: "Answer by text or voice. The AI probes, follows up, and adapts like a real interviewer would." },
  { step: "03", title: "Get your report", desc: "Instant scoring across 7 dimensions, a confidence timeline, and a concrete improvement plan." },
];

const PLANS = [
  { name: "Free", price: "₹0", period: "forever", desc: "Try the core experience", features: ["5 interviews / month", "Basic AI analysis", "Global question bank", "Community access"], cta: "Start Free", variant: "outline" as const },
  { name: "Pro", price: "₹499", period: "/month", desc: "For active job seekers", features: ["Unlimited text interviews", "Full 7-dimension analysis", "Resume + LinkedIn optimizer", "AI Coach access", "PDF reports"], cta: "Go Pro", variant: "gradient" as const, popular: true },
  { name: "Premium", price: "₹999", period: "/month", desc: "For serious candidates", features: ["Everything in Pro", "Voice interviews", "Priority AI response", "Advanced analytics", "Custom question sets"], cta: "Go Premium", variant: "outline" as const },
  { name: "Enterprise", price: "Custom", period: "", desc: "For colleges & companies", features: ["Bulk seats", "Admin dashboard", "Custom question banks", "SSO & dedicated support"], cta: "Contact Sales", variant: "outline" as const },
];

const FAQS = [
  { q: "Is the AI interviewer actually different every time?", a: "Yes. Every question is generated in real time from your previous answer, role context, and chosen style — there is no fixed script." },
  { q: "Can I practice in Hindi or Hinglish?", a: "Yes, InterviewVerse supports English, Hindi, Hinglish, Spanish, French, German, Chinese, Japanese, and more." },
  { q: "Does it work for non-corporate interviews like UPSC or visa interviews?", a: "Yes. Categories include UPSC, SSC, banking, visa interviews, study abroad, MBA, medical, law, and fully custom interviews." },
  { q: "What happens to my data?", a: "Your interviews, resumes, and recordings are private by default and protected with row-level security — only you (and admins for support) can access them." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <Hero />
      <LogosStrip />
      <Features />
      <HowItWorks />
      <Categories />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
      <SiteFooter />
    </main>
  );
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 glass">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-600 to-purple-600">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          InterviewVerse <span className="text-primary-500">AI</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
          <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground">Log in</Link>
          <Button asChild size="sm" variant="gradient">
            <Link href="/signup">Practice Free</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-grid-pattern bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)] opacity-40" />
      <div className="absolute -top-40 left-1/2 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary-500/20 blur-[120px]" />

      <div className="container pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-4 py-1.5 text-xs font-medium text-muted-foreground mb-8">
            <Zap className="h-3.5 w-3.5 text-primary-500" />
            Trusted by candidates prepping for 40+ interview types
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.1]">
            Master Every Interview.
            <br />
            <span className="text-gradient">Anywhere. Anytime.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
            Practice with an AI interviewer that listens, follows up, and pushes back — then get the
            same depth of feedback a top coach would give you.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" variant="gradient">
              <Link href="/signup">Practice Free <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#how-it-works">Watch Demo</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">No credit card required · 5 free interviews every month</p>
        </div>

        <div className="mt-16 mx-auto max-w-4xl">
          <div className="relative rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
              <div className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-warning/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-success/60" />
              <span className="ml-3 text-xs text-muted-foreground">Live Interview — Software Engineer @ Product-based Company</span>
            </div>
            <div className="p-6 space-y-4 bg-gradient-to-b from-transparent to-secondary/30">
              <div className="flex gap-3">
                <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">AI</div>
                <div className="rounded-2xl rounded-tl-sm bg-secondary px-4 py-3 text-sm max-w-md">
                  You mentioned optimizing a slow API — walk me through how you actually found the bottleneck before you started changing code.
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <div className="rounded-2xl rounded-tr-sm bg-primary-600 text-white px-4 py-3 text-sm max-w-md">
                  I started by profiling with our APM tool instead of guessing — that pointed to a N+1 query...
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground pl-11">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> AI is composing a follow-up question…
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LogosStrip() {
  const items = ["Software Engineering", "Consulting", "MBA", "UPSC", "Visa Interviews", "Product Management", "Sales", "Data Science"];
  return (
    <section className="border-y border-border/60 bg-secondary/30 py-6 overflow-hidden">
      <div className="container">
        <p className="text-center text-xs uppercase tracking-wider text-muted-foreground mb-4">Practice for any path</p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-medium text-muted-foreground/80">
          {items.map((i) => <span key={i}>{i}</span>)}
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="container py-24">
      <div className="mx-auto max-w-2xl text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Everything a real prep coach gives you</h2>
        <p className="mt-4 text-muted-foreground">Except it's available at 2am, never gets tired, and remembers every detail of your last session.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((f) => (
          <Card key={f.title} className="group hover:border-primary-500/40 transition-colors">
            <CardContent className="p-6">
              <div className="h-11 w-11 rounded-xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <f.icon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="font-semibold mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-secondary/30 border-y border-border/60 py-24">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Three steps to your next offer</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((s) => (
            <div key={s.step} className="relative">
              <span className="text-5xl font-bold text-primary-500/20">{s.step}</span>
              <h3 className="mt-3 font-semibold text-lg">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Categories() {
  return (
    <section className="container py-24">
      <div className="mx-auto max-w-2xl text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Built for every kind of interview</h2>
        <p className="mt-4 text-muted-foreground">Corporate, government, academic, or your own custom scenario.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
        {CATEGORIES.map((c) => (
          <span key={c} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium">{c}</span>
        ))}
        <span className="rounded-full border border-dashed border-primary-500/50 text-primary-600 dark:text-primary-400 px-4 py-2 text-sm font-medium">+ Custom Interview</span>
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [
    { name: "Ananya R.", role: "Placed at a product company", quote: "The follow-up questions genuinely caught me off guard the same way a real panel did. I walked into my actual interview far calmer." },
    { name: "Rohan K.", role: "MBA candidate", quote: "Used it nightly for two weeks before my admissions interview. The confidence-timeline chart showed me exactly where I trailed off." },
    { name: "Divya S.", role: "Civil services aspirant", quote: "Finally a tool that understands UPSC-style panel pressure isn't the same as a tech interview." },
  ];
  return (
    <section className="bg-secondary/30 border-y border-border/60 py-24">
      <div className="container">
        <div className="grid md:grid-cols-3 gap-6">
          {items.map((t) => (
            <Card key={t.name}>
              <CardContent className="p-6">
                <p className="text-sm leading-relaxed text-foreground/90">"{t.quote}"</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-500 to-purple-500" />
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="container py-24">
      <div className="mx-auto max-w-2xl text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Simple, honest pricing</h2>
        <p className="mt-4 text-muted-foreground">Start free. Upgrade only when you need more depth.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
        {PLANS.map((p) => (
          <Card key={p.name} className={p.popular ? "border-primary-500 shadow-lg shadow-primary-500/10 relative" : "relative"}>
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary-600 to-purple-600 px-3 py-1 text-xs font-semibold text-white">Most Popular</span>
            )}
            <CardContent className="p-6 flex flex-col h-full">
              <h3 className="font-semibold">{p.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold">{p.price}</span>
                <span className="text-sm text-muted-foreground">{p.period}</span>
              </div>
              <ul className="mt-6 space-y-2.5 text-sm flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-success mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <Button asChild variant={p.variant} className="mt-6 w-full">
                <Link href="/signup">{p.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section id="faq" className="bg-secondary/30 border-y border-border/60 py-24">
      <div className="container max-w-3xl">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-center mb-12">Frequently asked questions</h2>
        <div className="space-y-4">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-xl border border-border bg-card p-5 open:shadow-sm">
              <summary className="cursor-pointer list-none flex items-center justify-between font-medium text-sm">
                {f.q}
                <span className="text-muted-foreground group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="container py-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 to-purple-800 px-8 py-16 text-center">
        <div className="absolute inset-0 bg-noise opacity-[0.03]" />
        <Briefcase className="h-10 w-10 text-white/80 mx-auto mb-6" />
        <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Your next interview starts here</h2>
        <p className="mt-4 text-primary-100 max-w-lg mx-auto">Join candidates preparing for roles, colleges, and government exams worldwide.</p>
        <Button asChild size="lg" className="mt-8 bg-white text-primary-700 hover:bg-white/90">
          <Link href="/signup">Practice Free <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="container flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-primary-500" /> InterviewVerse AI
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <Link href="/community" className="hover:text-foreground">Community</Link>
          <Link href="/support" className="hover:text-foreground">Support</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
        </nav>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} InterviewVerse AI</p>
      </div>
    </footer>
  );
}
