-- T-23 · Schéma public_api, lectures (E.9, ADR-03). Seul accès de l'anonyme : des fonctions
-- SECURITY DEFINER à search_path vide, qui ne renvoient que des colonnes publiques de biens
-- visibles (F.1) d'une agence active. Jamais `property_private_location` (TRA-03).
-- Les réponses sont des jsonb : la forme est validée par un schéma zod dans src/server/public/.

alter default privileges in schema public_api revoke execute on functions from public, anon, authenticated;

create function private.safe_uuid(p_text text) returns uuid
language sql immutable set search_path = '' as $$
  select case when p_text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then p_text::uuid end;
$$;

-- Biens visibles d'une agence : `published` ou `reserved`, confirmés depuis 45 jours au plus, agence active (F.1).
create function private.visible_properties(p_agency uuid) returns setof public.property
language sql stable set search_path = '' as $$
  select p.* from public.property p
  join public.agency a on a.id = p.agency_id and a.status = 'active'
  where p.agency_id = p_agency
    and p.status in ('published', 'reserved')
    and p.availability_confirmed_at >= now() - interval '45 days';
$$;

-- Valeur numérique d'une caractéristique de départ (chambres, salles de bain, surface), par `base_key`.
create function private.feature_number(p_property uuid, p_base_key text) returns numeric
language sql stable set search_path = '' as $$
  select pf.value_number from public.property_feature pf
  join public.feature f on f.agency_id = pf.agency_id and f.id = pf.feature_id
  where pf.property_id = p_property and f.base_key = p_base_key and f.value_type = 'number';
$$;

-- La carte publique d'un bien : uniquement des champs publics.
create function private.property_card(p_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', p.id, 'reference', p.reference, 'slug', p.slug, 'title', p.title,
    'transaction', p.transaction, 'price', p.price, 'period', p.period,
    'price_monthly_equiv', p.price_monthly_equiv, 'status', p.status,
    'published_at', p.published_at,
    'is_stale', p.availability_confirmed_at < now() - interval '30 days',
    -- H.6 : la mise en avant n'a d'effet que sur un bien non périmé.
    'is_featured', coalesce(p.featured_until >= private.agency_today(p.agency_id)
      and p.availability_confirmed_at >= now() - interval '30 days', false),
    'type', (select jsonb_build_object('id', t.id, 'name', t.name, 'icon', t.icon, 'base_key', t.base_key)
      from public.property_type t where t.agency_id = p.agency_id and t.id = p.property_type_id),
    'city', (select jsonb_build_object('id', c.id, 'name', c.name, 'slug', c.slug)
      from public.city c where c.id = p.city_id),
    'neighborhood', (select jsonb_build_object('id', n.id, 'name', n.name, 'slug', n.slug)
      from public.neighborhood n where n.agency_id = p.agency_id and n.id = p.neighborhood_id),
    'cover', (select jsonb_build_object('variants', m.variants, 'width', m.width, 'height', m.height)
      from public.property_media m where m.property_id = p.id and m.is_cover),
    'photo_count', (select count(*) from public.property_media m where m.property_id = p.id),
    'beds', private.feature_number(p.id, 'chambres'),
    'baths', private.feature_number(p.id, 'salles-de-bain'),
    'area', private.feature_number(p.id, 'surface-habitable')
  )
  from public.property p where p.id = p_id;
$$;

