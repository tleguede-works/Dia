-- T-23/T-24 · public_api : visibilité (F.1), tri (H.7), filtres (PUB-02), similaires (H.8), accueil (PUB-01),
-- demande sans compte (PUB-06, PUB-07, PUB-14), compteurs, et aucun champ privé (TRA-03).
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(43);

insert into public.agency (id, name, slug, ref_prefix) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Agence A', 'agence-a', 'AAA'),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'Agence B', 'agence-b', 'BBB');
insert into public.agency_settings (agency_id) values ('aaaaaaaa-0000-0000-0000-000000000001'), ('bbbbbbbb-0000-0000-0000-000000000001');
insert into public.agency_domain (agency_id, hostname, is_primary) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'agence-a.dia.localhost', true),
  ('aaaaaaaa-0000-0000-0000-000000000001', 'www.agence-a.test', false),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'agence-b.dia.localhost', true);
select private.seed_agency_catalog('aaaaaaaa-0000-0000-0000-000000000001');
select private.seed_agency_catalog('bbbbbbbb-0000-0000-0000-000000000001');

create function public.test_throws(p_sql text) returns text language plpgsql as $f$
begin execute p_sql; return 'ok'; exception when others then return sqlerrm; end $f$;
grant execute on function public.test_throws(text) to anon, authenticated, service_role;

create function public.test_id(p_kind text, p_key text) returns uuid language sql security definer set search_path = '' as $f$
  select case p_kind
    when 'property' then (select id from public.property where title = p_key)
    when 'neighborhood' then (select id from public.neighborhood where agency_id = 'aaaaaaaa-0000-0000-0000-000000000001' and slug = p_key)
    when 'feature' then (select id from public.feature where agency_id = 'aaaaaaaa-0000-0000-0000-000000000001' and name = p_key) end;
$f$;
grant execute on function public.test_id(text, text) to anon, authenticated, service_role;

-- Fabrique un bien visible : (agence, n, transaction, prix, jours depuis confirmation, statut, mis en avant, quartier, type)
create function public.test_prop(p_agency uuid, p_n int, p_tx public.transaction_type, p_price int, p_confirmed_days int,
  p_status public.property_status, p_featured boolean, p_nb text, p_type text) returns uuid language plpgsql as $f$
declare v_id uuid := gen_random_uuid();
begin
  insert into public.property (id, agency_id, property_type_id, transaction, title, price, period, status, city_id,
    neighborhood_id, published_at, availability_confirmed_at, featured_until, advance_months, deposit_months)
  select v_id, p_agency, t.id, p_tx, 'Bien ' || p_n, p_price, case when p_tx = 'rent' then 'month' else 'once' end::public.price_period,
    p_status, c.id, nb.id, now() - make_interval(days => p_confirmed_days), now() - make_interval(days => p_confirmed_days),
    case when p_featured then current_date + 3 end, case when p_tx = 'rent' then 2 end, case when p_tx = 'rent' then 2 end
  from public.property_type t join public.neighborhood nb on nb.agency_id = p_agency and nb.slug = p_nb
  join public.city c on c.slug = 'lome' where t.agency_id = p_agency and t.name = p_type;
  return v_id;
end $f$;

select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 1, 'rent', 90000, 10, 'published', false, 'agoe', 'Maison');
select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 2, 'rent', 80000, 35, 'published', false, 'agoe', 'Maison');
select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 3, 'rent', 150000, 20, 'published', true, 'tokoin', 'Appartement');
select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 4, 'rent', 70000, 46, 'published', false, 'agoe', 'Maison');   -- masqué J+45
select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 5, 'rent', 70000, 5, 'draft', false, 'agoe', 'Maison');      -- brouillon
select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 6, 'sale', 20000000, 3, 'reserved', false, 'agoe', 'Terrain');
select public.test_prop('aaaaaaaa-0000-0000-0000-000000000001', 7, 'rent', 95000, 2, 'published', false, 'agoe', 'Maison');
select public.test_prop('bbbbbbbb-0000-0000-0000-000000000001', 8, 'rent', 90000, 1, 'published', false, 'agoe', 'Maison');
insert into public.property_private_location (property_id, agency_id, address_text, access_notes)
select id, agency_id, 'Rue Secrète 12', 'Code portail 4821' from public.property where title = 'Bien 1';
update public.agency set phone_e164 = '+22890000000' where id = 'aaaaaaaa-0000-0000-0000-000000000001';

set local role anon;
-- Agence par hôte.
select is(public_api.get_agency_by_host('AGENCE-A.dia.localhost') ->> 'name', 'Agence A', 'l''hôte se résout sans tenir compte de la casse');
select is(public_api.get_agency_by_host('www.agence-a.test') ->> 'primary_hostname', 'agence-a.dia.localhost', 'un domaine non principal indique le principal');
select is(public_api.get_agency_by_host('inconnu.test'), null, 'un hôte inconnu ne renvoie rien');

