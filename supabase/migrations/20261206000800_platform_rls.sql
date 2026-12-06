-- T-21 · Droits de table et politiques RLS (E.1 à E.7, G.2, G.3).
-- Deux couches : GRANT au rôle `authenticated` (colonnes comprises) puis politiques par ligne.
-- `anon` n'a aucun droit sur une table (TRA-02, TRA-03). Le rôle serveur (`service_role`) garde ses
-- droits de Supabase ; il n'est utilisé que par src/server/admin/.
-- Les transitions fines (statut d'un bien, anonymisation, dernier gestionnaire) sont des triggers (T-22).

revoke all on all tables in schema public from authenticated;
alter default privileges in schema public revoke all on tables from authenticated;

-- ---------------------------------------------------------------- plateforme
grant select on public.agency to authenticated;
grant update (name, logo_path, primary_color, secondary_color, phone_e164, whatsapp_e164,
  email, address_text, opening_hours, city_id) on public.agency to authenticated;
create policy agency_select on public.agency for select to authenticated
  using (private.is_member(id));
create policy agency_update on public.agency for update to authenticated
  using (private.has_perm(id, 'settings.manage') = 'all')
  with check (private.has_perm(id, 'settings.manage') = 'all');

grant select on public.agency_domain to authenticated;
create policy agency_domain_select on public.agency_domain for select to authenticated
  using (private.is_member(agency_id));

grant select on public.agency_settings to authenticated;
grant update (timezone, visit_booking_mode, default_visit_fee, min_photos, max_featured,
  response_delay_hours, visit_duration_min) on public.agency_settings to authenticated;
create policy agency_settings_select on public.agency_settings for select to authenticated
  using (private.is_member(agency_id));
create policy agency_settings_update on public.agency_settings for update to authenticated
  using (private.has_perm(agency_id, 'settings.manage') = 'all')
  with check (private.has_perm(agency_id, 'settings.manage') = 'all');

grant select on public.agency_legal_text to authenticated;
grant insert (agency_id, kind, body, published_at) on public.agency_legal_text to authenticated;
grant update (body, published_at) on public.agency_legal_text to authenticated;
create policy agency_legal_text_select on public.agency_legal_text for select to authenticated
  using (private.is_member(agency_id));
create policy agency_legal_text_insert on public.agency_legal_text for insert to authenticated
  with check (private.has_perm(agency_id, 'settings.manage') = 'all');
create policy agency_legal_text_update on public.agency_legal_text for update to authenticated
  using (private.has_perm(agency_id, 'settings.manage') = 'all')
  with check (private.has_perm(agency_id, 'settings.manage') = 'all');

-- Un profil se lit et s'écrit soi-même ; l'annuaire de l'équipe passe par public.team_directory.
grant select on public.profile to authenticated;
grant insert (user_id, full_name, phone_e164, email) on public.profile to authenticated;
grant update (full_name, phone_e164) on public.profile to authenticated;
create policy profile_select on public.profile for select to authenticated
  using (user_id = auth.uid());
create policy profile_insert on public.profile for insert to authenticated
  with check (user_id = auth.uid());
create policy profile_update on public.profile for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select on public.role to authenticated;
create policy role_select on public.role for select to authenticated
  using (is_system or (agency_id is not null and private.is_member(agency_id)));

grant select on public.permission to authenticated;
create policy permission_select on public.permission for select to authenticated using (true);

grant select on public.role_permission to authenticated;
create policy role_permission_select on public.role_permission for select to authenticated
  using (exists (select 1 from public.role r where r.id = role_id));

grant select on public.membership to authenticated;
grant insert (agency_id, user_id, role_id) on public.membership to authenticated;
grant update (role_id, is_active, deactivated_at, deactivated_by_user_id) on public.membership to authenticated;
create policy membership_select on public.membership for select to authenticated
  using (private.is_member(agency_id));
create policy membership_insert on public.membership for insert to authenticated
  with check (private.has_perm(agency_id, 'team.manage') = 'all');
create policy membership_update on public.membership for update to authenticated
  using (private.has_perm(agency_id, 'team.manage') = 'all')
  with check (private.has_perm(agency_id, 'team.manage') = 'all');

-- Le hachage du jeton ne se relit jamais depuis le navigateur.
grant select (id, agency_id, kind, email, role_id, invited_by_user_id, expires_at, accepted_at,
  revoked_at, created_at, updated_at) on public.invitation to authenticated;
grant insert (agency_id, kind, email, role_id, token_hash, invited_by_user_id, expires_at)
  on public.invitation to authenticated;
grant update (revoked_at) on public.invitation to authenticated;
create policy invitation_select on public.invitation for select to authenticated
  using (private.has_perm(agency_id, 'team.manage') = 'all');
create policy invitation_insert on public.invitation for insert to authenticated
  with check (private.has_perm(agency_id, 'team.manage') = 'all');
create policy invitation_update on public.invitation for update to authenticated
  using (private.has_perm(agency_id, 'team.manage') = 'all')
  with check (private.has_perm(agency_id, 'team.manage') = 'all');

-- audit_log (lecture en v1) et rate_limit : aucune ligne visible ni modifiable depuis un jeton.
-- Une politique explicite plutôt que l'absence de politique : la règle du dépôt exige les deux.
create policy audit_log_closed on public.audit_log for all to authenticated using (false) with check (false);
create policy rate_limit_closed on public.rate_limit for all to authenticated using (false) with check (false);

-- ---------------------------------------------------------------- catalogue
grant select on public.city to authenticated;
create policy city_select on public.city for select to authenticated using (true);

do $$
declare t text;
begin
  foreach t in array array['neighborhood', 'property_type', 'feature'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format($p$create policy %1$I_select on public.%1$I for select to authenticated
      using (private.is_member(agency_id))$p$, t);
    execute format($p$create policy %1$I_insert on public.%1$I for insert to authenticated
      with check (private.has_perm(agency_id, 'catalog.manage') = 'all')$p$, t);
    execute format($p$create policy %1$I_update on public.%1$I for update to authenticated
      using (private.has_perm(agency_id, 'catalog.manage') = 'all')
      with check (private.has_perm(agency_id, 'catalog.manage') = 'all')$p$, t);
    execute format($p$create policy %1$I_delete on public.%1$I for delete to authenticated
      using (private.has_perm(agency_id, 'catalog.manage') = 'all')$p$, t);
  end loop;
end $$;

grant select, insert, update, delete on public.property_type_feature to authenticated;
create policy property_type_feature_select on public.property_type_feature for select to authenticated
  using (private.is_member(agency_id));
create policy property_type_feature_insert on public.property_type_feature for insert to authenticated
  with check (private.has_perm(agency_id, 'catalog.manage') = 'all');
create policy property_type_feature_update on public.property_type_feature for update to authenticated
  using (private.has_perm(agency_id, 'catalog.manage') = 'all')
  with check (private.has_perm(agency_id, 'catalog.manage') = 'all');
create policy property_type_feature_delete on public.property_type_feature for delete to authenticated
  using (private.has_perm(agency_id, 'catalog.manage') = 'all');

-- ---------------------------------------------------------------- biens
grant select on public.property to authenticated;
grant insert (agency_id, slug, property_type_id, transaction, title, description, price, period,
  advance_months, deposit_months, commission_kind, commission_value, commission_note, visit_fee,
  status, city_id, neighborhood_id, landmark_text, agent_id, created_by_user_id)
  on public.property to authenticated;
grant update (slug, property_type_id, transaction, title, description, price, period,
  advance_months, deposit_months, commission_kind, commission_value, commission_note, visit_fee,
  status, city_id, neighborhood_id, landmark_text, agent_id, featured_until, published_at,
  availability_confirmed_at, archived_at)
  on public.property to authenticated;
create policy property_select on public.property for select to authenticated
  using (private.has_perm(agency_id, 'property.read') is not null);
-- Un bien naît en brouillon ; publier ou archiver exige property.publish ou property.archive (trigger, T-22).
create policy property_insert on public.property for insert to authenticated
  with check (private.has_perm(agency_id, 'property.create') = 'all' and status = 'draft');
create policy property_update on public.property for update to authenticated
  using (private.has_perm(agency_id, 'property.update') = 'all')
  with check (private.has_perm(agency_id, 'property.update') = 'all');
-- Adresse exacte : jamais lue sans property.exact_address, `own` défini en G.3 (TRA-03).
grant select, insert, update on public.property_private_location to authenticated;
create policy property_private_location_select on public.property_private_location
  for select to authenticated
  using (private.scope_covers(agency_id, 'property.exact_address',
    private.is_own_exact_address(agency_id, property_id)));
create policy property_private_location_insert on public.property_private_location
  for insert to authenticated
  with check (private.scope_covers(agency_id, 'property.exact_address',
    private.is_own_exact_address(agency_id, property_id)));
create policy property_private_location_update on public.property_private_location
  for update to authenticated
  using (private.scope_covers(agency_id, 'property.exact_address',
    private.is_own_exact_address(agency_id, property_id)))
  with check (private.scope_covers(agency_id, 'property.exact_address',
    private.is_own_exact_address(agency_id, property_id)));

do $$
declare t text;
begin
  foreach t in array array['property_feature', 'property_media'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format($p$create policy %1$I_select on public.%1$I for select to authenticated
      using (private.has_perm(agency_id, 'property.read') is not null)$p$, t);
    execute format($p$create policy %1$I_insert on public.%1$I for insert to authenticated
      with check (private.has_perm(agency_id, 'property.update') = 'all')$p$, t);
    execute format($p$create policy %1$I_update on public.%1$I for update to authenticated
      using (private.has_perm(agency_id, 'property.update') = 'all')
      with check (private.has_perm(agency_id, 'property.update') = 'all')$p$, t);
    execute format($p$create policy %1$I_delete on public.%1$I for delete to authenticated
      using (private.has_perm(agency_id, 'property.update') = 'all')$p$, t);
  end loop;
end $$;

-- Les compteurs ne s'écrivent que par public_api.track et par trigger (fonctions DEFINER).
grant select on public.property_daily_stats to authenticated;
create policy property_daily_stats_select on public.property_daily_stats for select to authenticated
  using (private.has_perm(agency_id, 'property.read') is not null);

-- ---------------------------------------------------------------- contacts, demandes, visites
grant select on public.contact to authenticated;
grant insert (agency_id, full_name, phone_e164, email, consent_at, consent_source, stage)
  on public.contact to authenticated;
grant update (full_name, phone_e164, email, stage, deleted_at, consent_at) on public.contact to authenticated;
create policy contact_select on public.contact for select to authenticated
  using (private.scope_covers(agency_id, 'contact.read', private.is_own_contact(agency_id, id)));
create policy contact_insert on public.contact for insert to authenticated
  with check (private.has_perm(agency_id, 'contact.create') = 'all');
-- L'anonymisation (deleted_at) exige contact.delete : refusée sinon par trigger (T-22).
create policy contact_update on public.contact for update to authenticated
  using (private.has_perm(agency_id, 'contact.update') = 'all'
    or private.has_perm(agency_id, 'contact.delete') = 'all')
  with check (private.has_perm(agency_id, 'contact.update') = 'all'
    or private.has_perm(agency_id, 'contact.delete') = 'all');

grant select on public.contact_event to authenticated;
grant insert (agency_id, contact_id, type, data, author_user_id) on public.contact_event to authenticated;
create policy contact_event_select on public.contact_event for select to authenticated
  using (private.scope_covers(agency_id, 'contact.read', private.is_own_contact(agency_id, contact_id)));
create policy contact_event_insert on public.contact_event for insert to authenticated
  with check (private.has_perm(agency_id, 'contact.update') = 'all'
    and type = 'note' and author_user_id = auth.uid());

grant select on public.inquiry to authenticated;
grant update (status, handled_at, handled_by_user_id, refusal_reason, visit_id) on public.inquiry to authenticated;
create policy inquiry_select on public.inquiry for select to authenticated
  using (private.scope_covers(agency_id, 'inquiry.read', private.is_own_property(agency_id, property_id)));
create policy inquiry_update on public.inquiry for update to authenticated
  using (private.scope_covers(agency_id, 'inquiry.process', private.is_own_property(agency_id, property_id)))
  with check (private.scope_covers(agency_id, 'inquiry.process', private.is_own_property(agency_id, property_id)));

grant select on public.visit to authenticated;
grant insert (agency_id, property_id, contact_id, inquiry_id, starts_at, ends_at, status, agent_id,
  booked_by, created_by_user_id) on public.visit to authenticated;
grant update (status, agent_id, starts_at, ends_at, cancelled_at, cancelled_by, cancel_reason, cancel_note)
  on public.visit to authenticated;
create policy visit_select on public.visit for select to authenticated
  using (private.scope_covers(agency_id, 'visit.read',
    agent_id is not distinct from private.my_member_id(agency_id)));
create policy visit_insert on public.visit for insert to authenticated
  with check (private.has_perm(agency_id, 'visit.create') = 'all');
-- Le détail (qui peut annuler, affecter, marquer effectuée) est revérifié par la Server Action ;
-- la politique ouvre la ligne aux seules personnes qui ont au moins une de ces permissions.
create policy visit_update on public.visit for update to authenticated
  using (private.has_perm(agency_id, 'visit.assign') = 'all'
    or private.has_perm(agency_id, 'visit.cancel') = 'all'
    or private.scope_covers(agency_id, 'visit.update_status',
      agent_id is not distinct from private.my_member_id(agency_id)))
  with check (private.has_perm(agency_id, 'visit.assign') = 'all'
    or private.has_perm(agency_id, 'visit.cancel') = 'all'
    or private.scope_covers(agency_id, 'visit.update_status',
      agent_id is not distinct from private.my_member_id(agency_id)));

-- ---------------------------------------------------------------- notifications
grant select on public.notification to authenticated;
grant update (read_at) on public.notification to authenticated;
create policy notification_select on public.notification for select to authenticated
  using (recipient_user_id = auth.uid() and channel = 'in_app');
create policy notification_read on public.notification for update to authenticated
  using (recipient_user_id = auth.uid() and channel = 'in_app')
  with check (recipient_user_id = auth.uid() and channel = 'in_app');

-- ---------------------------------------------------------------- annuaire de l'équipe
-- Le nom d'un collègue (pas son numéro ni son e-mail) pour les listes d'agents et l'équipe (BO-23).
create function public.team_directory(p_agency uuid)
returns table (membership_id uuid, user_id uuid, full_name text, role_id uuid, is_active boolean)
language sql stable security definer set search_path = '' as $$
  select m.id, m.user_id, p.full_name, m.role_id, m.is_active
  from public.membership m
  left join public.profile p on p.user_id = m.user_id
  where m.agency_id = p_agency and private.is_member(p_agency);
$$;
revoke all on function public.team_directory(uuid) from public, anon;
grant execute on function public.team_directory(uuid) to authenticated, service_role;

-- property.confirm (own) : confirmer la disponibilité d'un bien passe par une fonction, pas par un
-- UPDATE : une politique de ligne ne limite pas les colonnes, et l'agent ne doit rien modifier d'autre.
create function public.confirm_property(p_property uuid) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare v_agency uuid; v_at timestamptz := now();
begin
  select agency_id into v_agency from public.property where id = p_property;
  if v_agency is null or not private.scope_covers(v_agency, 'property.confirm',
      private.is_own_property(v_agency, p_property)) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.property set availability_confirmed_at = v_at, freshness_notified_at = null,
    hidden_notified_at = null where id = p_property;
  return v_at;
end $$;
revoke all on function public.confirm_property(uuid) from public, anon;
grant execute on function public.confirm_property(uuid) to authenticated, service_role;