-- ---------------------------------------------------------------- agence par hôte
-- Seule fonction qui ne prend pas `p_agency` : elle sert à le trouver (décision du 2026-12-06).
create function public_api.get_agency_by_host(p_host text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', a.id, 'name', a.name, 'slug', a.slug, 'logo_path', a.logo_path,
    'primary_color', a.primary_color, 'secondary_color', a.secondary_color,
    'phone_e164', a.phone_e164, 'whatsapp_e164', a.whatsapp_e164, 'email', a.email,
    'address_text', a.address_text, 'opening_hours', a.opening_hours,
    'city', (select jsonb_build_object('id', c.id, 'name', c.name, 'slug', c.slug)
      from public.city c where c.id = a.city_id),
    'visit_booking_mode', s.visit_booking_mode, 'default_visit_fee', s.default_visit_fee,
    'response_delay_hours', s.response_delay_hours, 'timezone', s.timezone,
    'host_is_primary', d.is_primary,
    'primary_hostname', (select d2.hostname from public.agency_domain d2
      where d2.agency_id = a.id and d2.is_primary)
  )
  from public.agency_domain d
  join public.agency a on a.id = d.agency_id and a.status = 'active'
  join public.agency_settings s on s.agency_id = a.id
  where d.hostname = lower(p_host);
$$;

-- ---------------------------------------------------------------- recherche (PUB-02, PUB-03, H.7)
create function public_api.search_properties(p_agency uuid, p_filters jsonb default '{}'::jsonb,
  p_sort text default 'recommended', p_page int default 1) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  c_page_size constant int := 20;  -- H.10
  v_f jsonb := case when jsonb_typeof(p_filters) = 'object' then p_filters else '{}'::jsonb end;
  v_page int := greatest(coalesce(p_page, 1), 1);
  v_sort text := case when p_sort in ('recommended', 'newest', 'price_asc', 'price_desc') then p_sort else 'recommended' end;
  v_tx public.transaction_type := case when v_f ->> 'transaction' in ('rent', 'sale')
    then (v_f ->> 'transaction')::public.transaction_type end;
  v_type uuid := private.safe_uuid(v_f ->> 'type');
  v_city uuid := private.safe_uuid(v_f ->> 'city');
  v_nb uuid := private.safe_uuid(v_f ->> 'neighborhood');
  v_min bigint := case when v_f ->> 'price_min' ~ '^[0-9]{1,12}$' then (v_f ->> 'price_min')::bigint end;
  v_max bigint := case when v_f ->> 'price_max' ~ '^[0-9]{1,12}$' then (v_f ->> 'price_max')::bigint end;
  v_feat jsonb := case when jsonb_typeof(v_f -> 'features') = 'object' then v_f -> 'features' else '{}'::jsonb end;
  v_today date := private.agency_today(p_agency);
  v_total int; v_items jsonb;
