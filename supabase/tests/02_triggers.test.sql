-- T-22/T-24 · Triggers : référence, publication, photos, mise en avant, bien indisponible (H.9),
-- équipe, contacts (H.5, F.5), visites (F.3), demandes (F.2), notifications, fraîcheur (H.3).
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(51);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'manager@dia.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'secretary@dia.test'),
  ('00000000-0000-0000-0000-0000000000a3', 'agent@dia.test'),
  ('00000000-0000-0000-0000-0000000000a4', 'agent2@dia.test');
insert into public.agency (id, name, slug, ref_prefix) values ('aaaaaaaa-0000-0000-0000-000000000001', 'Agence A', 'agence-a', 'AAA');
insert into public.agency_settings (agency_id, max_featured, min_photos) values ('aaaaaaaa-0000-0000-0000-000000000001', 1, 3);
insert into public.membership (id, agency_id, user_id, role_id)
select m.id, 'aaaaaaaa-0000-0000-0000-000000000001', m.user_id, r.id from (values
  ('11111111-0000-0000-0000-0000000000a1'::uuid, '00000000-0000-0000-0000-0000000000a1'::uuid, 'manager'),
  ('11111111-0000-0000-0000-0000000000a2'::uuid, '00000000-0000-0000-0000-0000000000a2'::uuid, 'secretary'),
  ('11111111-0000-0000-0000-0000000000a3'::uuid, '00000000-0000-0000-0000-0000000000a3'::uuid, 'agent'),
  ('11111111-0000-0000-0000-0000000000a4'::uuid, '00000000-0000-0000-0000-0000000000a4'::uuid, 'agent')
) as m(id, user_id, rk) join public.role r on r.key = m.rk and r.is_system;
select private.seed_agency_catalog('aaaaaaaa-0000-0000-0000-000000000001');

create function public.test_throws(p_sql text) returns text language plpgsql as $f$
begin execute p_sql; return 'ok'; exception when others then return sqlerrm; end $f$;
grant execute on function public.test_throws(text) to authenticated;

-- Deux biens brouillon et trois photos sur le premier.
insert into public.property (id, agency_id, property_type_id, transaction, title, price, period, city_id, neighborhood_id, agent_id)
select ('cccccccc-0000-0000-0000-00000000000' || n)::uuid, 'aaaaaaaa-0000-0000-0000-000000000001', t.id, 'rent',
  'Maison près d''Agoè ' || n, 120000, 'month', c.id, nb.id, '11111111-0000-0000-0000-0000000000a3'
from generate_series(1, 2) n
join public.property_type t on t.agency_id = 'aaaaaaaa-0000-0000-0000-000000000001' and t.name = 'Maison'
join public.neighborhood nb on nb.agency_id = 'aaaaaaaa-0000-0000-0000-000000000001' and nb.slug = 'agoe'
join public.city c on c.slug = 'lome';
select is((select reference from public.property where id = 'cccccccc-0000-0000-0000-000000000001'), 'AAA-0001', 'la première référence est AAA-0001');
select is((select reference from public.property where id = 'cccccccc-0000-0000-0000-000000000002'), 'AAA-0002', 'la référence suivante s''incrémente');
select is((select slug from public.property where id = 'cccccccc-0000-0000-0000-000000000001'), 'maison-pres-d-agoe-1', 'le slug suit le titre');

insert into public.property_media (id, agency_id, property_id, storage_path, position)
select gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 'p' || n, n
from generate_series(1, 2) n;
select is((select count(*)::int from public.property_media where property_id = 'cccccccc-0000-0000-0000-000000000001' and is_cover), 1, 'la première photo est la couverture');

