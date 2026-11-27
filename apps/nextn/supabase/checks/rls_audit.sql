-- Security check — run in Supabase → SQL Editor. Read-only: changes nothing.
-- Every row should look as described in the comment above each query.

-- 1. Row level security must be ON for every table in the public schema.
--    Expect: rls_enabled = true for all rows (especially `documents`).
select c.relname as table_name, c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;

-- 2. Policies on `documents`.
--    Expect: every policy's USING / WITH CHECK limits rows to the caller's own
--    `users/<their id>/…` paths. A policy with `true` or no condition for the
--    `anon` role would expose everyone's data.
select policyname, roles, cmd, qual as using_expr, with_check
from pg_policies
where schemaname = 'public' and tablename = 'documents';

-- 3. Functions anyone (anon) can call.
--    Expect: only login/sign-up helpers, app_me and public_portfolio.
--    Any other SECURITY DEFINER function here deserves a closer look.
select p.proname as function_name, p.prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and has_function_privilege('anon', p.oid, 'execute')
order by 1;

-- 4. Direct table privileges for anon (should be none or SELECT guarded by RLS).
select table_name, privilege_type
from information_schema.role_table_grants
where grantee = 'anon' and table_schema = 'public'
order by 1, 2;
