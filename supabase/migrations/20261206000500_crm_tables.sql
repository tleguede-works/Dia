-- T-20 · Contacts, demandes, visites (E.4, E.5) : 4 tables du module crm.

create table public.contact (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone_e164 text check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (email = lower(email) and char_length(email) <= 200),
  consent_at timestamptz,
  consent_source public.consent_source,
  stage public.contact_stage not null default 'new',
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, id),
  -- Un contact actif a un numéro et un consentement daté (TRA-06) ; l'anonymisé n'a plus ni l'un ni l'autre (H.5).
  constraint contact_active_shape check (
    (deleted_at is null and phone_e164 is not null and consent_at is not null and consent_source is not null)
    or (deleted_at is not null and phone_e164 is null and email is null and consent_at is null)
  )
);
create unique index contact_agency_phone on public.contact (agency_id, phone_e164) where deleted_at is null;

create table public.contact_event (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  contact_id uuid not null,
  type public.contact_event_type not null,
  data jsonb not null default '{}'::jsonb,
  author_user_id uuid references auth.users (id),
  created_at timestamptz not null default now(),
  foreign key (agency_id, contact_id) references public.contact (agency_id, id) on delete cascade
);
create index contact_event_contact on public.contact_event (contact_id, created_at desc);

create table public.visit (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  property_id uuid not null,
  contact_id uuid not null,
  inquiry_id uuid,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.visit_status not null default 'assigned',
  agent_id uuid,
  booked_by public.visit_booked_by not null default 'member',
  cancelled_at timestamptz,
  cancelled_by public.cancelled_by,
  cancel_reason public.cancel_reason,
  cancel_note text check (char_length(cancel_note) <= 500),
  created_by_user_id uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, id),
  foreign key (agency_id, property_id) references public.property (agency_id, id),
  foreign key (agency_id, contact_id) references public.contact (agency_id, id),
  foreign key (agency_id, agent_id) references public.membership (agency_id, id),
  constraint visit_time_order check (ends_at > starts_at),
  constraint visit_mvp_status check (status in ('assigned', 'to_reassign', 'done', 'no_show', 'cancelled')),
  constraint visit_assigned_has_agent check (status <> 'assigned' or agent_id is not null),
  constraint visit_cancelled_has_reason check (
    status <> 'cancelled' or (cancel_reason is not null and cancelled_by is not null and cancelled_at is not null)
  ),
  -- Un agent ne peut pas avoir deux visites actives qui se chevauchent (F.3, BO-08).
  constraint visit_agent_no_overlap exclude using gist (
    agent_id with =, tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('assigned', 'to_reassign') and agent_id is not null)
);
create index visit_agency_start on public.visit (agency_id, starts_at);
create index visit_agent on public.visit (agent_id, starts_at);
create index visit_property on public.visit (property_id);

create table public.inquiry (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  contact_id uuid not null,
  property_id uuid not null,
  kind public.inquiry_kind not null,
  submitted_name text check (char_length(submitted_name) between 2 and 80),
  message text check (char_length(message) <= 1000),
  preferred_date date,
  preferred_period public.day_period,
  source public.inquiry_source not null default 'web_form',
  status public.inquiry_status not null default 'new',
  handled_at timestamptz,
  handled_by_user_id uuid references auth.users (id),
  refusal_reason text check (char_length(refusal_reason) between 2 and 300),
  visit_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, id),
  foreign key (agency_id, contact_id) references public.contact (agency_id, id),
  foreign key (agency_id, property_id) references public.property (agency_id, id),
  foreign key (agency_id, visit_id) references public.visit (agency_id, id),
  constraint inquiry_visit_request_has_date check (kind <> 'visit_request' or preferred_date is not null),
  constraint inquiry_refused_has_reason check (status <> 'refused' or refusal_reason is not null),
  constraint inquiry_converted_has_visit check (status <> 'converted' or visit_id is not null)
);
create index inquiry_agency_status on public.inquiry (agency_id, status, created_at desc);
create index inquiry_property on public.inquiry (property_id);
create index inquiry_contact on public.inquiry (contact_id);

alter table public.visit
  add constraint visit_inquiry_fk foreign key (agency_id, inquiry_id) references public.inquiry (agency_id, id);

do $$
declare t text;
begin
  foreach t in array array['contact','visit','inquiry']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function private.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

-- RLS activée dès la création : une table sans politique est fermée (security.md §Tenant Isolation).
alter table public.contact enable row level security;
alter table public.contact_event enable row level security;
alter table public.visit enable row level security;
alter table public.inquiry enable row level security;