-- Publication : refusée sous le minimum de photos, puis acceptée avec property.publish seulement.
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) is not null as _;
select is(public.test_throws($$update public.property set status = 'published' where id = 'cccccccc-0000-0000-0000-000000000001'$$), 'publish_min_photos', 'moins de 3 photos : publication refusée');
reset role;
insert into public.property_media (agency_id, property_id, storage_path, position) values ('aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 'p3', 3);
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', true) is not null as _;
select is(public.test_throws($$update public.property set status = 'published' where id = 'cccccccc-0000-0000-0000-000000000001'$$), 'forbidden_publish', 'le secrétariat ne publie pas');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) is not null as _;
select is(public.test_throws($$update public.property set status = 'published' where id = 'cccccccc-0000-0000-0000-000000000001'$$), 'ok', 'le gestionnaire publie avec 3 photos et une couverture');
reset role;
select ok((select published_at is not null and availability_confirmed_at is not null from public.property where id = 'cccccccc-0000-0000-0000-000000000001'), 'la publication fixe published_at et availability_confirmed_at');
select is(public.test_throws($$update public.property set status = 'sold' where id = 'cccccccc-0000-0000-0000-000000000001'$$), 'property_transition_invalid', 'un bien en location ne passe pas « vendu »');
select is(public.test_throws($$update public.property set status = 'pending_review' where id = 'cccccccc-0000-0000-0000-000000000001'$$), 'property_transition_invalid', 'les statuts de la v3 sont inatteignables');

-- Photos : 30 au plus ; sous le minimum, suppression refusée sur un bien publié.
insert into public.property_media (agency_id, property_id, storage_path, position)
select 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000002', 'q' || n, n from generate_series(1, 30) n;
select is(public.test_throws($$insert into public.property_media (agency_id, property_id, storage_path) values ('aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000002', 'trop')$$), 'media_max', 'la 31e photo est refusée');
select is(public.test_throws($$delete from public.property_media where property_id = 'cccccccc-0000-0000-0000-000000000001' and storage_path = 'p2'$$), 'media_min', 'suppression sous le minimum refusée sur un bien publié');
select is((select count(*)::int from public.property_media where property_id = 'cccccccc-0000-0000-0000-000000000002' and is_cover), 1, 'une seule couverture par bien');
select lives_ok($$update public.property_media set is_cover = true where property_id = 'cccccccc-0000-0000-0000-000000000002' and storage_path = 'q7'$$, 'changer de couverture');
select is((select storage_path from public.property_media where property_id = 'cccccccc-0000-0000-0000-000000000002' and is_cover), 'q7', 'la nouvelle couverture remplace l''ancienne');

-- Mise en avant : max_featured = 1.
update public.property set status = 'published', published_at = now(), availability_confirmed_at = now() where id = 'cccccccc-0000-0000-0000-000000000002';
select lives_ok($$update public.property set featured_until = current_date + 5 where id = 'cccccccc-0000-0000-0000-000000000001'$$, 'un premier bien mis en avant');
select is(public.test_throws($$update public.property set featured_until = current_date + 5 where id = 'cccccccc-0000-0000-0000-000000000002'$$), 'max_featured', 'le deuxième dépasse max_featured');

