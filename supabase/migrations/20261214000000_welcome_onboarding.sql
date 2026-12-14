-- Welcome flow (buildsoftwaresolo.com/welcome): each new member's answers and whether they booked
-- their 15-minute welcome call. Keyed by Skool handle, so it lines up with vault_members.
-- Run in the buildsoftwaresolo (skool-waitlist) Supabase project: SQL Editor → New query → Run.
-- Safe to run more than once. RLS on with no policies: only the website's server reads or writes.

create table if not exists public.welcome_onboarding (
  skool_handle  text primary key check (skool_handle ~ '^[a-z0-9][a-z0-9._-]{1,59}$'),
  name          text not null check (char_length(btrim(name)) between 1 and 80),
  experience    text not null check (char_length(experience) between 1 and 120),
  idea          text not null check (char_length(idea) between 1 and 600),
  answered_at   timestamptz not null default now(),
  booked_at     timestamptz,
  booking       jsonb check (booking is null or octet_length(booking::text) < 5000),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
drop trigger if exists welcome_onboarding_touch on public.welcome_onboarding;
create trigger welcome_onboarding_touch before update on public.welcome_onboarding
  for each row execute function public.vault_touch_updated_at();
alter table public.welcome_onboarding enable row level security;
revoke all on public.welcome_onboarding from anon, authenticated;

-- Who still needs their welcome call: every Vault member, with their welcome answers if any.
-- needs_call is true until a booking is recorded. Open it in Table Editor or query it:
--   select * from public.welcome_status where needs_call order by joined_at desc;
create or replace view public.welcome_status with (security_invoker = true) as
select
  m.skool_handle,
  m.display_name,
  m.email,
  m.created_at          as joined_at,
  w.name                as welcome_name,
  w.experience,
  w.idea,
  w.answered_at,
  w.booked_at,
  (w.booked_at is null) as needs_call
from public.vault_members m
left join public.welcome_onboarding w using (skool_handle);
revoke all on public.welcome_status from anon, authenticated;
