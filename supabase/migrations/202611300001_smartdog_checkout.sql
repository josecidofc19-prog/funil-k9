-- SmartDog: leads, pagamentos e idempotência de webhooks.
-- Execute no SQL Editor do projeto Supabase antes de ativar o checkout.

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text,
  email_normalized text unique,
  phone text,
  phone_normalized text,
  funnel_uuid text,
  attribution jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Compatibilidade caso a tabela já tenha sido criada numa versão preliminar.
alter table public.leads alter column email drop not null;
alter table public.leads alter column email_normalized drop not null;
alter table public.leads add column if not exists phone_normalized text;

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_phone_normalized_idx on public.leads (phone_normalized) where phone_normalized is not null;
create index if not exists leads_funnel_uuid_idx on public.leads (funnel_uuid) where funnel_uuid is not null;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete restrict,
  plan_id text not null check (plan_id in ('plan_1w', 'plan_4w', 'plan_12w')),
  amount_cents integer not null check (amount_cents > 0),
  currency char(3) not null default 'BRL',
  provider text not null,
  provider_payment_id text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'expired', 'cancelled', 'refunded')),
  idempotency_key text not null unique,
  pix_copy_paste text,
  pix_qr_code_base64 text,
  expires_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_payment_id)
);

create index if not exists payments_lead_id_idx on public.payments (lead_id);
create index if not exists payments_status_created_idx on public.payments (status, created_at desc);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

-- Nenhuma tabela fica exposta ao cliente. O backend usa exclusivamente a service role.
alter table public.leads enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;

revoke all on public.leads from anon, authenticated;
revoke all on public.payments from anon, authenticated;
revoke all on public.webhook_events from anon, authenticated;


create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists payments_set_updated_at on public.payments;
create trigger payments_set_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

grant all on public.leads to service_role;
grant all on public.payments to service_role;
grant all on public.webhook_events to service_role;
