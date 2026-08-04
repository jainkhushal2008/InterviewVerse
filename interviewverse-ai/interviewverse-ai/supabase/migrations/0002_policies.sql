-- ============================================================================
-- Row Level Security — enable + policies
-- Pattern: users can only read/write their own rows. Global/public read tables
-- (question bank, badges, feature_flags) are readable by all authenticated
-- users. Admin bypass via profiles.is_admin.
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.interviews enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.scores enable row level security;
alter table public.reports enable row level security;
alter table public.streaks enable row level security;
alter table public.resume_uploads enable row level security;
alter table public.coach_sessions enable row level security;
alter table public.leaderboards enable row level security;
alter table public.notifications enable row level security;
alter table public.payments enable row level security;
alter table public.settings enable row level security;
alter table public.support_tickets enable row level security;
alter table public.activity_logs enable row level security;
alter table public.badges enable row level security;
alter table public.user_achievements enable row level security;
alter table public.user_stats enable row level security;
alter table public.feature_flags enable row level security;

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$ language sql stable security definer;

-- PROFILES
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- SUBSCRIPTIONS
create policy "subscriptions_select_own_or_admin" on public.subscriptions
  for select using (auth.uid() = user_id or public.is_admin());
create policy "subscriptions_update_own" on public.subscriptions
  for update using (auth.uid() = user_id or public.is_admin());
create policy "subscriptions_insert_own" on public.subscriptions
  for insert with check (auth.uid() = user_id);

-- INTERVIEWS
create policy "interviews_select_own_or_admin" on public.interviews
  for select using (auth.uid() = user_id or public.is_admin());
create policy "interviews_cud_own" on public.interviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- QUESTIONS (global bank readable by everyone signed in; per-interview scoped to owner)
create policy "questions_select_global_or_own" on public.questions
  for select using (
    is_global = true
    or exists (select 1 from public.interviews i where i.id = interview_id and i.user_id = auth.uid())
    or public.is_admin()
  );
create policy "questions_write_own_interview_or_admin" on public.questions
  for all using (
    public.is_admin()
    or exists (select 1 from public.interviews i where i.id = interview_id and i.user_id = auth.uid())
  ) with check (
    public.is_admin()
    or exists (select 1 from public.interviews i where i.id = interview_id and i.user_id = auth.uid())
  );

-- ANSWERS
create policy "answers_select_own_or_admin" on public.answers
  for select using (auth.uid() = user_id or public.is_admin());
create policy "answers_cud_own" on public.answers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- SCORES (via answer ownership)
create policy "scores_select_own_or_admin" on public.scores
  for select using (
    public.is_admin() or exists (
      select 1 from public.answers a where a.id = answer_id and a.user_id = auth.uid()
    )
  );
create policy "scores_insert_service_only" on public.scores
  for insert with check (true); -- inserted by server using service role

-- REPORTS
create policy "reports_select_own_or_admin" on public.reports
  for select using (auth.uid() = user_id or public.is_admin());
create policy "reports_insert_service_only" on public.reports
  for insert with check (auth.uid() = user_id or public.is_admin());

-- STREAKS
create policy "streaks_select_own" on public.streaks
  for select using (auth.uid() = user_id or public.is_admin());
create policy "streaks_upsert_own" on public.streaks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- RESUME UPLOADS
create policy "resume_uploads_own" on public.resume_uploads
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);

-- COACH SESSIONS
create policy "coach_sessions_own" on public.coach_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- LEADERBOARDS (public read for all signed-in users, write via service role only)
create policy "leaderboards_select_all" on public.leaderboards
  for select using (auth.role() = 'authenticated');

-- NOTIFICATIONS
create policy "notifications_own" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- PAYMENTS
create policy "payments_select_own_or_admin" on public.payments
  for select using (auth.uid() = user_id or public.is_admin());

-- SETTINGS
create policy "settings_own" on public.settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- SUPPORT TICKETS
create policy "support_tickets_select_own_or_admin" on public.support_tickets
  for select using (auth.uid() = user_id or public.is_admin());
create policy "support_tickets_insert_own" on public.support_tickets
  for insert with check (auth.uid() = user_id);
create policy "support_tickets_update_admin_or_owner" on public.support_tickets
  for update using (auth.uid() = user_id or public.is_admin());

-- ACTIVITY LOGS (insert by anyone authenticated for themselves, read by admin/self)
create policy "activity_logs_select_own_or_admin" on public.activity_logs
  for select using (auth.uid() = user_id or public.is_admin());
create policy "activity_logs_insert_own" on public.activity_logs
  for insert with check (auth.uid() = user_id);

-- BADGES (public read)
create policy "badges_select_all" on public.badges
  for select using (auth.role() = 'authenticated');
create policy "badges_admin_write" on public.badges
  for all using (public.is_admin()) with check (public.is_admin());

-- USER ACHIEVEMENTS
create policy "user_achievements_select_own_or_admin" on public.user_achievements
  for select using (auth.uid() = user_id or public.is_admin());

-- USER STATS
create policy "user_stats_select_own_or_public" on public.user_stats
  for select using (auth.role() = 'authenticated'); -- needed for leaderboards
create policy "user_stats_update_own_or_service" on public.user_stats
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

-- FEATURE FLAGS (public read, admin write)
create policy "feature_flags_select_all" on public.feature_flags
  for select using (auth.role() = 'authenticated');
create policy "feature_flags_admin_write" on public.feature_flags
  for all using (public.is_admin()) with check (public.is_admin());
