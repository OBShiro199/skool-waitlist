-- The Instagram nurture (emails/nurture.ts): 15 lessons, one every other day after opt-in.
alter table public.instagram_leads
  add column if not exists nurture_sent smallint not null default 0,      -- lessons sent so far (0 to 15)
  add column if not exists nurture_last_at timestamptz,                   -- when the last lesson went out
  add column if not exists nurture_stopped_at timestamptz;                -- set when they reply "stop"
