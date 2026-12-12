-- T-26 · Données de démonstration (E4). Chargé par `supabase db reset`, après les migrations.
-- Tout est fictif et évidemment faux : e-mails en `.test`, numéros `+228 90 00 00 0x`, adresses
-- d'exemple, mot de passe commun `Demo-Dia-2026!` (démonstration locale seulement, jamais en production).
-- Rôles, permissions et ville de Lomé viennent des migrations (T-21) ; les listes de départ d'une agence
-- (22 quartiers, 9 types, 15 caractéristiques) viennent de `private.seed_agency_catalog` (L-3 à valider).
-- Couverture : chaque statut MVP de F.1 (bien), F.2 (demande), F.3 (visite) et F.5 (contact), dont un
-- bien périmé (J+30) et un bien masqué (J+45) ; les dates sont relatives à l'exécution du seed.

-- ---------------------------------------------------------------- utilisateurs
create function pg_temp.seed_user(p_id uuid, p_email text, p_name text, p_phone text) returns void
language plpgsql as $$
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt('Demo-Dia-2026!', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
  insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id::text, p_id,
    jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true), 'email', now(), now(), now());
  update public.profile set full_name = p_name, phone_e164 = p_phone where user_id = p_id;
end $$;

select pg_temp.seed_user('00000000-0000-4000-8000-000000000a01', 'gestionnaire@demo-dia.test', 'Gestionnaire Démo', '+22890000011');
select pg_temp.seed_user('00000000-0000-4000-8000-000000000a02', 'secretariat@demo-dia.test', 'Secrétariat Démo', '+22890000012');
select pg_temp.seed_user('00000000-0000-4000-8000-000000000a03', 'agent@demo-dia.test', 'Agent Démo', '+22890000013');

-- ---------------------------------------------------------------- agences
insert into public.agency (id, name, slug, ref_prefix, primary_color, phone_e164, whatsapp_e164, email,
  address_text, opening_hours, city_id)
select a.id, a.name, a.slug, a.prefix, a.color, a.phone, a.phone, a.email, a.address, a.hours, c.id
from (values
  ('00000000-0000-4000-8000-0000000000a1'::uuid, 'Demo Habitat', 'demo-habitat', 'DHA', '#1F5C4D',
    '+22890000001', 'contact@demo-habitat.test', 'Boulevard de démonstration, Lomé (adresse fictive)',
    'Du lundi au samedi, de 8 h à 18 h'),
  ('00000000-0000-4000-8000-0000000000b2'::uuid, 'Demo Foncier', 'demo-foncier', 'DFO', null,
    '+22890000002', 'contact@demo-foncier.test', 'Rue de démonstration, Lomé (adresse fictive)',
    'Du lundi au vendredi, de 8 h à 17 h')
) as a(id, name, slug, prefix, color, phone, email, address, hours)
cross join public.city c where c.country = 'TG' and c.slug = 'lome';

insert into public.agency_domain (agency_id, hostname, kind, is_primary, verified_at) values
  ('00000000-0000-4000-8000-0000000000a1', 'demo-habitat.localhost', 'subdomain', true, now()),
  ('00000000-0000-4000-8000-0000000000b2', 'demo-foncier.localhost', 'subdomain', true, now());

-- Demo Habitat propose « Demander une visite » ; Demo Foncier, « Une question » seulement (VIS-10).
insert into public.agency_settings (agency_id, visit_booking_mode, default_visit_fee) values
  ('00000000-0000-4000-8000-0000000000a1', 'on_request', 0),
  ('00000000-0000-4000-8000-0000000000b2', 'contact_only', 0);

select private.seed_agency_catalog('00000000-0000-4000-8000-0000000000a1');
select private.seed_agency_catalog('00000000-0000-4000-8000-0000000000b2');

