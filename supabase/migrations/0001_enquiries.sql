-- Richard Special Projects: enquiry storage
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

create extension if not exists pgcrypto;

-- Service categories (reference data, readable publicly)
create table if not exists public.service_categories (
  slug text primary key,
  title text not null,
  active boolean not null default true,
  sort_order int not null default 0
);

insert into public.service_categories (slug, title, sort_order) values
  ('burst-pipe-repairs', 'Burst Pipe Repairs', 1),
  ('geyser-repairs', 'Geyser Repairs', 2),
  ('drain-cleaning', 'Drain Cleaning', 3),
  ('bathroom-fitting', 'Bathroom Fitting', 4),
  ('gas-fitting', 'Gas Fitting', 5),
  ('industrial-plumbing', 'Industrial Plumbing', 6),
  ('leak-detection', 'Leak Detection', 7),
  ('commercial-plumbing', 'Commercial Plumbing', 8),
  ('general-plumbing', 'General Plumbing', 9),
  ('other', 'Other / not sure', 10)
on conflict (slug) do update set title = excluded.title, sort_order = excluded.sort_order;

do $$ begin
  create type public.enquiry_status as enum ('new', 'contacted', 'quoted', 'scheduled', 'completed', 'closed');
exception when duplicate_object then null; end $$;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 8 and 20),
  email text check (email is null or char_length(email) <= 160),
  suburb text not null check (char_length(suburb) between 2 and 120),
  service text not null references public.service_categories (slug),
  urgency text not null check (urgency in ('emergency', 'urgent', 'standard', 'planning')),
  description text not null check (char_length(description) between 10 and 3000),
  contact_method text not null check (contact_method in ('phone', 'whatsapp', 'email')),
  consent boolean not null default false,
  source text not null default 'website',
  status public.enquiry_status not null default 'new',
  internal_notes text,
  follow_up_sent_at timestamptz
);

create index if not exists enquiries_created_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists enquiries_touch on public.enquiries;
create trigger enquiries_touch before update on public.enquiries
  for each row execute function public.touch_updated_at();

-- Row Level Security
-- Enquiries hold personal information. RLS is on with NO policies for anon or
-- authenticated roles, so the public API cannot read or write them at all.
-- The website writes and the admin dashboard reads through server-side code
-- using the service role key, which bypasses RLS and never reaches the browser.
alter table public.enquiries enable row level security;
alter table public.enquiries force row level security;
revoke all on public.enquiries from anon, authenticated;

alter table public.service_categories enable row level security;
drop policy if exists "service categories are public" on public.service_categories;
create policy "service categories are public" on public.service_categories
  for select to anon, authenticated using (active);
