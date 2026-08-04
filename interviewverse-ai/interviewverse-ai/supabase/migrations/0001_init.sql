-- ============================================================================
-- InterviewVerse AI — Core Schema
-- Run in order: 0001_init.sql -> 0002_policies.sql -> 0003_functions.sql -> 0004_seed.sql
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- ENUMS
-- ---------------------------------------------------------------------------
create type subscription_tier as enum ('free','pro','premium','enterprise');
create type subscription_status as enum ('active','trialing','past_due','canceled','incomplete');
create type interview_mode as enum ('text','voice','video');
create type interview_difficulty as enum ('easy','medium','hard','expert');
create type interview_style as enum ('friendly','professional','strict','aggressive','technical','hr','panel','rapid_fire','case_study','custom');
create type interview_status as enum ('draft','in_progress','completed','abandoned');
create type question_type as enum ('behavioral','star','technical','coding','system_design','case_study','hr','culture_fit','leadership','negotiation','salary','situational','stress');
create type payment_provider as enum ('stripe','razorpay');
create type payment_status as enum ('pending','succeeded','failed','refunded');
create type notification_type as enum ('system','interview','streak','achievement','billing','support');
create type support_ticket_status as enum ('open','in_progress','resolved','closed');
create type ai_provider as enum ('anthropic','openai');

-- ---------------------------------------------------------------------------
-- PROFILES  (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  avatar_url text,
  headline text,
  country text,
  college text,
  role_target text,
  bio text,
  resume_url text,
  linkedin_url text,
  portfolio_url text,
  timezone text default 'UTC',
  onboarding_completed boolean default false,
  is_admin boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- SUBSCRIPTIONS
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tier subscription_tier not null default 'free',
  status subscription_status not null default 'active',
  provider payment_provider,
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  monthly_interview_quota int not null default 5,
  interviews_used_this_period int not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id)
);

