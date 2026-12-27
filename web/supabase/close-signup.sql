-- Close sign-ups for good: the site has one account (its owner).
-- Run once in Supabase → SQL Editor. Removing the /signup page is not enough,
-- because anyone could still call the app_signup function with the public key.
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'app_signup'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- Check: should return no rows for anon / authenticated.
select grantee, routine_name
from information_schema.routine_privileges
where routine_schema = 'public' and routine_name = 'app_signup';
