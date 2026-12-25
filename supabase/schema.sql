[main 8c44b84] security: require authenticated database access
 1 file changed, 9 insertions(+), 6 deletions(-)
create table if not exists public.reports (
  id text primary key,
  category text not null,
  area text not null,
  description text not null default '',
  urgency text not null default 'Normal',
  status text not null default 'Submitted',
  created_at timestamptz not null default now()
);

create table if not exists public.tanker_requests (
  id text primary key,
  area text not null,
  quantity text not null default '1,000 gallons',
  reason text not null default 'No water supply',
  delivery_time text not null default 'As soon as possible',
  status text not null default 'Submitted',
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
alter table public.tanker_requests enable row level security;
-- The application should enable Supabase Auth before using these tables.
-- No anonymous read or update access is granted, preventing public exposure of
-- resident locations and preventing users from changing other requests.
create policy "authenticated users can create reports" on public.reports for insert to authenticated with check (true);
create policy "authenticated users can read reports" on public.reports for select to authenticated using (true);
create policy "authenticated users can create tanker requests" on public.tanker_requests for insert to authenticated with check (true);
create policy "authenticated users can read tanker requests" on public.tanker_requests for select to authenticated using (true);
create policy "authenticated users can update report statuses" on public.reports for update to authenticated using (true) with check (true);
create policy "authenticated users can update tanker statuses" on public.tanker_requests for update to authenticated using (true) with check (true);
