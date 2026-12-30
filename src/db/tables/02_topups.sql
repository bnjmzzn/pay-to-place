-- src/db/tables/02_topups.sql
create table public.topups (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles (id),
    php_amount integer not null check (php_amount > 0),
    gold_amount integer not null check (gold_amount > 0),
    provider_reference_id text,
    provider_payment_id text unique,
    checkout_url text,
    status text not null default 'pending'
        check (status in ('pending', 'completed', 'failed', 'expired')),
    expires_at timestamptz not null default now() + interval '30 minutes',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.topups enable row level security;
