-- ============================================================================
-- Functions & Triggers
-- ============================================================================

-- 1) On new auth.users row -> create profile, subscription, settings, streak, stats
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, tier, status, monthly_interview_quota)
  values (new.id, 'free', 'active', 5)
  on conflict (user_id) do nothing;

  insert into public.settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.streaks (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_stats (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_handle_new_user on auth.users;
create trigger trg_handle_new_user
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) Update streak when an interview is completed
create or replace function public.update_streak_on_completion()
returns trigger as $$
declare
  last_date date;
begin
  if new.status = 'completed' and (old.status is distinct from 'completed') then
    select last_practice_date into last_date from public.streaks where user_id = new.user_id;

    if last_date is null then
      update public.streaks set current_streak = 1, longest_streak = greatest(longest_streak,1),
        last_practice_date = current_date, updated_at = now() where user_id = new.user_id;
    elsif last_date = current_date then
      -- already practiced today, no change
      null;
    elsif last_date = current_date - interval '1 day' then
      update public.streaks set current_streak = current_streak + 1,
        longest_streak = greatest(longest_streak, current_streak + 1),
        last_practice_date = current_date, updated_at = now() where user_id = new.user_id;
    else
      update public.streaks set current_streak = 1, last_practice_date = current_date, updated_at = now()
        where user_id = new.user_id;
    end if;

    update public.user_stats
      set total_interviews = total_interviews + 1,
          xp = xp + 50,
          coins = coins + 10,
          level = 1 + floor((xp + 50) / 500),
          updated_at = now()
      where user_id = new.user_id;

    update public.subscriptions
      set interviews_used_this_period = interviews_used_this_period + 1
      where user_id = new.user_id;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_update_streak on public.interviews;
create trigger trg_update_streak
  after update on public.interviews
  for each row execute function public.update_streak_on_completion();

-- 3) Recompute user_stats.average_score whenever a report is inserted
create or replace function public.update_average_score()
returns trigger as $$
begin
  update public.user_stats
  set average_score = (
    select round(avg(overall_score)::numeric, 1)
    from public.reports
    where user_id = new.user_id
  ),
  updated_at = now()
  where user_id = new.user_id;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_update_average_score on public.reports;
create trigger trg_update_average_score
  after insert on public.reports
  for each row execute function public.update_average_score();

-- 4) Enforce monthly quota before allowing a new interview (called from app layer too,
--    but enforced here as a safety net)
create or replace function public.check_interview_quota()
returns trigger as $$
declare
  sub record;
begin
  select * into sub from public.subscriptions where user_id = new.user_id;
  if sub is null then
    raise exception 'No subscription found for user';
  end if;
  if sub.tier = 'free' and sub.interviews_used_this_period >= sub.monthly_interview_quota then
    raise exception 'Monthly interview quota exceeded for free tier. Please upgrade.';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_check_quota on public.interviews;
create trigger trg_check_quota
  before insert on public.interviews
  for each row execute function public.check_interview_quota();

-- ---------------------------------------------------------------------------
-- VIEWS
-- ---------------------------------------------------------------------------
create or replace view public.v_dashboard_summary as
select
  p.id as user_id,
  p.full_name,
  s.current_streak,
  s.longest_streak,
  us.total_interviews,
  us.average_score,
  us.xp,
  us.level,
  us.coins,
  sub.tier as subscription_tier
from public.profiles p
left join public.streaks s on s.user_id = p.id
left join public.user_stats us on us.user_id = p.id
left join public.subscriptions sub on sub.user_id = p.id;

create or replace view public.v_leaderboard_global as
select
  p.id as user_id, p.full_name, p.avatar_url, p.country, p.college,
  us.xp, us.level, us.total_interviews, us.average_score,
  rank() over (order by us.xp desc) as rank
from public.user_stats us
join public.profiles p on p.id = us.user_id;
