-- src/db/tables/01_profiles.sql
create table public.profiles (
    id uuid primary key references auth.users (id),
    username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
    gold_balance integer not null default 0 check (gold_balance >= 0),
    role text not null default 'user' check (role in ('user', 'admin', 'banned')),
    created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
