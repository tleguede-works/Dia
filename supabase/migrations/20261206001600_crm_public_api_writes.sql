-- T-23 · Écritures publiques (E.9) : `submit_inquiry` et `track`. Exécutables par le rôle serveur
-- seulement : une Server Action les appelle après la vérification Turnstile (security.md §Public Access).
-- Propriétaire SQL : le module crm (décision du 2026-12-06) ; la limite de débit est celle de la plateforme.

-- ---------------------------------------------------------------- limite de débit (PUB-14, H.10)
-- Compte un appel dans la fenêtre d'une heure ; vrai tant que la limite n'est pas dépassée.
create function private.rate_limit_hit(p_key text, p_limit int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  insert into public.rate_limit (key, window_start, count)
  values (p_key, date_trunc('hour', now() at time zone 'utc') at time zone 'utc', 1)
  on conflict (key, window_start) do update set count = public.rate_limit.count + 1
  returning count into v_count;
  return v_count <= p_limit;
end $$;

-- Le numéro n'est jamais stocké en clair dans la table des limites : SHA-256 avec un sel propre à la base.
create function private.phone_key(p_phone text) returns text
language sql stable security definer set search_path = '' as $$
  select encode(extensions.digest(p_phone || (select s.value from private.secret s where s.name = 'phone_hash_salt'),
    'sha256'), 'hex');
$$;

create function private.purge_rate_limit() returns int
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  delete from public.rate_limit where window_start < now() - interval '3 hours';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- ---------------------------------------------------------------- demande d'information ou de visite
create function public_api.submit_inquiry(p_agency uuid, p_property_id uuid, p_kind public.inquiry_kind,
  p_name text, p_phone text, p_email text, p_message text, p_preferred_date date,
  p_preferred_period public.day_period, p_ip_hash text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  c_phone_limit constant int := 5;   -- H.10 : 5 envois par numéro et par heure
  c_ip_limit constant int := 20;     -- H.10 : 20 envois par IP et par heure
  c_horizon_days constant int := 30; -- PUB-07 : aujourd'hui à J+30
  v_prop public.property; v_settings public.agency_settings;
  v_name text := btrim(p_name); v_email text := nullif(lower(btrim(p_email)), '');
  v_message text := nullif(btrim(p_message), '');
  v_today date; v_contact uuid; v_inquiry uuid;
begin
  select s.* into v_settings from public.agency_settings s
  join public.agency a on a.id = s.agency_id and a.status = 'active' where s.agency_id = p_agency;
  if not found then perform private.fail('agency_not_found'); end if;
  select * into v_prop from private.visible_properties(p_agency) p where p.id = p_property_id;
  if not found then perform private.fail('property_not_found'); end if;

  -- Le schéma zod du serveur a déjà validé ; la base refuse tout de même ce qui casserait une règle.
  if char_length(coalesce(v_name, '')) not between 2 and 80 then perform private.fail('name_invalid'); end if;
  if p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$' then perform private.fail('phone_invalid'); end if;
  if v_email is not null and (char_length(v_email) > 200 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    perform private.fail('email_invalid');
  end if;
  if char_length(coalesce(v_message, '')) > 1000 then perform private.fail('message_too_long'); end if;
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{32,128}$' then perform private.fail('ip_hash_invalid'); end if;

  v_today := private.agency_today(p_agency);
  if p_kind = 'visit_request' then
    if v_settings.visit_booking_mode <> 'on_request' then perform private.fail('visit_not_offered'); end if;
    if v_prop.status <> 'published' then perform private.fail('property_reserved'); end if;
    if p_preferred_date is null or p_preferred_date not between v_today and v_today + c_horizon_days then
      perform private.fail('preferred_date_invalid');
    end if;
  else
    p_preferred_date := null;
    p_preferred_period := null;
  end if;

  -- Une limite dépassée annule tout : l'exception défait aussi les compteurs de cet appel.
  if not private.rate_limit_hit('phone:' || private.phone_key(p_phone), c_phone_limit)
     or not private.rate_limit_hit('ip:' || p_ip_hash, c_ip_limit) then
    perform private.fail('rate_limited');
  end if;

  -- H.5 : clé (agence, numéro) ; le nom est fixé à la création, l'e-mail ne remplit qu'un champ vide.
  -- Le consentement est celui de la case cochée du formulaire public (TRA-06).
  insert into public.contact (agency_id, full_name, phone_e164, email, consent_at, consent_source)
  values (p_agency, v_name, p_phone, v_email, now(), 'web_form')
  on conflict (agency_id, phone_e164) where deleted_at is null do update
    set email = coalesce(public.contact.email, excluded.email),
        stage = case when public.contact.stage = 'lost' then 'new'::public.contact_stage else public.contact.stage end
  returning id into v_contact;

  insert into public.inquiry (agency_id, contact_id, property_id, kind, submitted_name, message,
    preferred_date, preferred_period, source)
  values (p_agency, v_contact, p_property_id, p_kind, v_name, v_message, p_preferred_date,
    p_preferred_period, 'web_form')
  returning id into v_inquiry;

  return jsonb_build_object('inquiry_id', v_inquiry, 'response_delay_hours', v_settings.response_delay_hours);
end $$;

-- ---------------------------------------------------------------- compteurs (ADR-22)
-- Au plus une vue par IP, par bien et par heure ; les clics WhatsApp sont limités comme les envois par IP.
-- Les demandes sont comptées par le trigger de `inquiry`. Renvoie faux quand rien n'est compté ;
-- ne lève jamais d'erreur pour un bien inconnu : un compteur ne doit pas casser l'affichage.
create function public_api.track(p_agency uuid, p_property_id uuid, p_kind public.stat_kind, p_ip_hash text)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare c_click_limit constant int := 20; v_day date;
begin
  if p_kind = 'inquiry' or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{32,128}$' then return false; end if;
  if not exists (select 1 from private.visible_properties(p_agency) p where p.id = p_property_id) then
    return false;
  end if;
  if not private.rate_limit_hit('track:' || p_kind || ':' || p_property_id || ':' || p_ip_hash,
      case when p_kind = 'view' then 1 else c_click_limit end) then
    return false;
  end if;
  v_day := private.agency_today(p_agency);
  insert into public.property_daily_stats (agency_id, property_id, day, views, whatsapp_clicks)
  values (p_agency, p_property_id, v_day, (p_kind = 'view')::int, (p_kind = 'whatsapp_click')::int)
  on conflict (property_id, day) do update
    set views = public.property_daily_stats.views + (p_kind = 'view')::int,
        whatsapp_clicks = public.property_daily_stats.whatsapp_clicks + (p_kind = 'whatsapp_click')::int;
  return true;
end $$;

revoke all on function public_api.submit_inquiry(uuid, uuid, public.inquiry_kind, text, text, text, text, date,
  public.day_period, text) from public, anon, authenticated;
revoke all on function public_api.track(uuid, uuid, public.stat_kind, text) from public, anon, authenticated;
grant execute on function public_api.submit_inquiry(uuid, uuid, public.inquiry_kind, text, text, text, text, date,
  public.day_period, text) to service_role;
grant execute on function public_api.track(uuid, uuid, public.stat_kind, text) to service_role;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
revoke execute on function private.run_freshness() from authenticated;
revoke execute on function private.purge_rate_limit() from authenticated;
