-- src/db/functions/02_placement.sql
create or replace function public.place_building(
    p_user_id uuid,
    p_type text,
    p_name text,
    p_x integer,
    p_y integer,
    p_price integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_profile public.profiles;
    v_building public.buildings;
begin
    select * into v_profile
    from public.profiles
    where id = p_user_id
    for update;

    if not found then
        raise exception 'USER_NOT_FOUND';
    end if;

    if v_profile.role = 'banned' then
        raise exception 'BANNED';
    end if;

    begin
        insert into public.buildings (user_id, name, building_type, x, y, gold_spent)
        values (p_user_id, p_name, p_type, p_x, p_y, p_price)
        returning * into v_building;
    exception
        when unique_violation then
            raise exception 'CELL_TAKEN';
    end;

    if v_profile.gold_balance < p_price then
        raise exception 'LOW_GOLD';
    end if;

    update public.profiles
    set gold_balance = gold_balance - p_price
    where id = p_user_id;

    insert into public.events (type, actor_id, target_user_id, gold_delta, data)
    values (
        'building_placed',
        p_user_id,
        p_user_id,
        -p_price,
        jsonb_build_object(
            'building_id', v_building.id,
            'name', p_name,
            'type', p_type,
            'x', p_x,
            'y', p_y
        )
    );

    return jsonb_build_object(
        'building', to_jsonb(v_building),
        'gold_balance', v_profile.gold_balance - p_price
    );
end;
$$;
