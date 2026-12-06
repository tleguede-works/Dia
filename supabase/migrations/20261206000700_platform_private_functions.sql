-- T-21 · Fonctions d'isolation (D.4, G.3). Toutes lisent `membership` à chaque appel :
-- rien dans le jeton (ADR-05), un membre désactivé est refusé à la requête suivante (ACC-04).
-- SECURITY DEFINER + search_path vide : elles lisent membership sans passer par sa propre RLS.

create function private.is_member(p_agency uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.membership m
    where m.agency_id = p_agency and m.user_id = auth.uid() and m.is_active
  );
$$;

create function private.my_member_id(p_agency uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.id from public.membership m
  where m.agency_id = p_agency and m.user_id = auth.uid() and m.is_active;
$$;

-- 'all', 'own' ou NULL. Une permission non déclarée pour le rôle est fermée (refus par défaut).
create function private.has_perm(p_agency uuid, p_perm text) returns public.permission_scope
language sql stable security definer set search_path = '' as $$
  select rp.scope
  from public.membership m
  join public.role_permission rp on rp.role_id = m.role_id
  where m.agency_id = p_agency and m.user_id = auth.uid() and m.is_active
    and rp.permission_key = p_perm;
$$;

-- Vrai si la portée de la permission couvre l'objet : `all`, ou `own` quand l'objet est « le mien ».
create function private.scope_covers(p_agency uuid, p_perm text, p_is_own boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select case private.has_perm(p_agency, p_perm)
    when 'all' then true
    when 'own' then coalesce(p_is_own, false)
    else false
  end;
$$;

-- G.3 : « own » d'un bien (property.confirm).
create function private.is_own_property(p_agency uuid, p_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.property p
    where p.agency_id = p_agency and p.id = p_property and p.agent_id = private.my_member_id(p_agency)
  );
$$;

-- G.3 : « own » de l'adresse exacte = mon bien, ou une visite active ou effectuée de ce bien
-- m'est affectée à ± 24 h.
create function private.is_own_exact_address(p_agency uuid, p_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_own_property(p_agency, p_property)
    or exists (
      select 1 from public.visit v
      where v.agency_id = p_agency and v.property_id = p_property
        and v.agent_id = private.my_member_id(p_agency)
        and v.status in ('assigned', 'to_reassign', 'done')
        and v.starts_at between now() - interval '24 hours' and now() + interval '24 hours'
    );
$$;

-- G.3 : « own » d'un contact = une de ses visites m'est affectée, ou une de ses demandes
-- porte sur un bien dont je suis l'agent.
create function private.is_own_contact(p_agency uuid, p_contact uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.visit v
    where v.agency_id = p_agency and v.contact_id = p_contact
      and v.agent_id = private.my_member_id(p_agency)
  ) or exists (
    select 1 from public.inquiry i
    join public.property p on p.agency_id = i.agency_id and p.id = i.property_id
    where i.agency_id = p_agency and i.contact_id = p_contact
      and p.agent_id = private.my_member_id(p_agency)
  );
$$;

-- Extrait l'agence du premier segment d'un chemin Storage ; NULL si le segment n'est pas un uuid.
create function private.path_agency(p_name text) returns uuid
language sql immutable set search_path = '' as $$
  select case
    when (storage.foldername(p_name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then ((storage.foldername(p_name))[1])::uuid
  end;
$$;

-- Fermé par défaut : seuls les rôles connectés et le rôle serveur exécutent ces fonctions.
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
alter default privileges in schema private revoke all on functions from public, anon;
