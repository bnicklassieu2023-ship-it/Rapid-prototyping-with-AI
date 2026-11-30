create table public.runs (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default (auth.jwt() ->> 'sub'),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('student', 'qa')),
  qa_case text,
  answers jsonb not null,
  status text not null check (status in ('ok', 'empty')),
  weights jsonb not null,
  jobs jsonb not null,
  citations jsonb not null default '[]'::jsonb,
  dropped_unsourced integer not null default 0,
  search_note text,
  model text not null
);

comment on table public.runs is
  'One Grok job search. owner_id is the Clerk user id (JWT sub).';

create index runs_owner_created_idx
  on public.runs (owner_id, created_at desc);

alter table public.runs enable row level security;

revoke all on table public.runs from public, anon;
grant select, insert on table public.runs to authenticated;

create policy "students read their own runs"
  on public.runs
  for select
  to authenticated
  using ((select auth.jwt() ->> 'sub') = owner_id);

create policy "students insert their own runs"
  on public.runs
  for insert
  to authenticated
  with check ((select auth.jwt() ->> 'sub') = owner_id);
