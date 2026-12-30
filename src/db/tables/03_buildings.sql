-- src/db/tables/03_buildings.sql
create table public.buildings (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles (id),
    name text not null check (name <> ''),
    building_type text not null,
    x integer not null,
    y integer not null,
    gold_spent integer not null check (gold_spent > 0),
    created_at timestamptz not null default now(),
    unique (x, y)
);

alter table public.buildings enable row level security;
