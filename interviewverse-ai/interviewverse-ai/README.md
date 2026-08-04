# InterviewVerse AI

**Master Every Interview. Anywhere. Anytime.**

An AI-powered interview practice platform built on Next.js 15, Supabase, and a
provider-agnostic AI layer (Claude + OpenAI).

---

## ⚠️ Honest scope note

The original spec asked for a fully populated, zero-placeholder platform
covering 30+ features (video interviews, admin analytics, Stripe + Razorpay
billing, a global leaderboard, a community forum, gamification, and more).
That is a multi-month build for a real engineering team.

What's in this repo is a **real, working core product**, not a mockup:

### ✅ Fully functional
- Supabase auth: Email OTP, Magic Link, Google & GitHub OAuth (Apple wired at
  the config level, pending your Apple Developer credentials)
- Complete database schema — every table from the spec, with RLS, triggers,
  views, and storage buckets (`/supabase/migrations`)
- Interview creator (all fields from the spec)
- **AI interview engine** — dynamically generates every question from the
  conversation so far, no scripts, configurable between Claude and GPT
  (`lib/ai/prompts.ts` is where the "never scripted" behavior is enforced)
- Per-answer AI scoring across 7 dimensions + full aggregate report generation
- Resume analyzer (PDF upload → ATS score, keyword gaps, feedback)
- AI Coach (general / resume / LinkedIn / salary / mock HR / mock manager / mock CEO)
- Landing page, dashboard, gamification data model (XP, streaks, badges)
- Row-level security, security headers, Zod input validation everywhere

### 🏗️ Schema-ready, UI not yet built
These have **complete database tables and RLS policies** already in the
migrations, so a page can be built against them without any backend work:
`leaderboards`, `notifications`, `payments`, `support_tickets`,
`activity_logs`, `feature_flags`, admin panel, community forum, cover letter
generator, LinkedIn optimizer, career roadmap, video interview mode.

### 📐 Architecture-only (needs a provider decision from you)
- Stripe / Razorpay checkout flow (webhook route stub exists at
  `app/api/stripe/webhook/route.ts` — needs your product/price IDs)
- Voice interview (mic button is wired in the UI but not yet connected to a
  speech-to-text provider — recommend Deepgram or Whisper)
- Video interview & "eye contact" / "speaking speed" analysis (needs a
  video pipeline decision — this is a genuinely hard, separate project)
- Apple Sign-In (needs your Apple Developer account credentials)

Tell me which of these you want built next and I'll build it the same way —
real, working code, not stubs.

---

## Tech stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS,
  Framer Motion, Radix UI primitives (shadcn pattern), Lucide icons
- **Backend:** Supabase (Postgres, Auth, Storage, RLS, Realtime-ready)
- **AI:** Anthropic Claude + OpenAI, behind a single provider-agnostic
  interface (`lib/ai/provider.ts`) — configurable per-interview or per-request
- **Payments:** Stripe & Razorpay architecture (see note above)

## Project structure

```
app/
  (marketing)/         → landing page sections
  login/, signup/       → auth pages
  auth/callback/         → OAuth + magic link exchange
  dashboard/             → authenticated shell + home
  interview/new/          → interview creator
  interview/[id]/session/  → live AI interview
  interview/[id]/report/    → AI-generated report
  coach/                 → AI Coach chat
  resume/                → resume analyzer
  api/                   → all server routes (interview, ai, resume, stripe)
components/
  ui/                    → design system primitives
  auth/, interview/       → feature components
lib/
  supabase/               → browser/server/service clients + auth actions
  ai/                     → provider abstraction + system prompts
  utils.ts
supabase/migrations/      → full SQL schema, RLS, functions, seed data, storage
middleware.ts             → session refresh + route protection
```

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your real keys
npm run dev
```

See `DEPLOYMENT.md` for the full Supabase + Vercel setup, in order.

## Environment variables

See `.env.example`. At minimum you need:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `ANTHROPIC_API_KEY` and/or `OPENAI_API_KEY` (at least one)

## Security notes

- Every table has RLS enabled; users can only read/write their own rows
  (verified via `auth.uid()`), admins bypass via `profiles.is_admin`
- AI scoring writes use the **service role client** server-side only — never
  exposed to the browser
- Security headers set in `next.config.mjs` (X-Frame-Options, nosniff,
  Permissions-Policy restricting camera/mic to same-origin)
- All API route inputs validated with Zod before touching the database
