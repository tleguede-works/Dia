-- T-20 · Plateforme et identité (E.1) : 12 tables du module platform.
-- Les colonnes de v1 à v3 ne sont pas créées ; seuls les enums portent toutes les valeurs.

create table public.agency (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$'),
  ref_prefix char(3) not null unique check (ref_prefix ~ '^[A-Z]{3}$'),
  next_property_number int not null default 1 check (next_property_number >= 1),
  status public.agency_status not null default 'active',
  logo_path text,
  primary_color text check (primary_color ~ '^#[0-9A-F]{6}$'),
  secondary_color text check (secondary_color ~ '^#[0-9A-F]{6}$'),
  phone_e164 text check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  whatsapp_e164 text check (whatsapp_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (email = lower(email)),
  address_text text check (char_length(address_text) <= 300),
  opening_hours text check (char_length(opening_hours) <= 300),
  city_id uuid references public.city (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.agency_domain (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  hostname text not null unique check (hostname = lower(hostname) and hostname ~ '^[a-z0-9.-]+$'),
  kind public.domain_kind not null default 'subdomain',
  is_primary boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index agency_domain_one_primary on public.agency_domain (agency_id) where is_primary;

create table public.agency_settings (
  agency_id uuid primary key references public.agency (id) on delete cascade,
  timezone text not null default 'Africa/Lome',
  visit_booking_mode public.visit_booking_mode not null default 'on_request',
  default_visit_fee int not null default 0 check (default_visit_fee >= 0),
  min_photos int not null default 3 check (min_photos between 1 and 10),
  max_featured int not null default 6 check (max_featured between 0 and 20),
  response_delay_hours int not null default 24 check (response_delay_hours between 1 and 168),
  visit_duration_min int not null default 60 check (visit_duration_min between 15 and 240),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- `slots` n'existe qu'en v1 : refusé au MVP (E.1).
  constraint agency_settings_mode_mvp check (visit_booking_mode <> 'slots')
);

create table public.agency_legal_text (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  kind public.legal_text_kind not null,
  body text not null check (char_length(body) between 1 and 20000),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, kind)
);

create table public.profile (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) between 2 and 80),
  phone_e164 text check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (email = lower(email)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.role (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references public.agency (id) on delete cascade, -- NULL = rôle système
  key text check (key in ('manager', 'secretary', 'agent')),
  name text not null check (char_length(name) between 2 and 60),
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint role_system_shape check (
    (is_system and agency_id is null and key is not null) or (not is_system and agency_id is not null)
  ),
  unique nulls not distinct (agency_id, name)
);
create unique index role_system_key on public.role (key) where is_system;

create table public.permission (
  key text primary key,
  supports_own boolean not null default false,
  version text not null check (version in ('MVP', 'v1', 'v2', 'v3')),
  created_at timestamptz not null default now()
);

create table public.role_permission (
  role_id uuid not null references public.role (id) on delete cascade,
  permission_key text not null references public.permission (key),
  scope public.permission_scope not null,
  primary key (role_id, permission_key)
);

create table public.membership (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role_id uuid not null references public.role (id),
  is_active boolean not null default true,
  deactivated_at timestamptz,
  deactivated_by_user_id uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, user_id),
  unique (agency_id, id),
  constraint membership_deactivation check (is_active or deactivated_at is not null)
);
-- Index lu par chaque politique RLS (ADR-05).
create index membership_user_agency on public.membership (user_id, agency_id);

create table public.invitation (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  kind public.invitation_kind not null default 'member',
  email text not null check (email = lower(email)),
  role_id uuid not null references public.role (id),
  token_hash text not null unique,
  invited_by_user_id uuid references auth.users (id),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Les invitations de propriétaire arrivent en v2.
  constraint invitation_member_only_mvp check (kind = 'member')
);
create index invitation_agency on public.invitation (agency_id);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid references public.agency (id) on delete set null, -- NULL pour la plateforme
  actor_user_id uuid,
  action text not null,
  target_table text,
  target_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_agency_date on public.audit_log (agency_id, created_at desc);

create table public.rate_limit (
  key text not null,
  window_start timestamptz not null,
  count int not null default 0 check (count >= 0),
  primary key (key, window_start)
);

-- Sel propre à la base pour hacher les numéros de téléphone des limites (E.9 ne passe que l'IP hachée).
create table private.secret (
  name text primary key,
  value text not null
);
insert into private.secret (name, value)
  values ('phone_hash_salt', encode(extensions.gen_random_bytes(32), 'hex'));
revoke all on private.secret from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['agency','agency_domain','agency_settings','agency_legal_text',
    'profile','role','membership','invitation']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function private.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

-- RLS activée dès la création : une table sans politique est fermée (security.md §Tenant Isolation).
alter table public.agency enable row level security;
alter table public.agency_domain enable row level security;
alter table public.agency_settings enable row level security;
alter table public.agency_legal_text enable row level security;
alter table public.profile enable row level security;
alter table public.role enable row level security;
alter table public.permission enable row level security;
alter table public.role_permission enable row level security;
alter table public.membership enable row level security;
alter table public.invitation enable row level security;
alter table public.audit_log enable row level security;
alter table public.rate_limit enable row level security;