-- ---------------------------------------------------------------- équipe (G.1, BO-23)
-- Gestionnaire : membre des deux agences ; Secrétariat et Agent : Demo Habitat seulement.
insert into public.membership (agency_id, user_id, role_id)
select m.agency_id, m.user_id, r.id
from (values
  ('00000000-0000-4000-8000-0000000000a1'::uuid, '00000000-0000-4000-8000-000000000a01'::uuid, 'manager'),
  ('00000000-0000-4000-8000-0000000000b2'::uuid, '00000000-0000-4000-8000-000000000a01'::uuid, 'manager'),
  ('00000000-0000-4000-8000-0000000000a1'::uuid, '00000000-0000-4000-8000-000000000a02'::uuid, 'secretary'),
  ('00000000-0000-4000-8000-0000000000a1'::uuid, '00000000-0000-4000-8000-000000000a03'::uuid, 'agent')
) as m(agency_id, user_id, role_key)
join public.role r on r.key = m.role_key and r.is_system;

-- ---------------------------------------------------------------- biens
-- Crée un bien brouillon avec ses photos, ses caractéristiques et son adresse privée.
create function pg_temp.seed_property(p_agency uuid, p_agent uuid, p_title text, p_tx public.transaction_type,
  p_type text, p_nb text, p_price int, p_period public.price_period, p_beds int, p_baths int, p_area int,
  p_photos int, p_desc text) returns uuid
language plpgsql as $$
declare v_id uuid; v_n int; v_key text := private.slugify(p_type);
begin
  insert into public.property (agency_id, agent_id, title, transaction, property_type_id, neighborhood_id, city_id,
    price, period, description, advance_months, deposit_months, landmark_text)
  select p_agency, p_agent, p_title, p_tx, t.id, n.id, n.city_id, p_price, p_period, p_desc,
    case when p_tx = 'rent' then 2 end, case when p_tx = 'rent' then 2 end, 'Près d''un repère fictif'
  from public.property_type t, public.neighborhood n
  where t.agency_id = p_agency and t.base_key = v_key and n.agency_id = p_agency and n.slug = p_nb
  returning id into v_id;
  for v_n in 1..p_photos loop
    insert into public.property_media (agency_id, property_id, storage_path, variants, width, height, position)
    values (p_agency, v_id, p_agency || '/' || v_id || '/demo-' || v_n || '-detail.webp',
      jsonb_build_object('list', '/demo/' || v_key || '-' || v_n || '-list.webp',
        'detail', '/demo/' || v_key || '-' || v_n || '-detail.webp',
        'og', '/demo/' || v_key || '-' || v_n || '-og.jpg'), 1280, 960, v_n);
  end loop;
  insert into public.property_feature (agency_id, property_id, feature_id, value_number)
  select p_agency, v_id, f.id, case f.base_key when 'chambres' then p_beds when 'salles-de-bain' then p_baths
    else p_area end
  from public.feature f where f.agency_id = p_agency and f.base_key in ('chambres', 'salles-de-bain', 'surface-habitable')
    and case f.base_key when 'chambres' then p_beds when 'salles-de-bain' then p_baths else p_area end is not null;
  insert into public.property_feature (agency_id, property_id, feature_id, value_bool)
  select p_agency, v_id, f.id, true from public.feature f
  where f.agency_id = p_agency and f.base_key in ('eau-courante', 'compteur-electrique-personnel') and p_beds is not null;
  insert into public.property_private_location (property_id, agency_id, address_text, access_notes)
  values (v_id, p_agency, 'Rue des Tests Privés 42, ' || p_nb || ' (adresse fictive)', 'Portail bleu, sonner deux fois (note fictive)');
  return v_id;
end $$;

-- Démo Habitat : un bien par statut de F.1, plus des biens publiés de natures variées.
do $$
declare
  a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  v_agent uuid; v_mgr uuid; v_id uuid;