-- Contact, demande, visite.
insert into public.contact (id, agency_id, full_name, phone_e164, consent_at, consent_source)
values ('dddddddd-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Contact Démo', '+22890000001', now(), 'web_form');
insert into public.inquiry (id, agency_id, contact_id, property_id, kind, preferred_date, message)
values ('eeeeeeee-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 'visit_request', current_date + 2, 'Bonjour');
select is((select count(*)::int from public.notification where event_type = 'inquiry.new' and recipient_user_id = '00000000-0000-0000-0000-0000000000a3'), 2, 'la demande prévient l''agent du bien (e-mail et in-app)');
select is((select count(*)::int from public.notification where event_type = 'inquiry.new' and recipient_user_id = '00000000-0000-0000-0000-0000000000a1'), 0, 'le gestionnaire n''est pas prévenu quand l''agent l''est (matrice I-3)');
select is((select inquiries from public.property_daily_stats where property_id = 'cccccccc-0000-0000-0000-000000000001'), 1, 'le compteur du jour monte avec la demande');

insert into public.visit (id, agency_id, property_id, contact_id, inquiry_id, starts_at, agent_id)
values ('ffffffff-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001',
  'dddddddd-0000-0000-0000-000000000001', 'eeeeeeee-0000-0000-0000-000000000001', now() + interval '2 days', '11111111-0000-0000-0000-0000000000a3');
select is((select extract(epoch from ends_at - starts_at)::int from public.visit where id = 'ffffffff-0000-0000-0000-000000000001'), 3600, 'la visite dure visit_duration_min');
select is((select stage::text from public.contact where id = 'dddddddd-0000-0000-0000-000000000001'), 'visit_scheduled', 'une visite assignée met le contact en « visite programmée »');
select is(public.test_throws($$insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id) values ('aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', now() + interval '2 days 30 minutes', '11111111-0000-0000-0000-0000000000a3')$$)  like 'conflicting key value%', true, 'un agent n''a pas deux visites qui se chevauchent');
select is(public.test_throws($$insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id) values ('aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', now() + interval '5 days', '11111111-0000-0000-0000-0000000000a2')$$), 'agent_not_assignable', 'un secrétariat n''est pas affectable');
select is(public.test_throws($$update public.visit set status = 'done' where id = 'ffffffff-0000-0000-0000-000000000001'$$), 'visit_not_started', 'une visite à venir ne se marque pas effectuée');
select is((select count(*)::int from public.notification where event_type = 'visit.scheduled' and recipient_user_id = '00000000-0000-0000-0000-0000000000a3'), 2, 'la visite programmée prévient l''agent');

-- H.9 : le bien devient indisponible, la visite à venir est annulée par le système.
update public.property set status = 'rented' where id = 'cccccccc-0000-0000-0000-000000000001';
select is((select status::text || '/' || cancel_reason::text || '/' || cancelled_by::text from public.visit where id = 'ffffffff-0000-0000-0000-000000000001'), 'cancelled/property_unavailable/system', 'H.9 : visite annulée par le système');
select is((select status::text from public.inquiry where id = 'eeeeeeee-0000-0000-0000-000000000001'), 'new', 'H.9 : la demande reste ouverte');
select is((select stage::text from public.contact where id = 'dddddddd-0000-0000-0000-000000000001'), 'new', 'F.5 : toutes les visites annulées, le contact revient à « nouveau »');
select ok(exists (select 1 from public.notification where event_type = 'visit.property_unavailable' and recipient_user_id = '00000000-0000-0000-0000-0000000000a3'), 'H.9 : l''agent de la visite est prévenu');

-- Anonymisation (H.5).
select is(public.test_throws($$update public.contact set stage = 'won' where id = 'dddddddd-0000-0000-0000-000000000001'$$), 'ok', 'le contact change d''étape (F.5)');
select ok(exists (select 1 from public.contact_event where contact_id = 'dddddddd-0000-0000-0000-000000000001' and type = 'stage_change'), 'le changement d''étape écrit un contact_event');
update public.contact set full_name = 'Contact Démo Bis' where id = 'dddddddd-0000-0000-0000-000000000001';
select is((select data ->> 'to' from public.contact_event where contact_id = 'dddddddd-0000-0000-0000-000000000001' and type = 'name_change'), 'Contact Démo Bis', 'un changement de nom écrit un contact_event');
update public.contact set deleted_at = now() where id = 'dddddddd-0000-0000-0000-000000000001';
select is((select data::text from public.contact_event where contact_id = 'dddddddd-0000-0000-0000-000000000001' and type = 'name_change'), '{}', 'anonymisation : les noms disparaissent des événements');
select is((select full_name || '/' || coalesce(phone_e164, 'null') from public.contact where id = 'dddddddd-0000-0000-0000-000000000001'), 'Contact supprimé/null', 'anonymisation : nom remplacé, numéro effacé');
select is((select coalesce(message, 'null') from public.inquiry where id = 'eeeeeeee-0000-0000-0000-000000000001'), 'null', 'anonymisation : le message de la demande est effacé');
select is(public.test_throws($$update public.contact_event set type = 'note' where contact_id = 'dddddddd-0000-0000-0000-000000000001'$$), 'contact_event_append_only', 'contact_event est en insertion seule');

