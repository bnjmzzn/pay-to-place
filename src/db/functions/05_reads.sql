-- src/db/functions/05_reads.sql
create or replace function public.get_map()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
    select coalesce(
        jsonb_agg(to_jsonb(buildings) || jsonb_build_object('owner', profiles.username)),
        '[]'
    )
    from public.buildings
    join public.profiles on profiles.id = buildings.user_id;
$$;

create or replace function public.get_leaderboard(p_limit integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
    select coalesce(jsonb_agg(to_jsonb(ranked) order by ranked.gold desc, ranked.username), '[]')
    from (
        select
            profiles.username,
            sum(buildings.gold_spent) as gold
        from public.buildings
        join public.profiles on profiles.id = buildings.user_id
        group by profiles.id
        order by gold desc, profiles.username
        limit p_limit
    ) as ranked;
$$;

create or replace function public.get_admin_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
    select jsonb_build_object(
        'total_buildings', (
            select count(*)
            from public.buildings
        ),
        'total_gold_spent', (
            select coalesce(-sum(gold_delta), 0)
            from public.events
            where type = 'building_placed'
        ),
        'total_php_raised', (
            select coalesce(sum(php_amount), 0)
            from public.topups
            where status = 'completed'
        ),
        'buildings_by_type', (
            select coalesce(jsonb_object_agg(building_type, total), '{}')
            from (
                select
                    building_type,
                    count(*) as total
                from public.buildings
                group by building_type
            ) as grouped
        ),
        'banned_count', (
            select count(*)
            from public.profiles
            where role = 'banned'
        )
    );
$$;
