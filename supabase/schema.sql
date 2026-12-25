-- AquaNexus database schema. Run after enabling Supabase Auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'citizen' check (role in ('citizen', 'admin', 'response_team')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  area text not null,
  description text not null default '',
  urgency text not null default 'Normal',
  status text not null default 'Submitted',
  created_at timestamptz not null default now()
);

create table if not exists public.tanker_requests (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  area text not null,
  quantity text not null default '1,000 gallons',
  reason text not null default 'No water supply',
  delivery_time text not null default 'As soon as possible',
  status text not null default 'Submitted',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.tanker_requests enable row level security;

create or replace function public.current_app_role()
returns text language sql stable security definer set search_path = public
as $$ select coalesce((select role from public.profiles where id = auth.uid()), 'citizen') $$;

create policy "users read own profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "users create own reports" on public.reports for insert to authenticated with check (user_id = auth.uid());
create policy "users read own reports or staff" on public.reports for select to authenticated using (user_id = auth.uid() or public.current_app_role() in ('admin', 'response_team'));
create policy "staff update reports" on public.reports for update to authenticated using (public.current_app_role() in ('admin', 'response_team')) with check (public.current_app_role() in ('admin', 'response_team'));
create policy "users create own tanker requests" on public.tanker_requests for insert to authenticated with check (user_id = auth.uid());
create policy "users read own tanker requests or staff" on public.tanker_requests for select to authenticated using (user_id = auth.uid() or public.current_app_role() in ('admin', 'response_team'));
create policy "staff update tanker requests" on public.tanker_requests for update to authenticated using (public.current_app_role() in ('admin', 'response_team')) with check (public.current_app_role() in ('admin', 'response_team'));
