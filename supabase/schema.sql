-- Lead Management System: run in Supabase Dashboard -> SQL Editor

create table if not exists public.leads (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  full_name       text not null,
  email           text not null,
  contact_number  text not null,
  company_name    text,
  lead_source     text not null,
  status          text not null default 'New'
                  check (status in ('New', 'Contacted', 'Follow-up', 'Converted', 'Lost')),
  follow_up_date  date,
  remarks         text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists leads_user_created_idx on public.leads (user_id, created_at desc);
create index if not exists leads_user_status_idx  on public.leads (user_id, status);

-- keep updated_at fresh
create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- Row Level Security: each user can only see and change their own leads
alter table public.leads enable row level security;

create policy "Users read own leads"   on public.leads for select using (auth.uid() = user_id);
create policy "Users insert own leads" on public.leads for insert with check (auth.uid() = user_id);
create policy "Users update own leads" on public.leads for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own leads" on public.leads for delete using (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.leads to authenticated;