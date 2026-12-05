-- =====================================================================
-- Iqra Academy · Supabase schema
-- Run once in: Supabase dashboard → SQL Editor → New query → Run
-- =====================================================================

-- 1) Admins: only users listed here can read/edit data
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2) Requests: every free-trial booking and every paid-plan order
create table if not exists public.requests (
  id          uuid primary key default gen_random_uuid(),
  ref         text not null default ('IQ-' || upper(substr(md5(random()::text), 1, 6))),
  type        text not null check (type in ('trial', 'order')),
  name        text not null check (char_length(name) between 2 and 80),
  phone       text not null check (char_length(phone) between 8 and 25),
  email       text check (email is null or char_length(email) <= 120),
  who         text,                -- 'child' | 'me'
  path        text,
  teacher     text,
  slot        text,
  plan        text,
  coupon      text,
  price       integer,
  discount    integer default 0,
  total       integer,
  pay         text,                -- card | wallet | fawry | cash (simulated)
  status      text not null default 'received'
              check (status in ('received','paid','confirmed','scheduled','completed','cancelled')),
  notes       text,
  lang        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists requests_created_idx on public.requests (created_at desc);

-- 3) Visits: anonymous page views (no personal data)
create table if not exists public.visits (
  id         bigint generated always as identity primary key,
  path       text,
  lang       text,
  device     text,
  referrer   text,
  visitor    text,                 -- random id stored in the visitor's browser
  created_at timestamptz not null default now()
);
create index if not exists visits_created_idx on public.visits (created_at desc);

-- keep updated_at fresh
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists requests_touch on public.requests;
create trigger requests_touch before update on public.requests
  for each row execute function public.touch_updated_at();

-- helper: is the signed-in user an admin?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- =====================================================================
-- Row Level Security: visitors can only INSERT; only admins can read/edit/delete
-- =====================================================================
alter table public.admins   enable row level security;
alter table public.requests enable row level security;
alter table public.visits   enable row level security;

drop policy if exists "admins read self"     on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

drop policy if exists "anyone can create a request" on public.requests;
create policy "anyone can create a request" on public.requests for insert to anon, authenticated
  with check (status in ('received','paid'));
drop policy if exists "admins read requests"   on public.requests;
create policy "admins read requests"   on public.requests for select using (public.is_admin());
drop policy if exists "admins update requests" on public.requests;
create policy "admins update requests" on public.requests for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete requests" on public.requests;
create policy "admins delete requests" on public.requests for delete using (public.is_admin());

drop policy if exists "anyone can log a visit" on public.visits;
create policy "anyone can log a visit" on public.visits for insert to anon, authenticated with check (true);
drop policy if exists "admins read visits" on public.visits;
create policy "admins read visits" on public.visits for select using (public.is_admin());

-- live updates for the admin dashboard
do $$ begin
  alter publication supabase_realtime add table public.requests;
exception when duplicate_object then null; end $$;

-- =====================================================================
-- LAST STEP (after you create your admin user in Authentication → Users):
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'YOUR-ADMIN-EMAIL@example.com';
-- =====================================================================

-- Customer order tracking without exposing other people's data:
-- returns status only when BOTH the reference and the phone number match.
create or replace function public.track_request(p_ref text, p_phone text)
returns table (ref text, type text, status text, created_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select r.ref, r.type, r.status, r.created_at, r.updated_at from public.requests r
  where r.ref = upper(trim(p_ref)) and regexp_replace(r.phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g')
  limit 1;
$$;
grant execute on function public.track_request(text, text) to anon, authenticated;
