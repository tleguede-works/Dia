-- T-27 · Le jsonb public de l'agence nomme son adresse `address` : `address_text` est réservé à
-- l'adresse exacte d'un bien (security.md §Public Access, gate no-exact-address-in-public).
create or replace function public_api.get_agency_by_host(p_host text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', a.id, 'name', a.name, 'slug', a.slug, 'logo_path', a.logo_path,
    'primary_color', a.primary_color, 'secondary_color', a.secondary_color,
    'phone_e164', a.phone_e164, 'whatsapp_e164', a.whatsapp_e164, 'email', a.email,
    'address', a.address_text, 'opening_hours', a.opening_hours,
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
