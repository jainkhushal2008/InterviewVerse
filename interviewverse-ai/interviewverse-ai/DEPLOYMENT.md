# Deployment Guide

## 1. Create your Supabase project
1. Go to https://supabase.com/dashboard → New Project
2. Save your project URL and anon/service-role keys (Settings → API)

## 2. Run the database migrations
In the Supabase SQL Editor, run these files **in order** (copy-paste each,
run, then move to the next):
1. `supabase/migrations/0001_init.sql` — tables, enums, indexes
2. `supabase/migrations/0002_policies.sql` — Row Level Security
3. `supabase/migrations/0003_functions.sql` — triggers, functions, views
4. `supabase/migrations/0004_seed.sql` — starter badges, feature flags, question bank
5. `supabase/migrations/0005_storage.sql` — storage buckets + policies

(Alternatively, if you have the Supabase CLI installed: `supabase db push`
after linking your project.)

## 3. Configure Auth providers
In Supabase Dashboard → Authentication → Providers:
- **Email:** enable, and under "Email OTP" make sure OTP is on (it is by
  default) — this powers both the 6-digit code flow and magic links
- **Google:** enable, add your OAuth Client ID/Secret from
  https://console.cloud.google.com/apis/credentials — redirect URI is
  `https://<your-project>.supabase.co/auth/v1/callback`
- **GitHub:** enable, add your OAuth App credentials from
  https://github.com/settings/developers — same redirect URI pattern
- **Apple:** the app code is ready for it, but you'll need an Apple Developer
  account ($99/year) to generate the Services ID + private key before
  enabling it here

Also set your Site URL and Redirect URLs (Authentication → URL Configuration)
to your production domain plus `http://localhost:3000` for local dev.

## 4. Set environment variables
Copy `.env.example` to `.env.local` for local dev, and add the same variables
to your hosting provider (see step 6).

## 5. Install and run locally
```bash
npm install
npm run dev
```
Visit `http://localhost:3000`.

## 6. Deploy to Vercel
1. Push this repo to GitHub
2. Import it at https://vercel.com/new
3. Add all environment variables from `.env.example` in Vercel's project
   settings (Settings → Environment Variables)
4. Set `NEXT_PUBLIC_APP_URL` to your real production URL
5. Deploy

## 7. Post-deploy checklist
- [ ] Update Supabase Auth redirect URLs to include your production domain
- [ ] Confirm storage buckets exist (Supabase Dashboard → Storage) — the
      migration creates `avatars`, `resumes`, `reports`, `recordings`
- [ ] Test the full loop: sign up → create interview → complete it → view report
- [ ] Regenerate real TypeScript types once your schema is live:
      `npx supabase gen types typescript --project-id <id> > types/database.ts`
- [ ] Set up Stripe/Razorpay webhooks once you've decided on pricing (the
      webhook route exists at `app/api/stripe/webhook/route.ts` as a starting
      point but needs your actual product/price IDs wired in)

## Troubleshooting
- **"No AI provider configured" error:** you need at least one of
  `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` set
- **RLS errors on insert:** double-check you ran migrations 0001-0005 in
  order — policies depend on tables/functions from earlier files
- **OAuth redirect loop:** make sure the redirect URL in your OAuth provider
  console exactly matches `https://<project>.supabase.co/auth/v1/callback`
