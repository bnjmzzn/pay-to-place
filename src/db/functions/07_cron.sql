-- src/db/functions/07_cron.sql
create extension if not exists pg_cron;

select cron.schedule(
    'expire_stale_topups',
    '*/10 * * * *',
    'select public.expire_stale_topups();'
);
