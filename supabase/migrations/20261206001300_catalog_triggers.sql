-- T-22 · Triggers du catalogue : référence, slug, transitions de statut (F.1), mise en avant (H.6),
-- photos (H.4), caractéristiques, bien devenu indisponible (H.9), compteurs, fraîcheur (H.3).

-- ---------------------------------------------------------------- référence et slug (H.10)
-- `{ref_prefix}-{numéro sur 4 chiffres}`, attribuée à la création, jamais réutilisée : le compteur
-- de l'agence ne revient jamais en arrière, même si le bien est supprimé.
create function private.property_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_prefix text; v_number int;
begin
  update public.agency set next_property_number = next_property_number + 1
  where id = new.agency_id
  returning ref_prefix, next_property_number - 1 into v_prefix, v_number;
  if v_prefix is null then perform private.fail('agency_missing'); end if;
  new.reference := v_prefix || '-' || lpad(v_number::text, 4, '0');
  -- Par défaut l'agent du bien est son auteur (E.3).
  if new.agent_id is null then new.agent_id := private.my_member_id(new.agency_id); end if;
  if new.created_by_user_id is null then new.created_by_user_id := auth.uid(); end if;
  return new;
end $$;
create trigger property_before_insert before insert on public.property
  for each row execute function private.property_before_insert();

-- Le slug suit le titre ; l'URL publique redirige vers le bon (H.10).
create function private.property_slug() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.title is not null and (tg_op = 'INSERT' or new.title is distinct from old.title or new.slug is null) then
    new.slug := coalesce(nullif(private.slugify(new.title), ''), 'bien');
  end if;
  return new;
end $$;
create trigger property_slug before insert or update on public.property
  for each row execute function private.property_slug();

