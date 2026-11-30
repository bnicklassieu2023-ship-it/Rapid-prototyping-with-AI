-- MatchWise test-session data. No personal data: no name, email, IP or cookie.
-- Only the server writes and reads, with the service role key.
-- Row level security is on and no policy is granted, so the public
-- anon key can read and write nothing.

create table public.runs (
  id uuid primary key,
  created_at timestamptz not null default now(),
  intake jsonb not null,      -- the four answers: field, location, year, needsSponsorship
  cards jsonb not null,       -- the cards shown, at most five
  left_out jsonb not null,    -- counts of postings left out, by reason
  considered integer not null,
  today date not null
);

create table public.marks (
  run_id uuid not null references public.runs (id) on delete cascade,
  url text not null,
  created_at timestamptz not null default now(),
  fits boolean not null,
  reason text check (reason is null or char_length(reason) <= 300),
  primary key (run_id, url)
);

alter table public.runs enable row level security;
alter table public.marks enable row level security;

revoke all on table public.runs from public, anon, authenticated;
revoke all on table public.marks from public, anon, authenticated;
