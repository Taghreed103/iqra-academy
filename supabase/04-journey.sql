-- Iqra Academy · step 4: learner journey + session reports
-- Safe to run more than once. It only adds new tables; nothing existing is changed or deleted.

-- 1) journey: last position, daily wird, streak, memorised surahs (one row per student)
create table if not exists public.progress (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2) a report after each session: the admin writes, the student reads their own
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  session_date date not null default current_date,
  attended boolean not null default true,
  memorised text check (char_length(memorised) <= 300),
  revised text check (char_length(revised) <= 300),
  homework text check (char_length(homework) <= 300),
  note text check (char_length(note) <= 600),
  stars int check (stars between 1 and 5),
  created_at timestamptz not null default now()
);
create index if not exists reports_request_idx on public.reports (request_id, session_date desc);
alter table public.reports enable row level security;
drop policy if exists "admin manages reports" on public.reports;
create policy "admin manages reports" on public.reports for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "students read own reports" on public.reports;
create policy "students read own reports" on public.reports for select to authenticated
  using (exists (select 1 from public.requests r where r.id = request_id and r.user_id = auth.uid()));
