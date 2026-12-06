-- T-24 · Structure : RLS partout, une politique par table, aucun droit d'`anon` sur une table (security.md).
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(8);

select is((select count(*)::int from pg_tables where schemaname = 'public'), 27, '27 tables de public au MVP (E.8)');
select is((select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity), 0, 'toute table de public a RLS');
select is((select count(*)::int from pg_tables t where t.schemaname = 'public' and not exists (
  select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = t.tablename)), 0, 'toute table de public a au moins une politique');
select is((select count(*)::int from information_schema.role_table_grants where table_schema = 'public' and grantee = 'anon'), 0, 'anon n''a aucun GRANT sur une table de public');
select is((select count(*)::int from information_schema.role_table_grants where table_schema = 'public' and grantee = 'public'), 0, 'PUBLIC n''a aucun GRANT sur une table de public');
select is((select count(*)::int from pg_views where schemaname = 'public'), 0, 'aucune vue dans public (sinon security_invoker)');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public_api' and not p.prosecdef), 0, 'toute fonction de public_api est SECURITY DEFINER');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public_api' and p.proconfig is distinct from array['search_path=""']), 0, 'toute fonction de public_api a search_path vide');

select * from finish();
rollback;
