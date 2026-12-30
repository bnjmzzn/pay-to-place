-- src/db/cleanup.sql
-- WARNING: deletes all app data and ALL auth users. Paste into the Supabase SQL editor only.
begin;

drop trigger if exists on_auth_user_created on auth.users;

drop function if exists
    public.handle_new_user,
    public.place_building,
    public.complete_topup,
    public.fail_topup,
    public.cleanup_topups,
    public.assert_admin,
    public.remove_buildings,
    public.admin_remove_buildings,
    public.admin_ban_user,
    public.admin_unban_user,
    public.admin_credit_gold,
    public.get_map,
    public.get_leaderboard,
    public.get_admin_stats;

drop table if exists
    public.events,
    public.buildings,
    public.topups,
    public.profiles;

delete from auth.users;

commit;
