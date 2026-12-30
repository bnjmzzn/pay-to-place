-- src/db/functions/03_topups.sql
create or replace function public.complete_topup(
    p_topup_id uuid,
    p_payment_id text,
    p_paid_php numeric
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_topup public.topups;
begin
    select * into v_topup
    from public.topups
    where id = p_topup_id
    for update;

    if not found then
        raise exception 'TOPUP_NOT_FOUND';
    end if;

    if v_topup.status not in ('pending', 'expired') then
        return false;
    end if;

    if p_paid_php is distinct from v_topup.php_amount then
        raise exception 'AMOUNT_MISMATCH';
    end if;

    update public.topups
    set status = 'completed',
        provider_payment_id = p_payment_id,
        updated_at = now()
    where id = p_topup_id;

    update public.profiles
    set gold_balance = gold_balance + v_topup.gold_amount
    where id = v_topup.user_id;

    insert into public.events (type, target_user_id, gold_delta, data)
    values (
        'topup_completed',
        v_topup.user_id,
        v_topup.gold_amount,
        jsonb_build_object('topup_id', p_topup_id, 'php_amount', v_topup.php_amount)
    );

    return true;
end;
$$;

create or replace function public.fail_topup(p_topup_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
    update public.topups
    set status = 'failed',
        updated_at = now()
    where id = p_topup_id
        and status = 'pending';

    return found;
end;
$$;

create or replace function public.cleanup_topups(p_grace_hours integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_count integer;
begin
    delete from public.topups
    where status <> 'completed'
        and expires_at < now() - make_interval(hours => p_grace_hours);

    get diagnostics v_count = row_count;

    return v_count;
end;
$$;