-- Visibilité : brouillon et masqué absents ; réservé présent ; autre agence absente.
select is((public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001') ->> 'total')::int, 5, 'cinq biens visibles : ni brouillon, ni masqué, ni autre agence');
select is(public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'AAA-0004'), null, 'un bien masqué (J+45) renvoie E-01');
select is(public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'AAA-0005'), null, 'un brouillon renvoie E-01');
select is(public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'BBB-0001'), null, 'le bien d''une autre agence renvoie E-01');
select is(public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'aaa-0006') -> 'status', '"reserved"'::jsonb, 'un bien réservé reste visible');

-- Aucun champ privé dans la fiche (TRA-03, PUB-05).
select ok(position('Secrète' in public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'AAA-0001')::text) = 0
  and position('4821' in public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'AAA-0001')::text) = 0
  and position('address' in public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'AAA-0001')::text) = 0, 'la fiche ne contient ni adresse ni notes d''accès');
select throws_ok('select * from public.property_private_location', '42501', null, 'anon ne lit pas property_private_location');

-- Tri recommandé (PUB-03) : mis en avant, puis confirmé récemment, puis périmé.
select is((select string_agg(x ->> 'title', ',') from jsonb_array_elements(public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001') -> 'items') x),
  'Bien 3,Bien 7,Bien 6,Bien 1,Bien 2', 'recommandés : mis en avant, puis par date de publication, puis périmés');
select is((select string_agg(x ->> 'title', ',') from jsonb_array_elements(public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001', '{"transaction":"rent"}', 'price_asc') -> 'items') x),
  'Bien 2,Bien 1,Bien 7,Bien 3', 'prix croissant');
select is((select string_agg(x ->> 'title', ',') from jsonb_array_elements(public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001', '{"transaction":"rent"}', 'newest') -> 'items') x),
  'Bien 7,Bien 1,Bien 3,Bien 2', 'plus récents');
select is((public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001', ('{"transaction":"rent","neighborhood":"' ||
  public.test_id('neighborhood', 'agoe') || '","price_max":"100000"}')::jsonb) ->> 'total')::int, 3,
  'PUB-02 : location + Agoè + budget max 100 000');
select is((public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001', '{"price_max":"abc","type":"pas-un-uuid","transaction":"autre"}') ->> 'total')::int, 5, 'des filtres invalides sont ignorés');

-- Filtres de caractéristiques : filtrable appliqué, non filtrable ignoré.
reset role;
insert into public.property_feature (agency_id, property_id, feature_id, value_bool)
select 'aaaaaaaa-0000-0000-0000-000000000001', p.id, f.id, true from public.property p join public.feature f on f.agency_id = p.agency_id and f.name = 'Climatisation'
where p.title = 'Bien 1';
insert into public.property_feature (agency_id, property_id, feature_id, value_bool)
select 'aaaaaaaa-0000-0000-0000-000000000001', p.id, f.id, true from public.property p join public.feature f on f.agency_id = p.agency_id and f.name = 'Clôture'
where p.title = 'Bien 2';
insert into public.property_feature (agency_id, property_id, feature_id, value_number)
select 'aaaaaaaa-0000-0000-0000-000000000001', p.id, f.id, 3 from public.property p join public.feature f on f.agency_id = p.agency_id and f.name = 'Chambres'
where p.title = 'Bien 1';
set local role anon;
select is((public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001', jsonb_build_object('features',
  jsonb_build_object(public.test_id('feature', 'Climatisation')::text, true))) ->> 'total')::int, 1, 'filtre sur une caractéristique filtrable');
select is((public_api.search_properties('aaaaaaaa-0000-0000-0000-000000000001', jsonb_build_object('features',
  jsonb_build_object(public.test_id('feature', 'Clôture')::text, true))) ->> 'total')::int, 5, 'une caractéristique non filtrable est ignorée');
select is((public_api.get_property('aaaaaaaa-0000-0000-0000-000000000001', 'AAA-0001') -> 'beds')::int, 3, 'la fiche porte le nombre de chambres');
select ok(not (select bool_or(f ->> 'name' = 'Clôture') from jsonb_array_elements(public_api.get_search_facets('aaaaaaaa-0000-0000-0000-000000000001') -> 'features') f), 'les facettes n''annoncent pas une caractéristique non filtrable');

-- Accueil (PUB-01) et similaires (H.8).
select is(jsonb_array_length(public_api.get_home_sections('aaaaaaaa-0000-0000-0000-000000000001') -> 'featured'), 1, 'à la une : le bien mis en avant');
select is((public_api.get_home_sections('aaaaaaaa-0000-0000-0000-000000000001') -> 'land' -> 0 ->> 'title'), 'Bien 6', 'terrains : une rubrique par type de bien terrain');
select is(jsonb_array_length(public_api.get_home_sections('aaaaaaaa-0000-0000-0000-000000000001') -> 'new'), 3, 'nouveautés : publiés depuis 14 jours ou moins (biens 1, 6 et 7)');
select is((select string_agg(x ->> 'title', ',') from jsonb_array_elements(public_api.get_similar_properties('aaaaaaaa-0000-0000-0000-000000000001',
  public.test_id('property', 'Bien 1'))) x), 'Bien 7,Bien 2,Bien 3', 'similaires : même quartier et type d''abord, puis la ville ; jamais le bien lui-même');

-- Écritures : refusées à anon.
select is(public.test_throws($$select public_api.track('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'view', repeat('a', 64))$$) like 'permission denied%', true, 'anon n''appelle pas track');
select is(public.test_throws($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'information', 'Visiteur Démo', '+22890000001', null, null, null, null, repeat('a', 64))$$) like 'permission denied%', true, 'anon n''appelle pas submit_inquiry');

-- Demande sans compte, par le rôle serveur.
reset role;
set local role service_role;
select is((public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'),
  'information', 'Visiteur Démo', '+22890000001', 'Visiteur@Dia.Test', 'Bonjour', null, null, repeat('a', 64)) ->> 'response_delay_hours')::int, 24, 'PUB-06 : la demande est créée et annonce le délai de réponse');
reset role;
select is((select consent_source::text || '/' || email from public.contact where phone_e164 = '+22890000001'), 'web_form/visiteur@dia.test', 'le contact porte son consentement et un e-mail en minuscules');
set local role service_role;
select lives_ok($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 2'), 'information', 'Autre Nom', '+22890000001', 'autre@dia.test', null, null, null, repeat('b', 64))$$, 'le même numéro réutilise le contact');
reset role;
select is((select count(*)::int from public.contact where phone_e164 = '+22890000001'), 1, 'H.5 : un seul contact par numéro');
select is((select full_name from public.contact where phone_e164 = '+22890000001'), 'Visiteur Démo', 'le nom du contact est fixé à la création');
select is((select email from public.contact where phone_e164 = '+22890000001'), 'visiteur@dia.test', 'un nouvel e-mail ne remplace pas l''existant');
set local role service_role;
select is(public.test_throws($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'visit_request', 'Visiteur Démo', '+22890000002', null, null, current_date + 31, 'any', repeat('c', 64))$$), 'preferred_date_invalid', 'PUB-07 : une date au-delà de J+30 est refusée');
select is(public.test_throws($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 6'), 'visit_request', 'Visiteur Démo', '+22890000002', null, null, current_date + 1, 'any', repeat('c', 64))$$), 'property_reserved', 'un bien réservé n''accepte pas de demande de visite');
select is(public.test_throws($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'visit_request', 'Visiteur Démo', '+22890000002', null, null, current_date + 3, 'morning', repeat('c', 64))$$), 'ok', 'une demande de visite valide passe');
select is(public.test_throws($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'information', 'Visiteur Démo', '0022890000003', null, null, null, null, repeat('c', 64))$$), 'phone_invalid', 'un numéro hors E.164 est refusé');

-- Limite de 5 envois par numéro et par heure (PUB-14) : le 6e ne crée rien.
select lives_ok($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'information', 'Nom Quatre', '+22890000004', null, null, null, null, repeat('d' || n::text, 1) || repeat('e', 63)) from generate_series(1, 5) n$$, 'cinq envois pour un numéro passent');
select is(public.test_throws($$select public_api.submit_inquiry('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 1'), 'information', 'Nom Quatre', '+22890000004', null, null, null, null, repeat('f', 64))$$), 'rate_limited', 'le sixième envoi du même numéro est refusé');
reset role;
select is((select count(*)::int from public.inquiry i join public.contact c on c.id = i.contact_id where c.phone_e164 = '+22890000004'), 5, 'le sixième envoi n''a rien créé');

-- Compteurs : une vue par IP, par bien et par heure.
set local role service_role;
select is(public_api.track('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 7'), 'view', repeat('9', 64)), true, 'la première vue est comptée');
select is(public_api.track('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 7'), 'view', repeat('9', 64)), false, 'la deuxième vue de la même IP dans l''heure ne l''est pas');
select is(public_api.track('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 7'), 'whatsapp_click', repeat('9', 64)), true, 'un clic WhatsApp est compté');
select is(public_api.track('aaaaaaaa-0000-0000-0000-000000000001', public.test_id('property', 'Bien 4'), 'view', repeat('8', 64)), false, 'un bien masqué ne compte rien');
reset role;
select is((select views || '/' || whatsapp_clicks from public.property_daily_stats where property_id = public.test_id('property', 'Bien 7')), '1/1', 'les compteurs du jour : 1 vue, 1 clic');

select * from finish();
rollback;