-- ---------------------------------------------------------------------------
-- INTERVIEWS
-- ---------------------------------------------------------------------------
create table public.interviews (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null,               -- e.g. 'Software Engineering', 'UPSC', 'MBA Admissions'
  company text,
  college text,
  role text,
  difficulty interview_difficulty not null default 'medium',
  language text not null default 'English',
  style interview_style not null default 'professional',
  mode interview_mode not null default 'text',
  planned_duration_minutes int not null default 20,
  job_description text,
  resume_snapshot_url text,
  linkedin_url text,
  portfolio_url text,
  extra_notes text,
  ai_provider ai_provider not null default 'anthropic',
  status interview_status not null default 'draft',
  started_at timestamptz,
  completed_at timestamptz,
  actual_duration_seconds int,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_interviews_user on public.interviews(user_id);
create index idx_interviews_status on public.interviews(status);

-- ---------------------------------------------------------------------------
-- QUESTIONS  (global bank + per-interview generated questions)
-- ---------------------------------------------------------------------------
create table public.questions (
  id uuid primary key default uuid_generate_v4(),
  interview_id uuid references public.interviews(id) on delete cascade, -- null = global bank
  parent_question_id uuid references public.questions(id) on delete set null, -- for follow-ups
  type question_type not null,
  category text,
  company text,
  country text,
  role text,
  difficulty interview_difficulty not null default 'medium',
  prompt text not null,
  ideal_answer_notes text,
  order_index int not null default 0,
  is_global boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create index idx_questions_interview on public.questions(interview_id);
create index idx_questions_global on public.questions(is_global) where is_global = true;
create index idx_questions_category on public.questions(category);

-- ---------------------------------------------------------------------------
-- ANSWERS
-- ---------------------------------------------------------------------------
create table public.answers (
  id uuid primary key default uuid_generate_v4(),
  interview_id uuid not null references public.interviews(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  transcript text,
  audio_url text,
  video_url text,
  response_time_seconds int,
  filler_word_count int default 0,
  words_per_minute numeric,
  created_at timestamptz default now()
);

create index idx_answers_interview on public.answers(interview_id);

-- ---------------------------------------------------------------------------
-- SCORES  (per-answer AI evaluation)
-- ---------------------------------------------------------------------------
create table public.scores (
  id uuid primary key default uuid_generate_v4(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  communication numeric check (communication between 0 and 100),
  confidence numeric check (confidence between 0 and 100),
  grammar numeric check (grammar between 0 and 100),
  vocabulary numeric check (vocabulary between 0 and 100),
  technical_depth numeric check (technical_depth between 0 and 100),
  problem_solving numeric check (problem_solving between 0 and 100),
  leadership numeric check (leadership between 0 and 100),
  overall numeric check (overall between 0 and 100),
  strengths text[],
  weaknesses text[],
  missed_opportunities text[],
  better_sample_answer text,
  raw_ai_response jsonb,
  created_at timestamptz default now(),
  unique (answer_id)
);

-- ---------------------------------------------------------------------------
-- REPORTS  (interview-level aggregate report)
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default uuid_generate_v4(),
  interview_id uuid not null references public.interviews(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  overall_score numeric check (overall_score between 0 and 100),
  communication_avg numeric,
  confidence_avg numeric,
  grammar_avg numeric,
  vocabulary_avg numeric,
  technical_depth_avg numeric,
  problem_solving_avg numeric,
  leadership_avg numeric,
  confidence_timeline jsonb,          -- [{questionIndex, score}]
  strong_points text[],
  weak_points text[],
  missed_opportunities text[],
  improvement_plan text,
  recommended_courses jsonb,
  recommended_questions uuid[],
  pdf_url text,
  created_at timestamptz default now(),
  unique (interview_id)
);

-- ---------------------------------------------------------------------------
-- STREAKS
-- ---------------------------------------------------------------------------
create table public.streaks (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_practice_date date,
  freeze_count int not null default 0,
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- RESUME UPLOADS
-- ---------------------------------------------------------------------------
create table public.resume_uploads (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_url text not null,
  file_name text,
  ats_score numeric,
  keywords_found text[],
  keywords_missing text[],
  grammar_issues jsonb,
  formatting_issues jsonb,
  achievements_feedback text,
  projects_feedback text,
  improved_resume_url text,
  raw_ai_response jsonb,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- COACH SESSIONS  (AI Coach chat)
-- ---------------------------------------------------------------------------
create table public.coach_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  mode text default 'general',  -- general, resume, linkedin, salary, mock_hr, mock_manager, mock_ceo
  messages jsonb not null default '[]'::jsonb,  -- [{role, content, created_at}]
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- LEADERBOARDS  (materialized snapshot rows; refreshed by scheduled function)
-- ---------------------------------------------------------------------------
create table public.leaderboards (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scope text not null,          -- 'global' | 'country' | 'college' | 'friends'
  scope_value text,             -- e.g. country code or college name
  xp int not null default 0,
  rank int,
  period text not null default 'all_time', -- 'weekly' | 'monthly' | 'all_time'
  computed_at timestamptz default now()
);

create index idx_leaderboards_scope on public.leaderboards(scope, scope_value, period);

-- ---------------------------------------------------------------------------
-- NOTIFICATIONS
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type notification_type not null,
  title text not null,
  body text,
  link text,
  is_read boolean default false,
  created_at timestamptz default now()
);

create index idx_notifications_user_unread on public.notifications(user_id, is_read);

-- ---------------------------------------------------------------------------
-- PAYMENTS
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  provider payment_provider not null,
  provider_payment_id text,
  amount_cents int not null,
  currency text not null default 'usd',
  status payment_status not null default 'pending',
  invoice_url text,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- SETTINGS  (per-user app settings)
-- ---------------------------------------------------------------------------
create table public.settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text default 'system',       -- 'light' | 'dark' | 'system'
  email_notifications boolean default true,
  push_notifications boolean default true,
  preferred_ai_provider ai_provider default 'anthropic',
  preferred_language text default 'English',
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- SUPPORT TICKETS
-- ---------------------------------------------------------------------------
create table public.support_tickets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status support_ticket_status not null default 'open',
  admin_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- ACTIVITY LOGS  (audit trail)
-- ---------------------------------------------------------------------------
create table public.activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  metadata jsonb default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz default now()
);

create index idx_activity_logs_user on public.activity_logs(user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- GAMIFICATION: badges & user_achievements
-- ---------------------------------------------------------------------------
create table public.badges (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  name text not null,
  description text,
  icon text,
  xp_reward int default 0
);

create table public.user_achievements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  earned_at timestamptz default now(),
  unique (user_id, badge_id)
);

create table public.user_stats (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  xp int not null default 0,
  coins int not null default 0,
  level int not null default 1,
  total_interviews int not null default 0,
  average_score numeric default 0,
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- FEATURE FLAGS  (admin panel)
-- ---------------------------------------------------------------------------
create table public.feature_flags (
  key text primary key,
  enabled boolean not null default false,
  description text,
  rollout_percentage int default 100,
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- updated_at trigger helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare t text;
begin
  for t in select unnest(array[
    'profiles','subscriptions','interviews','coach_sessions',
    'settings','support_tickets','feature_flags','user_stats'
  ])
  loop
    execute format(
      'create trigger trg_set_updated_at before update on public.%I for each row execute function public.set_updated_at();', t
    );
  end loop;
end $$;
