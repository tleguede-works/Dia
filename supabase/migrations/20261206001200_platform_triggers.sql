-- T-22 · Triggers de la plateforme : audit, notifications, profil à l'inscription, équipe, rôles.
-- Les gardes sont SECURITY INVOKER : `private.is_user_context()` voit le rôle de l'appelant et
-- laisse passer le serveur (rôle propriétaire ou service_role). Les triggers qui écrivent ailleurs
-- (événements, notifications, journal) sont SECURITY DEFINER.

-- Vrai quand l'appel vient d'un jeton de membre ou d'un anonyme, faux pour le serveur et les migrations.
create function private.is_user_context() returns boolean
language sql stable set search_path = '' as $$
  select current_user in ('authenticated', 'anon');
$$;

create function private.fail(p_code text) returns void
language plpgsql set search_path = '' as $$
begin
  raise exception '%', p_code using errcode = 'P0001';
end $$;

-- ---------------------------------------------------------------- journal d'audit
create function private.audit(p_agency uuid, p_action text, p_table text, p_target uuid,
  p_before jsonb default null, p_after jsonb default null) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (agency_id, actor_user_id, action, target_table, target_id, before, after)
  values (p_agency, auth.uid(), p_action, p_table, p_target, p_before, p_after);
$$;

-- Insertion seule : aucune ligne ne se modifie ni ne se supprime ; la seule mise à jour admise est
-- le détachement de l'agence (`on delete set null`), qui ne change aucune autre colonne.
create function private.audit_log_append_only() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform private.fail('audit_log_append_only');
  end if;
  if new.agency_id is not null
     or (old.id, old.actor_user_id, old.action, old.target_table, old.target_id, old.before, old.after, old.created_at)
        is distinct from
        (new.id, new.actor_user_id, new.action, new.target_table, new.target_id, new.before, new.after, new.created_at)
  then
    perform private.fail('audit_log_append_only');
  end if;
  return new;
end $$;
create trigger audit_log_append_only before update or delete on public.audit_log
  for each row execute function private.audit_log_append_only();

-- ---------------------------------------------------------------- notifications (I, ADR-10)
-- Une ligne par canal, écrite dans la transaction de l'action ; /api/jobs/notifications l'envoie.
create function private.notify(p_agency uuid, p_user uuid, p_event text, p_payload jsonb default '{}'::jsonb,
  p_channels public.notification_channel[] default array['in_app', 'email']::public.notification_channel[])
returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text;
begin
  if 'in_app' = any (p_channels) then
    insert into public.notification (agency_id, recipient_user_id, event_type, channel, payload)
    values (p_agency, p_user, p_event, 'in_app', p_payload);
  end if;
  if 'email' = any (p_channels) then
    select lower(u.email) into v_email from auth.users u where u.id = p_user;
    if v_email is not null then
      insert into public.notification (agency_id, recipient_user_id, recipient_email, event_type, channel, payload)
      values (p_agency, p_user, v_email, p_event, 'email', p_payload);
    end if;
  end if;
end $$;

