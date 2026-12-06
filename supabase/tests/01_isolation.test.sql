-- T-21/T-24 · Isolation entre agences, droits d'`anon`, portée `own` (TRA-02, TRA-03, ACC-04, G.3).
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(21);

-- Jeu d'essai : deux agences, un gestionnaire par agence, un agent dans A, un utilisateur dans les deux.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'manager-a@dia.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'manager-b@dia.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'agent-a@dia.test'),
  ('00000000-0000-0000-0000-0000000000a3', 'agent-a2@dia.test');
insert into public.agency (id, name, slug, ref_prefix) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Agence A', 'agence-a', 'AAA'),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'Agence B', 'agence-b', 'BBB');
insert into public.agency_settings (agency_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001'), ('bbbbbbbb-0000-0000-0000-000000000001');
insert into public.membership (id, agency_id, user_id, role_id)
select m.id, m.agency_id, m.user_id, r.id from (values
  ('11111111-0000-0000-0000-00000000000a'::uuid, 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-0000000000a1'::uuid, 'manager'),
  ('11111111-0000-0000-0000-00000000000b'::uuid, 'bbbbbbbb-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-0000000000b1'::uuid, 'manager'),
  ('11111111-0000-0000-0000-0000000000a2'::uuid, 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-0000000000a2'::uuid, 'agent'),
  ('11111111-0000-0000-0000-0000000000a3'::uuid, 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-0000000000a3'::uuid, 'agent')
) as m(id, agency_id, user_id, rk) join public.role r on r.key = m.rk and r.is_system;
select private.seed_agency_catalog('aaaaaaaa-0000-0000-0000-000000000001');
select private.seed_agency_catalog('bbbbbbbb-0000-0000-0000-000000000001');

insert into public.property (id, agency_id, reference, property_type_id, transaction, title, price, period,
    status, city_id, neighborhood_id, agent_id, published_at, availability_confirmed_at)
select ('cccccccc-0000-0000-0000-00000000000' || n)::uuid, a.agency_id, 'REF-000' || n, t.id, 'rent', 'Bien ' || n, 100000,
  'month', 'published', c.id, nb.id, a.agent, now(), now()
from (values (1, 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, '11111111-0000-0000-0000-0000000000a2'::uuid),
             (2, 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, '11111111-0000-0000-0000-0000000000a3'::uuid),
             (3, 'bbbbbbbb-0000-0000-0000-000000000001'::uuid, null::uuid)) as a(n, agency_id, agent)
join public.property_type t on t.agency_id = a.agency_id and t.name = 'Maison'
join public.neighborhood nb on nb.agency_id = a.agency_id and nb.slug = 'agoe'
join public.city c on c.slug = 'lome';
insert into public.property_private_location (property_id, agency_id, address_text) values
  ('cccccccc-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Adresse démo 1'),
  ('cccccccc-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'Adresse démo 2'),
  ('cccccccc-0000-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000001', 'Adresse démo 3');

create function public.test_rows_updated(p_sql text) returns int language plpgsql as $f$
declare n int; begin execute p_sql; get diagnostics n = row_count; return n; end $f$;
grant execute on function public.test_rows_updated(text) to authenticated;

-- anon : aucun droit de table.
set local role anon;
select throws_ok('select count(*) from public.property', '42501', null, 'anon ne lit pas property');
select throws_ok('select count(*) from public.property_private_location', '42501', null, 'anon ne lit pas property_private_location');
reset role;

-- Gestionnaire A : voit son agence, rien de l'agence B.
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true);
select is((select count(*)::int from public.property), 2, 'un membre de A lit 2 biens, 0 de B');
select is((select count(*)::int from public.property where agency_id = 'bbbbbbbb-0000-0000-0000-000000000001'), 0, 'un membre de A lit 0 bien de B');
select is((select count(*)::int from public.agency), 1, 'un membre de A voit son agence seulement');
select is((select count(*)::int from public.neighborhood where agency_id = 'bbbbbbbb-0000-0000-0000-000000000001'), 0, 'les quartiers de B sont invisibles');
select is((select count(*)::int from public.property_private_location), 2, 'le gestionnaire lit les adresses de son agence');
select throws_ok($$insert into public.property (agency_id, reference, status) values ('bbbbbbbb-0000-0000-0000-000000000001', 'X', 'draft')$$,
  '42501', null, 'un membre de A ne crée pas de bien dans B');
select throws_ok($$insert into public.property (agency_id, reference, status) values ('aaaaaaaa-0000-0000-0000-000000000001', 'X', 'published')$$,
  '42501', null, 'un bien naît en brouillon, jamais publié');
select is((select count(*)::int from public.invitation), 0, 'invitation lisible sans fuite (aucune ligne ici)');
select throws_ok('select token_hash from public.invitation', '42501', null, 'token_hash n''est pas lisible');
select throws_ok('select count(*) from public.audit_log', '42501', null, 'audit_log est fermé depuis un jeton');

-- Agent A (own) : ses biens seulement pour l'adresse exacte.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', true);
select is((select count(*)::int from public.property), 2, 'l''agent lit tous les biens de son agence (property.read = all)');
select is((select count(*)::int from public.property_private_location), 1, 'l''agent ne lit que l''adresse de son bien');
select is((select address_text from public.property_private_location), 'Adresse démo 1', 'c''est l''adresse de son propre bien');
select is(public.test_rows_updated($$update public.property set title = 'X' where id = 'cccccccc-0000-0000-0000-000000000001'$$), 0,
  'l''agent ne modifie aucune ligne de bien (property.update absent)');
select lives_ok($$select public.confirm_property('cccccccc-0000-0000-0000-000000000001')$$, 'l''agent confirme son bien');
select throws_ok($$select public.confirm_property('cccccccc-0000-0000-0000-000000000002')$$, '42501', null, 'l''agent ne confirme pas le bien d''un collègue');

-- Membre désactivé : refusé à la requête suivante (ACC-04).
reset role;
update public.membership set is_active = false, deactivated_at = now() where user_id = '00000000-0000-0000-0000-0000000000a2';
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', true);
select is((select count(*)::int from public.property), 0, 'un membre désactivé ne lit plus rien');

-- Annuaire : refuse un non-membre.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', true);
select is((select count(*)::int from public.team_directory('aaaaaaaa-0000-0000-0000-000000000001')), 0, 'l''annuaire de A est vide pour un membre de B');
select is((select count(*)::int from public.team_directory('bbbbbbbb-0000-0000-0000-000000000001')), 1, 'l''annuaire de B liste ses membres');
reset role;

select * from finish();
rollback;
