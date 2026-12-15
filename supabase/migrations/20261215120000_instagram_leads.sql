-- Instagram leads: emails from buildsoftwaresolo.com/book (the ManyChat DM link), each sent the
-- free 100-page playbook. Server-only: the site writes with the service key, nobody else can read.
create table if not exists public.instagram_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) <= 254),
  source text not null default 'instagram',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  country text,
  ip_hash text,
  user_agent text,
  requests int not null default 1,
  email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.instagram_leads enable row level security;
revoke all on public.instagram_leads from anon, authenticated;

notify pgrst, 'reload schema';