-- Équipe : dernier gestionnaire, auto-désactivation, visites à réaffecter.
select is(public.test_throws($$update public.membership set is_active = false where id = '11111111-0000-0000-0000-0000000000a1'$$), 'last_manager', 'le dernier gestionnaire actif ne se désactive pas');
insert into public.visit (id, agency_id, property_id, contact_id, starts_at, agent_id)
values ('ffffffff-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000002',
  (select id from public.contact where agency_id = 'aaaaaaaa-0000-0000-0000-000000000001' limit 1), now() + interval '3 days', '11111111-0000-0000-0000-0000000000a4');
update public.membership set is_active = false where id = '11111111-0000-0000-0000-0000000000a4';
select is((select status::text from public.visit where id = 'ffffffff-0000-0000-0000-000000000002'), 'to_reassign', 'un agent désactivé : sa visite à venir passe à réaffecter');
select ok(exists (select 1 from public.notification where event_type = 'visit.to_reassign' and recipient_user_id = '00000000-0000-0000-0000-0000000000a1'), 'les membres qui affectent sont prévenus');
select ok(exists (select 1 from public.audit_log where action = 'member.deactivated'), 'la désactivation est journalisée');
select is(public.test_throws($$delete from public.audit_log$$), 'audit_log_append_only', 'audit_log est en insertion seule');

-- Gardes d'un jeton : un agent n'annule ni ne réaffecte ; on ne se désactive pas soi-même.
insert into public.visit (id, agency_id, property_id, contact_id, starts_at, agent_id)
values ('ffffffff-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000002',
  (select id from public.contact where agency_id = 'aaaaaaaa-0000-0000-0000-000000000001' limit 1), now() + interval '10 days', '11111111-0000-0000-0000-0000000000a3');
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a3', true) is not null as _;
select is(public.test_throws($$update public.visit set status = 'cancelled', cancel_reason = 'agency' where id = 'ffffffff-0000-0000-0000-000000000003'$$), 'forbidden_cancel', 'un agent n''annule pas une visite');
select is(public.test_throws($$update public.visit set starts_at = starts_at + interval '1 day' where id = 'ffffffff-0000-0000-0000-000000000003'$$), 'forbidden_assign', 'un agent ne déplace pas une visite');
reset role;
update public.membership set role_id = (select id from public.role where key = 'manager' and is_system) where id = '11111111-0000-0000-0000-0000000000a2';
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true) is not null as _;
select is(public.test_throws($$update public.membership set is_active = false where id = '11111111-0000-0000-0000-0000000000a1'$$), 'self_deactivation', 'on ne se désactive pas soi-même');
select is(public.test_throws($$update public.membership set is_active = false where id = '11111111-0000-0000-0000-0000000000a2'$$), 'ok', 'un gestionnaire en désactive un autre quand il en reste un');
reset role;
select is((select deactivated_by_user_id::text from public.membership where id = '11111111-0000-0000-0000-0000000000a2'), '00000000-0000-0000-0000-0000000000a1', 'qui a désactivé est enregistré');

-- Fraîcheur : J+30 puis J+45, une seule fois chacun.
update public.property set availability_confirmed_at = now() - interval '31 days' where id = 'cccccccc-0000-0000-0000-000000000002';
-- Le seed (T-26) contient ses propres biens périmés : on les marque déjà notifiés pour ne compter que ceux du test.
update public.property set freshness_notified_at = now(), hidden_notified_at = now() where agency_id <> 'aaaaaaaa-0000-0000-0000-000000000001';
select is(private.run_freshness(), 1, 'J+30 : une notification de fraîcheur');
select is(private.run_freshness(), 0, 'J+30 : une seule fois');
update public.property set availability_confirmed_at = now() - interval '46 days' where id = 'cccccccc-0000-0000-0000-000000000002';
select is(private.run_freshness(), 1, 'J+45 : une notification de masquage');
select is((select status::text from public.property where id = 'cccccccc-0000-0000-0000-000000000002'), 'published', 'le statut ne change jamais (H.3)');

select * from finish();
rollback;
