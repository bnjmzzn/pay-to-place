-- src/db/functions/06_grants.sql
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;

grant usage on schema public to service_role;
grant select on public.profiles, public.buildings, public.events to service_role;
grant select, insert, update on public.topups to service_role;