-- ---------------------------------------------------------------- statut et mise en avant
-- Date « aujourd'hui » dans le fuseau de l'agence (H.6 : jusqu'à 23:59:59 ce jour-là).
create function private.agency_today(p_agency uuid) returns date
language sql stable security definer set search_path = '' as $$
  select (now() at time zone coalesce(
    (select s.timezone from public.agency_settings s where s.agency_id = p_agency), 'Africa/Lome'))::date;
$$;

create function private.property_guard() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_user boolean := private.is_user_context();
  v_photos int; v_covers int; v_min int; v_max int; v_active int; v_today date;
begin
  if new.agency_id <> old.agency_id or new.reference <> old.reference then
    perform private.fail('property_immutable');
  end if;

  if new.status is distinct from old.status then
    -- Transitions admises (F.1). Les statuts de la v3 ne sont atteignables par aucune transition.
    if not (
      (old.status = 'draft' and new.status in ('published', 'archived'))
      or (old.status = 'published' and new.status in ('reserved', 'rented', 'sold', 'draft', 'archived'))
      or (old.status = 'reserved' and new.status in ('published', 'rented', 'sold', 'draft', 'archived'))
      or (old.status in ('rented', 'sold') and new.status in ('published', 'archived'))
      or (old.status = 'archived' and new.status = 'draft')
    ) then
      perform private.fail('property_transition_invalid');
    end if;
    if new.status = 'rented' and new.transaction is distinct from 'rent' then
      perform private.fail('property_transition_invalid');
    end if;
    if new.status = 'sold' and new.transaction is distinct from 'sale' then
      perform private.fail('property_transition_invalid');
    end if;

    if v_user then
      -- Publier, dépublier ou remettre en ligne : property.publish ; archiver ou rouvrir : property.archive.
      if (new.status = 'published' and old.status in ('draft', 'rented', 'sold'))
         or (new.status = 'draft' and old.status in ('published', 'reserved')) then
        if private.has_perm(old.agency_id, 'property.publish') is distinct from 'all' then
          perform private.fail('forbidden_publish');
        end if;
      elsif new.status = 'archived' or old.status = 'archived' then
        if private.has_perm(old.agency_id, 'property.archive') is distinct from 'all' then
          perform private.fail('forbidden_archive');
        end if;
      end if;
    end if;

    if new.status = 'published' and old.status = 'draft' then
      select count(*), count(*) filter (where is_cover) into v_photos, v_covers
      from public.property_media where property_id = new.id;
      select min_photos into v_min from public.agency_settings where agency_id = new.agency_id;
      if v_photos < coalesce(v_min, 3) then perform private.fail('publish_min_photos'); end if;
      if v_covers <> 1 then perform private.fail('publish_cover'); end if;
      new.published_at := now();
      new.availability_confirmed_at := now();
    elsif new.status = 'published' and old.status in ('rented', 'sold') then
      new.availability_confirmed_at := now();
    end if;
    if new.status = 'published' then
      new.freshness_notified_at := null; new.hidden_notified_at := null;
    end if;
    if new.status = 'archived' then new.archived_at := now(); end if;
    if old.status = 'archived' then new.archived_at := null; end if;
  end if;

  -- Mise en avant : property.feature, et au plus max_featured biens actifs (H.6).
  if new.featured_until is distinct from old.featured_until and new.featured_until is not null then
    if v_user and private.has_perm(old.agency_id, 'property.feature') is distinct from 'all' then
      perform private.fail('forbidden_feature');
    end if;
    v_today := private.agency_today(new.agency_id);
    if new.featured_until >= v_today then
      select max_featured into v_max from public.agency_settings where agency_id = new.agency_id;
      select count(*) into v_active from public.property p
      where p.agency_id = new.agency_id and p.id <> new.id and p.featured_until >= v_today;
      if v_active >= coalesce(v_max, 6) then perform private.fail('max_featured'); end if;
    end if;
  end if;
  return new;
end $$;
create trigger property_guard before update on public.property
  for each row execute function private.property_guard();

-- H.9 : un bien visible devient indisponible. Les visites à venir sont annulées par le système ;
-- l'agent de chaque visite et les membres qui affectent sont prévenus. Les demandes restent ouvertes.
create function private.property_unavailable() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  if not (old.status in ('published', 'reserved') and new.status in ('rented', 'sold', 'draft', 'archived')) then
    return new;
  end if;
  for v in
    update public.visit set status = 'cancelled', cancelled_by = 'system',
      cancel_reason = 'property_unavailable', cancelled_at = now()
    where property_id = new.id and status in ('assigned', 'to_reassign') and starts_at > now()
    returning id, agent_id, starts_at
  loop
    perform private.notify_members(new.agency_id, 'visit.assign', 'visit.property_unavailable',
      jsonb_build_object('visit_id', v.id, 'property_id', new.id, 'starts_at', v.starts_at));
    if v.agent_id is not null then
      perform private.notify(new.agency_id, (select m.user_id from public.membership m where m.id = v.agent_id),
        'visit.property_unavailable',
        jsonb_build_object('visit_id', v.id, 'property_id', new.id, 'starts_at', v.starts_at))
      where not exists (  -- l'agent est déjà prévenu s'il a lui-même visit.assign = all
        select 1 from public.membership m2 join public.role_permission rp on rp.role_id = m2.role_id
        where m2.id = v.agent_id and rp.permission_key = 'visit.assign' and rp.scope = 'all');
    end if;
  end loop;
  perform private.audit(new.agency_id, 'property.status_changed', 'property', new.id,
    jsonb_build_object('status', old.status), jsonb_build_object('status', new.status));
  return new;
end $$;
create trigger property_unavailable after update of status on public.property
  for each row execute function private.property_unavailable();

-- ---------------------------------------------------------------- caractéristiques
create function private.property_feature_value() returns trigger
language plpgsql set search_path = '' as $$
declare v_type public.feature_value_type;
begin
  select value_type into v_type from public.feature where agency_id = new.agency_id and id = new.feature_id;
  if (v_type = 'bool' and new.value_bool is null)
     or (v_type = 'number' and new.value_number is null)
     or (v_type = 'text' and new.value_text is null) then
    perform private.fail('feature_value_mismatch');
  end if;
  return new;
end $$;
create trigger property_feature_value before insert or update on public.property_feature
  for each row execute function private.property_feature_value();

-- ---------------------------------------------------------------- photos (H.4)
create function private.property_media_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  select count(*) into v_count from public.property_media where property_id = new.property_id;
  if v_count >= 30 then perform private.fail('media_max'); end if;
  -- La première photo est la couverture ; une nouvelle couverture remplace l'ancienne.
  if v_count = 0 then new.is_cover := true; end if;
  if new.is_cover and v_count > 0 then
    update public.property_media set is_cover = false where property_id = new.property_id and is_cover;
  end if;
  return new;
end $$;
create trigger property_media_before_insert before insert on public.property_media
  for each row execute function private.property_media_before_insert();

create function private.property_media_before_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if pg_trigger_depth() > 1 then return new; end if;  -- mise à jour déclenchée par un autre trigger de ce fichier
  if new.property_id <> old.property_id then perform private.fail('media_immutable'); end if;
  if new.is_cover and not old.is_cover then
    update public.property_media set is_cover = false where property_id = new.property_id and is_cover;
  elsif old.is_cover and not new.is_cover then
    perform private.fail('cover_required');  -- on change de couverture en en désignant une autre
  end if;
  return new;
end $$;
create trigger property_media_before_update before update on public.property_media
  for each row execute function private.property_media_before_update();

-- Suppression : refusée sous le minimum sur un bien visible ; si la couverture part, la première photo la remplace.
create function private.property_media_before_delete() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_status public.property_status; v_count int; v_min int;
begin
  select status into v_status from public.property where id = old.property_id;
  if v_status in ('published', 'reserved') then
    select count(*) into v_count from public.property_media where property_id = old.property_id;
    select s.min_photos into v_min from public.agency_settings s where s.agency_id = old.agency_id;
    if v_count - 1 < coalesce(v_min, 3) then perform private.fail('media_min'); end if;
  end if;
  return old;
end $$;
create trigger property_media_before_delete before delete on public.property_media
  for each row execute function private.property_media_before_delete();

create function private.property_media_after_delete() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.is_cover then
    update public.property_media set is_cover = true
    where id = (select id from public.property_media where property_id = old.property_id
      order by position, created_at limit 1);
  end if;
  return old;
end $$;
create trigger property_media_after_delete after delete on public.property_media
  for each row execute function private.property_media_after_delete();

-- ---------------------------------------------------------------- fraîcheur (H.3)
-- Appelée chaque jour à 06:00 UTC par pg_cron (T-23). Le statut ne change jamais : seul le message part,
-- une fois à J+30 et une fois à J+45, jusqu'à la prochaine confirmation.
create function private.run_freshness() returns int
language plpgsql security definer set search_path = '' as $$
declare p record; v_count int := 0;
begin
  for p in
    select pr.id, pr.agency_id, pr.agent_id, pr.availability_confirmed_at,
      pr.freshness_notified_at, pr.hidden_notified_at
    from public.property pr join public.agency a on a.id = pr.agency_id and a.status = 'active'
    where pr.status in ('published', 'reserved')
      and pr.availability_confirmed_at < now() - interval '30 days'
  loop
    if p.freshness_notified_at is null then
      perform private.notify_freshness(p.agency_id, p.id, p.agent_id, 'property.stale', false);
      update public.property set freshness_notified_at = now() where id = p.id;
      v_count := v_count + 1;
    end if;
    if p.availability_confirmed_at < now() - interval '45 days' and p.hidden_notified_at is null then
      perform private.notify_freshness(p.agency_id, p.id, p.agent_id, 'property.hidden', true);
      update public.property set hidden_notified_at = now() where id = p.id;
      v_count := v_count + 1;
    end if;
  end loop;
  return v_count;
end $$;

-- #9 et #10 : l'agent du bien s'il a property.confirm, sinon les membres avec property.confirm = all ;
-- #10 y ajoute les membres avec property.publish = all.
create function private.notify_freshness(p_agency uuid, p_property uuid, p_agent uuid, p_event text,
  p_with_publishers boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid; v_payload jsonb := jsonb_build_object('property_id', p_property);
begin
  select m.user_id into v_user
  from public.membership m join public.role_permission rp on rp.role_id = m.role_id
  where m.id = p_agent and m.is_active and rp.permission_key = 'property.confirm';
  if v_user is not null then
    perform private.notify(p_agency, v_user, p_event, v_payload);
  else
    perform private.notify_members(p_agency, 'property.confirm', p_event, v_payload);
  end if;
  if p_with_publishers then
    perform private.notify_members(p_agency, 'property.publish', p_event, v_payload,
      p_except_user => v_user);
  end if;
end $$;

revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
-- Le job n'est exécutable que par le serveur et pg_cron.
revoke execute on function private.run_freshness() from authenticated;
