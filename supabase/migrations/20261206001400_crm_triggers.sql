-- T-22 · Triggers du CRM : contacts (H.5, F.5), demandes (F.2), visites (F.3, H.1 du MVP), compteurs,
-- notifications des événements 3, 5 et 6 (matrice I).

-- ---------------------------------------------------------------- événements de contact
-- Seule exception : l'anonymisation efface la note et les noms, depuis le trigger `contact_trace` (profondeur 2),
-- sans toucher à une autre colonne (H.5).
create function private.contact_event_append_only() returns trigger
language plpgsql set search_path = '' as $$
begin
  if pg_trigger_depth() > 1
     and (old.id, old.agency_id, old.contact_id, old.type, old.author_user_id, old.created_at)
         is not distinct from (new.id, new.agency_id, new.contact_id, new.type, new.author_user_id, new.created_at)
     and not (new.data ? 'note') then
    return new;
  end if;
  perform private.fail('contact_event_append_only');
  return null;
end $$;
-- Les suppressions en cascade (suppression d'une agence par script) passent par le rôle serveur.
create trigger contact_event_no_update before update on public.contact_event
  for each row execute function private.contact_event_append_only();
create function private.contact_event_no_user_delete() returns trigger
language plpgsql set search_path = '' as $$
begin
  if private.is_user_context() then perform private.fail('contact_event_append_only'); end if;
  return old;
end $$;
create trigger contact_event_no_delete before delete on public.contact_event
  for each row execute function private.contact_event_no_user_delete();

-- ---------------------------------------------------------------- contact : garde et trace
create function private.contact_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.agency_id <> old.agency_id then perform private.fail('contact_immutable'); end if;
  -- Un contact anonymisé est figé : l'opération est irréversible (H.5).
  if old.deleted_at is not null then perform private.fail('contact_anonymized'); end if;
  if new.deleted_at is not null then
    if private.is_user_context() and private.has_perm(old.agency_id, 'contact.delete') is distinct from 'all' then
      perform private.fail('forbidden_anonymize');
    end if;
    new.full_name := 'Contact supprimé';
    new.phone_e164 := null;
    new.email := null;
    new.consent_at := null;
  end if;
  return new;
end $$;
create trigger contact_guard before update on public.contact
  for each row execute function private.contact_guard();

-- Étape, changement de nom et anonymisation écrivent un `contact_event` ; l'anonymisation efface aussi
-- le nom saisi et le message des demandes, et la note des événements (H.5).
create function private.contact_trace() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.deleted_at is not null and old.deleted_at is null then
    update public.inquiry set submitted_name = null, message = null
    where agency_id = new.agency_id and contact_id = new.id;
    -- Les anciens et nouveaux noms d'un `name_change` sont des données personnelles : ils partent aussi.
    update public.contact_event
    set data = case when type = 'name_change' then '{}'::jsonb else data - 'note' end
    where agency_id = new.agency_id and contact_id = new.id;
    insert into public.contact_event (agency_id, contact_id, type, author_user_id)
    values (new.agency_id, new.id, 'anonymized', auth.uid());
    perform private.audit(new.agency_id, 'contact.anonymized', 'contact', new.id);
    return new;
  end if;
  if new.full_name is distinct from old.full_name then
    insert into public.contact_event (agency_id, contact_id, type, data, author_user_id)
    values (new.agency_id, new.id, 'name_change',
      jsonb_build_object('from', old.full_name, 'to', new.full_name), auth.uid());
  end if;
  if new.stage is distinct from old.stage then
    insert into public.contact_event (agency_id, contact_id, type, data, author_user_id)
    values (new.agency_id, new.id, 'stage_change',
      jsonb_build_object('from', old.stage, 'to', new.stage), auth.uid());
  end if;
  return new;
end $$;
create trigger contact_trace after update on public.contact
  for each row execute function private.contact_trace();

-- ---------------------------------------------------------------- demande (F.2)
create function private.inquiry_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.agency_id <> old.agency_id or new.property_id <> old.property_id
     or new.contact_id <> old.contact_id or new.kind <> old.kind then
    perform private.fail('inquiry_immutable');
  end if;
  if new.status is distinct from old.status then
    if not (old.status in ('new', 'qualified') and new.status in ('qualified', 'refused', 'closed', 'converted')
            and not (old.status = 'qualified' and new.status = 'qualified')) then
      perform private.fail('inquiry_transition_invalid');
    end if;
    -- Premier passage hors de `new` : sert à la métrique « traitées en moins de 24 h ».
    if old.status = 'new' then
      new.handled_at := coalesce(new.handled_at, now());
      new.handled_by_user_id := coalesce(new.handled_by_user_id, auth.uid());
    end if;
  end if;
  return new;
end $$;
create trigger inquiry_guard before update on public.inquiry
  for each row execute function private.inquiry_guard();

-- Nouvelle demande (I-3) : l'agent du bien s'il est actif et a inquiry.read, sinon les membres avec
-- inquiry.process = all. Le compteur du jour monte dans la même transaction (ADR-22).
create function private.inquiry_created() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_agent uuid; v_payload jsonb;
begin
  v_payload := jsonb_build_object('inquiry_id', new.id, 'property_id', new.property_id, 'kind', new.kind);
  select m.user_id into v_agent
  from public.property p
  join public.membership m on m.id = p.agent_id and m.is_active
  join public.role_permission rp on rp.role_id = m.role_id and rp.permission_key = 'inquiry.read'
  where p.id = new.property_id;
  if v_agent is not null then
    perform private.notify(new.agency_id, v_agent, 'inquiry.new', v_payload);
  else
    perform private.notify_members(new.agency_id, 'inquiry.process', 'inquiry.new', v_payload);
  end if;
  insert into public.property_daily_stats (agency_id, property_id, day, inquiries)
  values (new.agency_id, new.property_id, private.agency_today(new.agency_id), 1)
  on conflict (property_id, day) do update set inquiries = public.property_daily_stats.inquiries + 1;
  return new;
end $$;
create trigger inquiry_created after insert on public.inquiry
  for each row execute function private.inquiry_created();

-- ---------------------------------------------------------------- visite (F.3)
create function private.visit_before_write() returns trigger
language plpgsql set search_path = '' as $$
declare v_user boolean := private.is_user_context(); v_duration int; v_now timestamptz := now();
begin
  if tg_op = 'UPDATE' then
    if new.agency_id <> old.agency_id or new.property_id <> old.property_id
       or new.contact_id <> old.contact_id then
      perform private.fail('visit_immutable');
    end if;
    if old.status in ('done', 'no_show', 'cancelled') then perform private.fail('visit_terminal'); end if;
  end if;

  -- Durée : `ends_at = starts_at + visit_duration_min` (E.5).
  if tg_op = 'INSERT' or new.starts_at is distinct from old.starts_at then
    select visit_duration_min into v_duration from public.agency_settings where agency_id = new.agency_id;
    new.ends_at := new.starts_at + make_interval(mins => coalesce(v_duration, 60));
  end if;

  -- L'agent affecté est actif et peut être affecté (visit.be_assigned).
  if new.agent_id is not null and (tg_op = 'INSERT' or new.agent_id is distinct from old.agent_id) then
    if not exists (
      select 1 from public.membership m join public.role_permission rp on rp.role_id = m.role_id
      where m.id = new.agent_id and m.agency_id = new.agency_id and m.is_active
        and rp.permission_key = 'visit.be_assigned'
    ) then perform private.fail('agent_not_assignable'); end if;
  end if;

  if tg_op = 'INSERT' then
    if v_user then
      if private.has_perm(new.agency_id, 'visit.assign') is distinct from 'all' then
        perform private.fail('forbidden_assign');
      end if;
      new.created_by_user_id := auth.uid();
      new.booked_by := 'member';
    end if;
    if new.status <> 'assigned' then perform private.fail('visit_transition_invalid'); end if;
    return new;
  end if;

  if v_user then
    if new.agent_id is distinct from old.agent_id or new.starts_at is distinct from old.starts_at then
      if private.has_perm(old.agency_id, 'visit.assign') is distinct from 'all' then
        perform private.fail('forbidden_assign');
      end if;
    end if;
    if new.status = 'cancelled' and old.status <> 'cancelled' then
      if private.has_perm(old.agency_id, 'visit.cancel') is distinct from 'all' then
        perform private.fail('forbidden_cancel');
      end if;
      new.cancelled_by := 'agency';
      new.cancelled_at := v_now;
    elsif new.status in ('done', 'no_show') and new.status <> old.status then
      if not private.scope_covers(old.agency_id, 'visit.update_status',
          old.agent_id is not distinct from private.my_member_id(old.agency_id)) then
        perform private.fail('forbidden_update_status');
      end if;
    elsif new.status is distinct from old.status and not (old.status = 'to_reassign' and new.status = 'assigned') then
      perform private.fail('visit_transition_invalid');
    end if;
  end if;

  if new.status is distinct from old.status then
    if not (
      (old.status in ('assigned', 'to_reassign') and new.status = 'cancelled')
      or (old.status = 'assigned' and new.status in ('done', 'no_show', 'to_reassign'))
      or (old.status = 'to_reassign' and new.status = 'assigned')
    ) then perform private.fail('visit_transition_invalid'); end if;
    -- « Effectuée » et « absent » seulement après l'heure de début (F.3).
    if new.status in ('done', 'no_show') and new.starts_at > v_now then
      perform private.fail('visit_not_started');
    end if;
  end if;
  return new;
end $$;
create trigger visit_before_write before insert or update on public.visit
  for each row execute function private.visit_before_write();

-- Étape du contact (F.5), notifications 5 et 6 (matrice I), trace de la création.
create function private.visit_after_write() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_stage public.contact_stage; v_agent_user uuid; v_payload jsonb; v_active int;
begin
  v_payload := jsonb_build_object('visit_id', new.id, 'property_id', new.property_id, 'starts_at', new.starts_at);
  select user_id into v_agent_user from public.membership where id = new.agent_id;
  select stage into v_stage from public.contact
  where agency_id = new.agency_id and id = new.contact_id and deleted_at is null;

  if new.status = 'assigned' and v_stage in ('new', 'lost') then
    update public.contact set stage = 'visit_scheduled' where agency_id = new.agency_id and id = new.contact_id;
  elsif new.status = 'done' and v_stage = 'visit_scheduled' then
    update public.contact set stage = 'visited' where agency_id = new.agency_id and id = new.contact_id;
  elsif tg_op = 'UPDATE' and new.status in ('cancelled', 'no_show') and v_stage = 'visit_scheduled' then
    select count(*) into v_active from public.visit
    where agency_id = new.agency_id and contact_id = new.contact_id and status in ('assigned', 'to_reassign');
    if v_active = 0 then
      update public.contact set stage = 'new' where agency_id = new.agency_id and id = new.contact_id;
    end if;
  end if;

  -- 5 : visite programmée ou modifiée, à l'agent. 6 : annulée, à l'agent et aux membres qui affectent
  -- (le cas « bien indisponible » a son propre message, H.9).
  if new.status = 'assigned' and v_agent_user is not null
     and (tg_op = 'INSERT' or new.agent_id is distinct from old.agent_id or new.starts_at is distinct from old.starts_at) then
    perform private.notify(new.agency_id, v_agent_user, 'visit.scheduled', v_payload);
  elsif tg_op = 'UPDATE' and new.status = 'cancelled' and old.status <> 'cancelled'
        and new.cancel_reason is distinct from 'property_unavailable' then
    if v_agent_user is not null then
      perform private.notify(new.agency_id, v_agent_user, 'visit.cancelled', v_payload);
    end if;
    perform private.notify_members(new.agency_id, 'visit.assign', 'visit.cancelled', v_payload,
      p_except_user => v_agent_user);
  end if;
  return new;
end $$;
create trigger visit_after_write after insert or update on public.visit
  for each row execute function private.visit_after_write();

revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
revoke execute on function private.run_freshness() from authenticated;