begin
  with f as (
    select p.id, p.published_at,
      case when p.transaction = 'rent' then p.price_monthly_equiv else p.price end as cmp_price,
      case when p.featured_until >= v_today and p.availability_confirmed_at >= now() - interval '30 days' then 1
           when p.availability_confirmed_at >= now() - interval '30 days' then 2 else 3 end as grp
    from private.visible_properties(p_agency) p
    where (v_tx is null or p.transaction = v_tx)
      and (v_type is null or p.property_type_id = v_type)
      and (v_city is null or p.city_id = v_city)
      and (v_nb is null or p.neighborhood_id = v_nb)
      and (v_min is null or (case when p.transaction = 'rent' then p.price_monthly_equiv else p.price end) >= v_min)
      and (v_max is null or (case when p.transaction = 'rent' then p.price_monthly_equiv else p.price end) <= v_max)
      -- Une caractéristique non filtrable ou inconnue est ignorée.
      and not exists (
        select 1 from jsonb_each(v_feat) as r(k, v)
        join public.feature ft on ft.agency_id = p.agency_id and ft.id = private.safe_uuid(r.k)
          and ft.is_filterable and ft.is_active
        where not exists (
          select 1 from public.property_feature pf
          where pf.property_id = p.id and pf.feature_id = ft.id
            and case ft.value_type
              when 'bool' then pf.value_bool is true
              when 'number' then pf.value_number >= case when jsonb_typeof(r.v) = 'number' then (r.v #>> '{}')::numeric else 0 end
              else false end))
  ), paged as (
    select f.id, row_number() over (order by
        case when v_sort = 'recommended' then f.grp end asc,
        case when v_sort = 'price_asc' then f.cmp_price end asc,
        case when v_sort = 'price_desc' then f.cmp_price end desc,
        f.published_at desc, f.id) as rn
    from f
  )
  select (select count(*) from f),
    coalesce((select jsonb_agg(private.property_card(pg.id) order by pg.rn) from paged pg
      where pg.rn > (v_page - 1) * c_page_size and pg.rn <= v_page * c_page_size), '[]'::jsonb)
  into v_total, v_items;
  return jsonb_build_object('items', v_items, 'total', v_total, 'page', v_page, 'page_size', c_page_size);
end $$;

-- ---------------------------------------------------------------- fiche (PUB-04, PUB-05)
create function public_api.get_property(p_agency uuid, p_reference text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.property_card(p.id) || jsonb_build_object(
    'description', p.description,
    'advance_months', p.advance_months, 'deposit_months', p.deposit_months,
    'commission_kind', p.commission_kind, 'commission_value', p.commission_value,
    'commission_note', p.commission_note,
    -- NULL = frais par défaut de l'agence (E.3).
    'visit_fee', coalesce(p.visit_fee, (select s.default_visit_fee from public.agency_settings s where s.agency_id = p.agency_id)),
    'landmark_text', p.landmark_text,
    'photos', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'variants', m.variants, 'width', m.width,
        'height', m.height, 'position', m.position, 'is_cover', m.is_cover) order by m.position, m.created_at)
      from public.property_media m where m.property_id = p.id), '[]'::jsonb),
    'features', coalesce((select jsonb_agg(jsonb_build_object('feature_id', f.id, 'name', f.name, 'icon', f.icon,
        'value_type', f.value_type, 'unit', f.unit, 'category', f.category,
        'value', case f.value_type when 'bool' then to_jsonb(pf.value_bool) when 'number' then to_jsonb(pf.value_number)
          else to_jsonb(pf.value_text) end) order by f.position)
      from public.property_feature pf
      join public.feature f on f.agency_id = pf.agency_id and f.id = pf.feature_id and f.is_active
      where pf.property_id = p.id and not (f.value_type = 'bool' and pf.value_bool is false)), '[]'::jsonb))
  from private.visible_properties(p_agency) p
  where upper(p.reference) = upper(btrim(p_reference));
$$;

