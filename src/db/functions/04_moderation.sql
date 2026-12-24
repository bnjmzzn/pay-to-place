-- src/db/functions/04_moderation.sql
create or replace function public.assert_admin(p_admin_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    perform 1
    from public.profiles
    where id = p_admin_id
        and role = 'admin';

    if not found then
        raise exception 'NOT_ADMIN';
    end if;
end;
$$;

create or replace function public.remove_buildings(
    p_admin_id uuid,
    p_building_ids uuid[],
    p_reason text,
    p_refund boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_result jsonb;
begin
    with removed as (
        delete from public.buildings
        where id = any (p_building_ids)
        returning *
    ),
    logged as (
        insert into public.events (type, actor_id, target_user_id, reason, data)
        select
            'building_removed',
            p_admin_id,
            user_id,
            p_reason,
            jsonb_build_object(
                'name', name,
                'type', building_type,
                'x', x,
                'y', y,
                'gold_spent', gold_spent
            )
        from removed
    ),
    totals as (
        select
            user_id,
            sum(gold_spent)::integer as gold,
            count(*)::integer as buildings
        from removed
        group by user_id
    ),
    credited as (
        update public.profiles
        set gold_balance = profiles.gold_balance + totals.gold
        from totals
        where p_refund
            and profiles.id = totals.user_id
    ),
    refunded as (
        insert into public.events (type, actor_id, target_user_id, gold_delta, reason)
        select
            'gold_credited',
            p_admin_id,
            user_id,
            gold,
            'Refund for removed buildings: ' || p_reason
        from totals
        where p_refund
    )
    select jsonb_build_object(
        'removed_count', coalesce(sum(buildings), 0),
        'refunded_gold', case when p_refund then coalesce(sum(gold), 0) else 0 end
    )
    into v_result
    from totals;

    return v_result;
end;
$$;

create or replace function public.admin_remove_buildings(
    p_admin_id uuid,
    p_building_ids uuid[],
    p_reason text,
    p_refund boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
    perform public.assert_admin(p_admin_id);

    if coalesce(trim(p_reason), '') = '' then
        raise exception 'REASON_REQUIRED';
    end if;

    return public.remove_buildings(p_admin_id, p_building_ids, p_reason, p_refund);
end;
$$;

create or replace function public.admin_ban_user(
    p_admin_id uuid,
    p_user_id uuid,
    p_reason text,
    p_remove boolean default false,
    p_refund boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_role text;
    v_building_ids uuid[] := '{}';
begin
    perform public.assert_admin(p_admin_id);

    if coalesce(trim(p_reason), '') = '' then
        raise exception 'REASON_REQUIRED';
    end if;

    if p_refund and not p_remove then
        raise exception 'REFUND_NEEDS_REMOVAL';
    end if;

    select role into v_role
    from public.profiles
    where id = p_user_id
    for update;

    if not found then
        raise exception 'USER_NOT_FOUND';
    end if;

    if v_role <> 'user' then
        raise exception 'NOT_BANNABLE';
    end if;

    update public.profiles
    set role = 'banned'
    where id = p_user_id;

    insert into public.events (type, actor_id, target_user_id, reason)
    values ('user_banned', p_admin_id, p_user_id, p_reason);

    if p_remove then
        select coalesce(array_agg(id), '{}') into v_building_ids
        from public.buildings
        where user_id = p_user_id;
    end if;

    return public.remove_buildings(p_admin_id, v_building_ids, p_reason, p_refund);
end;
$$;

create or replace function public.admin_unban_user(
    p_admin_id uuid,
    p_user_id uuid,
    p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    perform public.assert_admin(p_admin_id);

    update public.profiles
    set role = 'user'
    where id = p_user_id
        and role = 'banned';

    if not found then
        raise exception 'NOT_BANNED';
    end if;

    insert into public.events (type, actor_id, target_user_id, reason)
    values ('user_unbanned', p_admin_id, p_user_id, p_reason);
end;
$$;

create or replace function public.admin_credit_gold(
    p_admin_id uuid,
    p_user_id uuid,
    p_amount integer,
    p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_balance integer;
begin
    perform public.assert_admin(p_admin_id);

    if p_amount is null or p_amount <= 0 then
        raise exception 'INVALID_AMOUNT';
    end if;

    if coalesce(trim(p_reason), '') = '' then
        raise exception 'REASON_REQUIRED';
    end if;

    update public.profiles
    set gold_balance = gold_balance + p_amount
    where id = p_user_id
    returning gold_balance into v_balance;

    if not found then
        raise exception 'USER_NOT_FOUND';
    end if;

    insert into public.events (type, actor_id, target_user_id, gold_delta, reason)
    values ('gold_credited', p_admin_id, p_user_id, p_amount, p_reason);

    return jsonb_build_object('gold_balance', v_balance);
end;
$$;
