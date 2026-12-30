-- src/db/tables/04_events.sql
create table public.events (
    id uuid primary key default gen_random_uuid(),
    type text not null check (type in (
        'topup_completed',
        'building_placed',
        'building_removed',
        'gold_credited',
        'user_banned',
        'user_unbanned'
    )),
    actor_id uuid references public.profiles (id),
    target_user_id uuid not null references public.profiles (id),
    gold_delta integer not null default 0,
    reason text,
    data jsonb,
    created_at timestamptz not null default now(),
    check (gold_delta = 0 or type in ('topup_completed', 'building_placed', 'gold_credited')),
    check (
        type not in ('user_banned', 'building_removed', 'gold_credited')
        or coalesce(trim(reason), '') <> ''
    )
);

alter table public.events enable row level security;
