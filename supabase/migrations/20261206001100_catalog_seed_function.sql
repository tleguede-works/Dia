-- T-21 · Listes de départ d'une agence (H.11, BO-19) : quartiers de Lomé, types de biens et
-- caractéristiques. Appelée à la création d'une agence (script d'ouverture) ; idempotente.
-- Les listes sont à valider (L-3). Le `base_key` garde le lien avec la liste de départ.

create function private.slugify(p_text text) returns text
language sql immutable set search_path = '' as $$
  select trim(both '-' from regexp_replace(
    lower(translate(p_text, 'ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇàâäéèêëîïôöùûüç', 'AAAEEEEIIOOUUUCaaaeeeeiioouuuc')),
    '[^a-z0-9]+', '-', 'g'));
$$;

create function private.seed_agency_catalog(p_agency uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_city uuid;
begin
  select id into v_city from public.city where country = 'TG' and slug = 'lome';
  if v_city is null then raise exception 'city_missing'; end if;

  insert into public.neighborhood (agency_id, city_id, name, slug, base_key)
  select p_agency, v_city, n, private.slugify(n), private.slugify(n)
  from unnest(array['Adakpamé', 'Adidogomé', 'Agbalépédo', 'Agoè', 'Akodésséwa', 'Amoutivé', 'Avédji',
    'Baguida', 'Bè', 'Bè-Kpota', 'Cacavéli', 'Djidjolé', 'Hédzranawoé', 'Kégué', 'Kodjoviakopé',
    'Légbassito', 'Lomé II', 'Nyékonakpoè', 'Sagbado', 'Tokoin', 'Totsi', 'Zanguéra']) as n
  on conflict (agency_id, city_id, slug) do nothing;

  insert into public.property_type (agency_id, name, icon, position, base_key)
  select p_agency, t.name, t.icon, t.pos, private.slugify(t.name)
  from (values ('Appartement', 'building', 1), ('Chambre-salon', 'key', 2), ('Studio', 'bed', 3),
    ('Maison', 'home', 4), ('Villa', 'home', 5), ('Terrain', 'area', 6), ('Bureau', 'building', 7),
    ('Boutique', 'grid', 8), ('Entrepôt', 'building', 9)) as t(name, icon, pos)
  on conflict (agency_id, name) do nothing;

  insert into public.feature (agency_id, name, icon, value_type, unit, category, is_filterable, position, base_key)
  select p_agency, f.name, f.icon, f.vt::public.feature_value_type, f.unit,
    f.cat::public.feature_category, f.filt, f.pos, private.slugify(f.name)
  from (values
    ('Chambres', 'bed', 'number', null, 'interior', true, 1),
    ('Salles de bain', 'bath', 'number', null, 'interior', true, 2),
    ('Salons', 'home', 'number', null, 'interior', false, 3),
    ('Surface habitable', 'area', 'number', 'm²', 'interior', true, 4),
    ('Surface du terrain', 'area', 'number', 'm²', 'exterior', true, 5),
    ('Meublé', 'home', 'bool', null, 'interior', true, 6),
    ('Cuisine interne', 'check', 'bool', null, 'interior', false, 7),
    ('Douche interne', 'bath', 'bool', null, 'interior', false, 8),
    ('Compteur électrique personnel', 'check', 'bool', null, 'interior', true, 9),
    ('Eau courante', 'check', 'bool', null, 'interior', true, 10),
    ('Climatisation', 'check', 'bool', null, 'interior', true, 11),
    ('Parking', 'check', 'bool', null, 'exterior', true, 12),
    ('Gardien', 'lock', 'bool', null, 'security', true, 13),
    ('Clôture', 'lock', 'bool', null, 'security', false, 14),
    ('Titre foncier', 'file', 'bool', null, 'documents', true, 15)
  ) as f(name, icon, vt, unit, cat, filt, pos)
  on conflict (agency_id, name) do nothing;
end $$;
revoke all on function private.seed_agency_catalog(uuid) from public, anon, authenticated;
grant execute on function private.seed_agency_catalog(uuid) to service_role;