-- Destinataires désignés par permission, jamais par nom de rôle (matrice I).
create function private.notify_members(p_agency uuid, p_perm text, p_event text,
  p_payload jsonb default '{}'::jsonb,
  p_channels public.notification_channel[] default array['in_app', 'email']::public.notification_channel[],
  p_scope public.permission_scope default 'all', p_except_user uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in
    select distinct m.user_id
    from public.membership m
    join public.role_permission rp on rp.role_id = m.role_id and rp.permission_key = p_perm
    where m.agency_id = p_agency and m.is_active and rp.scope = p_scope
      and m.user_id is distinct from p_except_user
  loop
    perform private.notify(p_agency, r.user_id, p_event, p_payload, p_channels);
  end loop;
end $$;

-- ---------------------------------------------------------------- profil à l'inscription
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profile (user_id, email) values (new.id, lower(new.email))
  on conflict (user_id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------- rôles et permissions
create function private.role_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') and old.is_system then
    perform private.fail('system_role_locked');
  end if;
  return coalesce(new, old);
end $$;
create trigger role_guard before update or delete on public.role
  for each row execute function private.role_guard();

-- `own` seulement pour une permission qui le supporte (E.1).
create function private.role_permission_scope() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.scope = 'own' and not exists (
    select 1 from public.permission p where p.key = new.permission_key and p.supports_own
  ) then
    perform private.fail('scope_own_unsupported');
  end if;
  return new;
end $$;
create trigger role_permission_scope before insert or update on public.role_permission
  for each row execute function private.role_permission_scope();

-- ---------------------------------------------------------------- équipe (BO-13, BO-23)
create function private.membership_guard() returns trigger
language plpgsql set search_path = '' as $$
declare v_was_manager boolean; v_is_manager boolean; v_other int;
begin
  if tg_op = 'UPDATE' and old.is_active and (not new.is_active or new.role_id <> old.role_id) then
    select r.key = 'manager' into v_was_manager from public.role r where r.id = old.role_id;
    select r.key = 'manager' into v_is_manager from public.role r where r.id = new.role_id;
    if v_was_manager and (not new.is_active or not coalesce(v_is_manager, false)) then
      select count(*) into v_other from public.membership m join public.role r on r.id = m.role_id
      where m.agency_id = old.agency_id and m.is_active and r.key = 'manager' and m.id <> old.id;
      if v_other = 0 then perform private.fail('last_manager'); end if;
    end if;
  end if;
  if tg_op = 'UPDATE' and old.is_active and not new.is_active then
    if private.is_user_context() and new.user_id = auth.uid() then
      perform private.fail('self_deactivation');
    end if;
    new.deactivated_at := coalesce(new.deactivated_at, now());
    if private.is_user_context() then new.deactivated_by_user_id := auth.uid(); end if;
  end if;
  if tg_op = 'UPDATE' and not old.is_active and new.is_active then
    new.deactivated_at := null;
    new.deactivated_by_user_id := null;
  end if;
  return new;
end $$;
create trigger membership_guard before update on public.membership
  for each row execute function private.membership_guard();

-- Un membre désactivé : ses visites à venir passent `to_reassign` (F.3), les membres qui affectent
-- et ceux qui gèrent l'équipe sont prévenus (I-7, I-8), et le journal en garde la trace.
create function private.membership_deactivated() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  if not (old.is_active and not new.is_active) then return new; end if;
  for v in
    update public.visit set status = 'to_reassign'
    where agent_id = new.id and status = 'assigned' and starts_at >= now()
    returning id, property_id, starts_at
  loop
    perform private.notify_members(new.agency_id, 'visit.assign', 'visit.to_reassign',
      jsonb_build_object('visit_id', v.id, 'property_id', v.property_id, 'starts_at', v.starts_at));
  end loop;
  perform private.notify_members(new.agency_id, 'team.manage', 'member.deactivated',
    jsonb_build_object('membership_id', new.id), array['in_app']::public.notification_channel[],
    'all', auth.uid());
  perform private.audit(new.agency_id, 'member.deactivated', 'membership', new.id,
    jsonb_build_object('is_active', true), jsonb_build_object('is_active', false));
  return new;
end $$;
create trigger membership_deactivated after update on public.membership
  for each row execute function private.membership_deactivated();

-- Un rôle changé de membre est aussi une décision d'équipe : elle laisse une trace.
create function private.membership_role_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role_id <> old.role_id then
    perform private.audit(new.agency_id, 'member.role_changed', 'membership', new.id,
      jsonb_build_object('role_id', old.role_id), jsonb_build_object('role_id', new.role_id));
  end if;
  return new;
end $$;
create trigger membership_role_changed after update on public.membership
  for each row execute function private.membership_role_changed();

revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
