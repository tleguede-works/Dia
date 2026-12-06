-- T-20 · Catalogue et biens (E.2, E.3) : 9 tables du module catalog (city est dans la migration précédente).
-- Chaque clé étrangère entre tables d'agence est composite (agency_id, id) : une ligne ne peut pas
-- référencer une ligne d'une autre agence, même par erreur de code (TRA-02).

create table public.neighborhood (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  city_id uuid not null references public.city (id),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  base_key text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, city_id, slug),
  unique (agency_id, id)
);

create table public.property_type (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  icon text not null default 'home',
  position int not null default 0,
  base_key text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, name),
  unique (agency_id, id)
);

create table public.feature (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  icon text not null default 'check',
  value_type public.feature_value_type not null,
  unit text check (char_length(unit) <= 12),
  category public.feature_category not null default 'interior',
  is_filterable boolean not null default false,
  position int not null default 0,
  base_key text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, name),
  unique (agency_id, id)
);

create table public.property_type_feature (
  agency_id uuid not null references public.agency (id) on delete cascade,
  property_type_id uuid not null,
  feature_id uuid not null,
  position int not null default 0,
  is_required boolean not null default false,
  primary key (property_type_id, feature_id),
  foreign key (agency_id, property_type_id) references public.property_type (agency_id, id) on delete cascade,
  foreign key (agency_id, feature_id) references public.feature (agency_id, id) on delete cascade
);

create table public.property (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  reference text not null,
  slug text,
  property_type_id uuid,
  transaction public.transaction_type,
  title text check (char_length(title) between 2 and 120),
  description text check (char_length(description) <= 5000),
  price int check (price >= 0),
  period public.price_period,
  price_monthly_equiv int generated always as (
    case when period = 'year' then round(price::numeric / 12)::int else price end
  ) stored,
  advance_months smallint check (advance_months between 0 and 36),
  deposit_months smallint check (deposit_months between 0 and 36),
  commission_kind public.commission_kind not null default 'none',
  commission_value numeric(10, 2) check (commission_value >= 0),
  commission_note text check (char_length(commission_note) <= 200),
  visit_fee int check (visit_fee >= 0), -- NULL = frais par défaut de l'agence
  status public.property_status not null default 'draft',
  city_id uuid references public.city (id),
  neighborhood_id uuid,
  landmark_text text check (char_length(landmark_text) <= 120),
  agent_id uuid,
  featured_until date,
  published_at timestamptz,
  availability_confirmed_at timestamptz,
  freshness_notified_at timestamptz,
  hidden_notified_at timestamptz,
  created_by_user_id uuid references auth.users (id),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, reference),
  unique (agency_id, id),
  foreign key (agency_id, property_type_id) references public.property_type (agency_id, id),
  foreign key (agency_id, neighborhood_id) references public.neighborhood (agency_id, id),
  foreign key (agency_id, agent_id) references public.membership (agency_id, id),
  -- Vente : prix unique, ni avance ni caution. Location : par mois ou par an (E.3).
  constraint property_sale_shape check (
    transaction is distinct from 'sale'
    or (period = 'once' and advance_months is null and deposit_months is null)
  ),
  constraint property_rent_shape check (
    transaction is distinct from 'rent' or period in ('month', 'year')
  ),
  -- Un bien visible est complet : prix, type, transaction, ville, quartier (F.1).
  constraint property_published_is_complete check (
    status not in ('published', 'reserved', 'rented', 'sold')
    or (price is not null and property_type_id is not null and transaction is not null
        and city_id is not null and neighborhood_id is not null and title is not null
        and published_at is not null and availability_confirmed_at is not null)
  ),
  constraint property_commission_value check (
    commission_kind = 'none' or commission_value is not null
  ),
  constraint property_commission_amount_integer check (
    commission_kind <> 'amount' or commission_value = trunc(commission_value)
  )
);
create index property_agency_status on public.property (agency_id, status);
create index property_agency_agent on public.property (agency_id, agent_id);
create index property_agency_neighborhood on public.property (agency_id, neighborhood_id);

create table public.property_private_location (
  property_id uuid primary key,
  agency_id uuid not null references public.agency (id) on delete cascade,
  address_text text check (char_length(address_text) <= 300),
  access_notes text check (char_length(access_notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (agency_id, property_id) references public.property (agency_id, id) on delete cascade
);

create table public.property_feature (
  agency_id uuid not null references public.agency (id) on delete cascade,
  property_id uuid not null,
  feature_id uuid not null,
  value_bool boolean,
  value_number numeric,
  value_text text check (char_length(value_text) <= 200),
  primary key (property_id, feature_id),
  foreign key (agency_id, property_id) references public.property (agency_id, id) on delete cascade,
  foreign key (agency_id, feature_id) references public.feature (agency_id, id),
  constraint property_feature_one_value check (
    num_nonnulls(value_bool, value_number, value_text) = 1
  )
);

create table public.property_media (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  property_id uuid not null,
  storage_path text not null,
  variants jsonb not null default '{}'::jsonb,
  width int check (width > 0),
  height int check (height > 0),
  position int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (agency_id, property_id) references public.property (agency_id, id) on delete cascade
);
create unique index property_media_one_cover on public.property_media (property_id) where is_cover;
create index property_media_property on public.property_media (property_id, position);

create table public.property_daily_stats (
  agency_id uuid not null references public.agency (id) on delete cascade,
  property_id uuid not null,
  day date not null,
  views int not null default 0 check (views >= 0),
  inquiries int not null default 0 check (inquiries >= 0),
  whatsapp_clicks int not null default 0 check (whatsapp_clicks >= 0),
  primary key (property_id, day),
  foreign key (agency_id, property_id) references public.property (agency_id, id) on delete cascade
);

do $$
declare t text;
begin
  foreach t in array array['neighborhood','property_type','feature','property','property_private_location','property_media']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function private.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

-- RLS activée dès la création : une table sans politique est fermée (security.md §Tenant Isolation).
alter table public.neighborhood enable row level security;
alter table public.property_type enable row level security;
alter table public.feature enable row level security;
alter table public.property_type_feature enable row level security;
alter table public.property enable row level security;
alter table public.property_private_location enable row level security;
alter table public.property_feature enable row level security;
alter table public.property_media enable row level security;
alter table public.property_daily_stats enable row level security;
