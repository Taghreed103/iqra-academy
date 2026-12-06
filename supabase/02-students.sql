-- Iqra Academy · step 2: student accounts, avatars, cancel / reschedule requests
-- 1) link bookings to the signed-in student (null for guests)
alter table public.requests add column if not exists user_id uuid references auth.users(id) on delete set null default auth.uid();

drop policy if exists "anyone can create a request" on public.requests;
create policy "anyone can create a request" on public.requests for insert to anon, authenticated
  with check (status in ('received','paid') and (user_id is null or user_id = auth.uid()));
drop policy if exists "students read own requests" on public.requests;
create policy "students read own requests" on public.requests for select to authenticated using (user_id = auth.uid());

-- 2) student profiles (name, phone, avatar)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text, phone text, avatar text default 'avatar-young-man',
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own profile write" on public.profiles;
create policy "own profile write" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, phone, avatar)
  values (new.id, new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'phone', coalesce(new.raw_user_meta_data->>'avatar', 'avatar-young-man'))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- 3) cancel / reschedule requests (student asks, admin decides)
create table if not exists public.change_requests (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cancel','reschedule')),
  new_slot text, reason text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  created_at timestamptz default now(), decided_at timestamptz
);
alter table public.change_requests enable row level security;
drop policy if exists "students create change" on public.change_requests;
create policy "students create change" on public.change_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending'
    and exists (select 1 from public.requests r where r.id = request_id and r.user_id = auth.uid()));
drop policy if exists "read own or admin" on public.change_requests;
create policy "read own or admin" on public.change_requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin edits changes" on public.change_requests;
create policy "admin edits changes" on public.change_requests for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes changes" on public.change_requests;
create policy "admin deletes changes" on public.change_requests for delete using (public.is_admin());

create or replace function public.decide_change(p_id uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare c public.change_requests;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.change_requests set status = case when p_approve then 'approved' else 'rejected' end,
    admin_note = p_note, decided_at = now() where id = p_id and status = 'pending' returning * into c;
  if c.id is null then return; end if;
  if p_approve and c.kind = 'cancel' then update public.requests set status = 'cancelled' where id = c.request_id; end if;
  if p_approve and c.kind = 'reschedule' then update public.requests set slot = c.new_slot, status = 'scheduled' where id = c.request_id; end if;
end $$;
grant execute on function public.decide_change(uuid, boolean, text) to authenticated;

do $$ begin alter publication supabase_realtime add table public.change_requests; exception when duplicate_object then null; end $$;