-- ---------------------------------------------------------------- biens similaires (H.8, PUB-08)
-- Niveau 0 : mêmes transaction, type, quartier et prix à ±25 %. Puis on élargit dans l'ordre du
-- référentiel, cumulativement : ville au lieu du quartier (1), tout type (2), sans fourchette de prix (3).
create function public_api.get_similar_properties(p_agency uuid, p_property_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with base as (
    select b.*, case when b.transaction = 'rent' then b.price_monthly_equiv else b.price end as cmp
    from private.visible_properties(p_agency) b where b.id = p_property_id
  ), cand as (
    select c.id, c.published_at,
      case
        when c.property_type_id = b.property_type_id and c.neighborhood_id = b.neighborhood_id and price_ok then 0
        when c.property_type_id = b.property_type_id and c.city_id = b.city_id and price_ok then 1
        when c.city_id = b.city_id and price_ok then 2
        when c.city_id = b.city_id then 3
      end as lvl
    from base b
    join private.visible_properties(p_agency) c on c.id <> b.id and c.transaction = b.transaction
    cross join lateral (select (case when c.transaction = 'rent' then c.price_monthly_equiv else c.price end)
      between b.cmp * 0.75 and b.cmp * 1.25 as price_ok) pr
  ), best as (
    select id from cand where lvl is not null order by lvl, published_at desc, id limit 4
  )
  select coalesce(jsonb_agg(private.property_card(b.id) order by cd.lvl, cd.published_at desc), '[]'::jsonb)
  from best b join cand cd on cd.id = b.id;
$$;

-- ---------------------------------------------------------------- accueil (PUB-01)
create function public_api.get_home_sections(p_agency uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with v as (
    select p.id, p.transaction, p.published_at, p.featured_until, p.availability_confirmed_at,
      t.base_key is not distinct from 'terrain' as is_land,
      (p.featured_until >= private.agency_today(p_agency) and p.availability_confirmed_at >= now() - interval '30 days') as is_featured,
      case when p.featured_until >= private.agency_today(p_agency) and p.availability_confirmed_at >= now() - interval '30 days' then 1
           when p.availability_confirmed_at >= now() - interval '30 days' then 2 else 3 end as grp
    from private.visible_properties(p_agency) p
    left join public.property_type t on t.agency_id = p.agency_id and t.id = p.property_type_id
  )
  select jsonb_build_object(
    'featured', coalesce((select jsonb_agg(private.property_card(x.id) order by x.published_at desc)
      from (select id, published_at from v where is_featured order by published_at desc limit 6) x), '[]'::jsonb),
    'new', coalesce((select jsonb_agg(private.property_card(x.id) order by x.published_at desc)
      from (select id, published_at from v where published_at >= now() - interval '14 days'
        order by published_at desc limit 8) x), '[]'::jsonb),
    'rent', coalesce((select jsonb_agg(private.property_card(x.id) order by x.grp, x.published_at desc)
      from (select id, grp, published_at from v where transaction = 'rent' and not is_land
        order by grp, published_at desc limit 8) x), '[]'::jsonb),
    'sale', coalesce((select jsonb_agg(private.property_card(x.id) order by x.grp, x.published_at desc)
      from (select id, grp, published_at from v where transaction = 'sale' and not is_land
        order by grp, published_at desc limit 8) x), '[]'::jsonb),
    'land', coalesce((select jsonb_agg(private.property_card(x.id) order by x.grp, x.published_at desc)
      from (select id, grp, published_at from v where is_land
        order by grp, published_at desc limit 8) x), '[]'::jsonb));
$$;

-- ---------------------------------------------------------------- filtres (PUB-02)
create function public_api.get_search_facets(p_agency uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'types', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'icon', t.icon) order by t.position, t.name)
      from public.property_type t where t.agency_id = p_agency and t.is_active), '[]'::jsonb),
    'cities', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'slug', c.slug) order by c.name)
      from public.city c where exists (select 1 from public.neighborhood n
        where n.agency_id = p_agency and n.city_id = c.id and n.is_active)), '[]'::jsonb),
    'neighborhoods', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'name', n.name, 'slug', n.slug,
        'city_id', n.city_id) order by n.name)
      from public.neighborhood n where n.agency_id = p_agency and n.is_active), '[]'::jsonb),
    'features', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'icon', f.icon,
        'value_type', f.value_type, 'unit', f.unit, 'category', f.category) order by f.position, f.name)
      from public.feature f where f.agency_id = p_agency and f.is_active and f.is_filterable), '[]'::jsonb))
  where exists (select 1 from public.agency a where a.id = p_agency and a.status = 'active');
$$;

-- ---------------------------------------------------------------- textes légaux (PUB-15)
-- NULL quand l'agence n'a rien saisi : le site affiche alors le texte par défaut de la plateforme.
create function public_api.get_legal_text(p_agency uuid, p_kind public.legal_text_kind) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('kind', l.kind, 'body', l.body, 'published_at', l.published_at)
  from public.agency_legal_text l join public.agency a on a.id = l.agency_id and a.status = 'active'
  where l.agency_id = p_agency and l.kind = p_kind;
$$;

revoke all on all functions in schema public_api from public, anon, authenticated;
grant execute on function public_api.get_agency_by_host(text), public_api.search_properties(uuid, jsonb, text, int),
  public_api.get_property(uuid, text), public_api.get_similar_properties(uuid, uuid),
  public_api.get_home_sections(uuid), public_api.get_search_facets(uuid),
  public_api.get_legal_text(uuid, public.legal_text_kind)
  to anon, authenticated, service_role;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
revoke execute on function private.run_freshness() from authenticated;
