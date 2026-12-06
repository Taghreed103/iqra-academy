-- Iqra Academy · step 3: favourite recitations per student
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  surah int not null check (surah between 1 and 114),
  reciter text not null,
  created_at timestamptz default now(),
  unique (user_id, surah, reciter)
);
alter table public.favorites enable row level security;
drop policy if exists "own favorites" on public.favorites;
create policy "own favorites" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