begin
  select id into v_agent from public.membership where agency_id = a and user_id = '00000000-0000-4000-8000-000000000a03';
  select id into v_mgr from public.membership where agency_id = a and user_id = '00000000-0000-4000-8000-000000000a01';

  -- brouillon (une seule photo : pas publiable)
  perform pg_temp.seed_property(a, v_agent, 'Villa en cours de rédaction', 'sale', 'Villa', 'adidogome', null, null, 4, 3, 220, 1, null);

  -- publiés, non périmés ; le premier est mis en avant
  v_id := pg_temp.seed_property(a, v_agent, 'Appartement lumineux à Tokoin', 'rent', 'Appartement', 'tokoin', 150000, 'month', 3, 2, 95, 4,
    'Appartement au deuxième étage, séjour, trois chambres, cuisine séparée. Quartier calme.');
  update public.property set status = 'published', featured_until = (now() at time zone 'Africa/Lome')::date + 15,
    published_at = now() - interval '2 days' where id = v_id;
  v_id := pg_temp.seed_property(a, v_mgr, 'Maison familiale à Agoè', 'sale', 'Maison', 'agoe', 35000000, 'once', 4, 2, 180, 5,
    'Maison avec cour, quatre chambres, forage et compteur personnel.');
  update public.property set status = 'published', published_at = now() - interval '5 days' where id = v_id;
  v_id := pg_temp.seed_property(a, v_agent, 'Chambre-salon à Bè', 'rent', 'Chambre-salon', 'be', 45000, 'month', 1, 1, 30, 3,
    'Chambre-salon avec douche interne, proche des commerces.');
  update public.property set status = 'published', published_at = now() - interval '9 days' where id = v_id;
  v_id := pg_temp.seed_property(a, v_mgr, 'Terrain viabilisé à Baguida', 'sale', 'Terrain', 'baguida', 8000000, 'once', null, null, 500, 3,
    'Terrain de 500 m² avec titre foncier, accès par une route praticable.');
  update public.property set status = 'published', published_at = now() - interval '12 days' where id = v_id;
  v_id := pg_temp.seed_property(a, v_agent, 'Appartement meublé à Kodjoviakopé', 'rent', 'Appartement', 'kodjoviakope', 1800000, 'year', 2, 1, 70, 3,
    'Appartement meublé, loyer annuel, idéal pour une personne en mission.');
  update public.property set status = 'published', published_at = now() - interval '3 days' where id = v_id;

  -- périmé : confirmé il y a 35 jours (J+30), encore visible, classé après les autres (H.3, H.7)
  v_id := pg_temp.seed_property(a, v_agent, 'Studio à Kégué', 'rent', 'Studio', 'kegue', 60000, 'month', 1, 1, 25, 3,
    'Studio propre avec eau courante.');
  update public.property set status = 'published' where id = v_id;
  update public.property set published_at = now() - interval '40 days',
    availability_confirmed_at = now() - interval '35 days' where id = v_id;

  -- masqué : confirmé il y a 50 jours (J+45), absent du site public, le statut ne change pas (H.3)
  v_id := pg_temp.seed_property(a, v_mgr, 'Villa d''angle à Adidogomé', 'sale', 'Villa', 'adidogome', 85000000, 'once', 5, 4, 300, 4,
    'Villa avec jardin et garage. Disponibilité à reconfirmer.');
  update public.property set status = 'published' where id = v_id;
  update public.property set published_at = now() - interval '60 days',
    availability_confirmed_at = now() - interval '50 days' where id = v_id;

  -- réservé, loué, vendu, archivé
  v_id := pg_temp.seed_property(a, v_agent, 'Appartement réservé à Adidogomé', 'rent', 'Appartement', 'adidogome', 200000, 'month', 3, 2, 110, 3, null);
  update public.property set status = 'published' where id = v_id;
  update public.property set status = 'reserved' where id = v_id;
  v_id := pg_temp.seed_property(a, v_agent, 'Maison louée à Totsi', 'rent', 'Maison', 'totsi', 120000, 'month', 3, 1, 90, 3, null);
  update public.property set status = 'published' where id = v_id;
  update public.property set status = 'rented' where id = v_id;
  v_id := pg_temp.seed_property(a, v_mgr, 'Villa vendue à Agoè', 'sale', 'Villa', 'agoe', 60000000, 'once', 4, 3, 200, 3, null);
  update public.property set status = 'published' where id = v_id;
  update public.property set status = 'sold' where id = v_id;
  v_id := pg_temp.seed_property(a, v_mgr, 'Bureau archivé à Tokoin', 'rent', 'Bureau', 'tokoin', 250000, 'month', null, 1, 60, 3, null);
  update public.property set status = 'archived' where id = v_id;
