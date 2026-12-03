-- Optional Supabase storage for HUMZHS leads.
-- Visitors (anon role) can INSERT only. Nobody can read leads with the public key;
-- view them in the Supabase dashboard or with the service-role key on a server.

create table if not exists public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  company text not null check (char_length(company) between 1 and 150),
  email text not null check (char_length(email) between 3 and 150 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone text not null default '' check (char_length(phone) <= 30),
  service text not null check (service in ('agent','workflow','booking','integration','knowledge','web','commerce','crm','custom','ux','other')),
  budget text not null default '' check (budget in ('','under-3000','3000-7000','7000-15000','15000-plus')),
  details text not null check (char_length(details) between 10 and 2000),
  consent boolean not null check (consent = true),
  language text not null default 'ar' check (language in ('ar','en'))
);

alter table public.leads enable row level security;

drop policy if exists "anon can submit leads" on public.leads;
create policy "anon can submit leads" on public.leads
  for insert to anon
  with check (consent = true);

revoke all on public.leads from anon;
grant insert on public.leads to anon;