end $$;

-- Démo Foncier : deux biens publiés et un brouillon (isolation entre agences, B-68).
do $$
declare b constant uuid := '00000000-0000-4000-8000-0000000000b2'; v_id uuid;
begin
  v_id := pg_temp.seed_property(b, null, 'Terrain de 600 m² à Sagbado', 'sale', 'Terrain', 'sagbado', 6500000, 'once', null, null, 600, 3,
    'Terrain plat, borné, titre foncier disponible.');
  update public.property set status = 'published', published_at = now() - interval '4 days' where id = v_id;
  v_id := pg_temp.seed_property(b, null, 'Maison à Légbassito', 'sale', 'Maison', 'legbassito', 28000000, 'once', 3, 2, 140, 4,
    'Maison de trois chambres avec cour et clôture.');
  update public.property set status = 'published', published_at = now() - interval '8 days' where id = v_id;
  perform pg_temp.seed_property(b, null, 'Boutique en préparation', 'rent', 'Boutique', 'totsi', null, null, null, null, 40, 2, null);
end $$;

-- ---------------------------------------------------------------- contacts, demandes, visites
-- Les triggers de T-22 font avancer l'étape du contact et écrivent les événements (F.5, H.5).
do $$
declare
  a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  v_agent uuid;
  v_manager uuid;
  p_tokoin uuid; p_agoe uuid; p_be uuid; p_bag uuid; p_kodj uuid; p_adido uuid; p_adido8 uuid;
  c1 uuid; c2 uuid; c3 uuid; c4 uuid; c5 uuid; c6 uuid; c7 uuid;
  i uuid; v uuid;
  v_today date := (now() at time zone 'Africa/Lome')::date;
begin
  select id into v_agent from public.membership where agency_id = a and user_id = '00000000-0000-4000-8000-000000000a03';
  select id into v_manager from public.membership where agency_id = a and user_id = '00000000-0000-4000-8000-000000000a01';
  select id into p_tokoin from public.property where agency_id = a and title like 'Appartement lumineux%';
  select id into p_agoe from public.property where agency_id = a and title like 'Maison familiale%';
  select id into p_be from public.property where agency_id = a and title like 'Chambre-salon%';
  select id into p_bag from public.property where agency_id = a and title like 'Terrain viabilis%';
  select id into p_kodj from public.property where agency_id = a and title like 'Appartement meubl%';
  select id into p_adido from public.property where agency_id = a and title like 'Appartement réservé%';
  select id into p_adido8 from public.property where agency_id = a and title like 'Villa d''angle%';

  insert into public.contact (agency_id, full_name, phone_e164, email, consent_at, consent_source)
  select a, x.n, x.p, x.e, now(), x.s::public.consent_source
  from (values ('Visiteur Démo Un', '+22890000101', 'visiteur1@demo-dia.test', 'web_form'),
    ('Visiteur Démo Deux', '+22890000102', null, 'web_form'), ('Visiteur Démo Trois', '+22890000103', null, 'oral'),
    ('Visiteur Démo Quatre', '+22890000104', null, 'web_form'), ('Visiteur Démo Cinq', '+22890000105', null, 'web_form'),
    ('Visiteur Démo Six', '+22890000106', null, 'web_form'), ('Visiteur Démo Sept', '+22890000107', null, 'web_form')) as x(n, p, e, s);
  select id into c1 from public.contact where agency_id = a and phone_e164 = '+22890000101';
  select id into c2 from public.contact where agency_id = a and phone_e164 = '+22890000102';
  select id into c3 from public.contact where agency_id = a and phone_e164 = '+22890000103';
  select id into c4 from public.contact where agency_id = a and phone_e164 = '+22890000104';
  select id into c5 from public.contact where agency_id = a and phone_e164 = '+22890000105';
  select id into c6 from public.contact where agency_id = a and phone_e164 = '+22890000106';
  select id into c7 from public.contact where agency_id = a and phone_e164 = '+22890000107';

  -- Demandes à traiter (statut « new ») : une question, une demande de visite.
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, message) values
    (a, c1, p_agoe, 'information', 'Visiteur Démo Un', 'Le prix est-il négociable ?');
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, preferred_date, preferred_period)
  values (a, c1, p_tokoin, 'visit_request', 'Visiteur Démo Un', v_today + 3, 'morning');

  -- Qualifiée, refusée, clôturée.
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, preferred_date, preferred_period)
  values (a, c5, p_be, 'visit_request', 'Visiteur Démo Cinq', v_today + 5, 'any') returning id into i;
  update public.inquiry set status = 'qualified' where id = i;
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, message)
  values (a, c4, p_bag, 'information', 'Visiteur Démo Quatre', 'Le terrain est-il toujours libre ?') returning id into i;
  update public.inquiry set status = 'refused', refusal_reason = 'Bien déjà promis à un autre client (fictif)' where id = i;
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, message)
  values (a, c3, p_agoe, 'information', 'Visiteur Démo Trois', 'Merci, j''ai trouvé un autre bien.') returning id into i;
  update public.inquiry set status = 'closed' where id = i;

  -- Convertie en visite à venir (agent Démo).
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, preferred_date, preferred_period)
  values (a, c2, p_tokoin, 'visit_request', 'Visiteur Démo Deux', v_today + 2, 'afternoon') returning id into i;
  insert into public.visit (agency_id, property_id, contact_id, inquiry_id, starts_at, agent_id)
  values (a, p_tokoin, c2, i, date_trunc('hour', now()) + interval '2 days 3 hours', v_agent) returning id into v;
  update public.inquiry set status = 'converted', visit_id = v where id = i;

  -- Visite effectuée dans le passé (contact : « Visité »).
  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, preferred_date, preferred_period)
  values (a, c3, p_kodj, 'visit_request', 'Visiteur Démo Trois', v_today - 4, 'morning') returning id into i;
  insert into public.visit (agency_id, property_id, contact_id, inquiry_id, starts_at, agent_id)
  values (a, p_kodj, c3, i, date_trunc('hour', now()) - interval '3 days', v_agent) returning id into v;
  update public.inquiry set status = 'converted', visit_id = v where id = i;
  update public.visit set status = 'done' where id = v;

  -- Visiteur absent (contact revenu à « Nouveau »).
  insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id)
  values (a, p_be, c6, date_trunc('hour', now()) - interval '5 days', v_agent) returning id into v;
  update public.visit set status = 'no_show' where id = v;

  -- Visite annulée par le système (H.9 : bien devenu indisponible).
  insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id)
  values (a, p_bag, c7, date_trunc('hour', now()) + interval '4 days', v_agent) returning id into v;
  update public.visit set status = 'cancelled', cancelled_by = 'system', cancel_reason = 'property_unavailable', cancelled_at = now() where id = v;

  -- Visite à réaffecter (l'agent n'est plus disponible).
  insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id)
  values (a, p_adido, c2, date_trunc('hour', now()) + interval '6 days', v_agent) returning id into v;
  update public.visit set status = 'to_reassign' where id = v;

  -- Visite affectée dont l'heure est passée : B-67 peut être renseigné (F.3).
  insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id)
  values (a, p_adido8, c6, date_trunc('hour', now()) - interval '1 day', v_agent);

  -- Visite d'un autre agent : la portée « siennes » de G.3 masque la visite à l'agent Démo.
  insert into public.visit (agency_id, property_id, contact_id, starts_at, agent_id)
  values (a, p_agoe, c7, date_trunc('hour', now()) + interval '5 days', v_manager);

  -- Étapes de F.5 non couvertes par les visites : « Perdu » ; contact anonymisé (BO-20).
  update public.contact set stage = 'lost' where id = c4;
  update public.contact set deleted_at = now() where id = c5;
  insert into public.contact_event (agency_id, contact_id, type, data, author_user_id)
  values (a, c1, 'note', jsonb_build_object('note', 'Souhaite visiter en matinée (note fictive).'), '00000000-0000-4000-8000-000000000a02');
end $$;
