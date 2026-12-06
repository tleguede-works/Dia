-- T-20 · File et centre de notifications (E.7) : 1 table du module notifications.

create table public.notification (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agency (id) on delete cascade,
  recipient_user_id uuid references auth.users (id) on delete cascade,
  recipient_email text check (recipient_email = lower(recipient_email)),
  event_type text not null,
  channel public.notification_channel not null,
  payload jsonb not null default '{}'::jsonb,
  status public.notification_status not null default 'queued',
  attempts smallint not null default 0 check (attempts between 0 and 5),
  last_error text,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notification_has_recipient check (recipient_user_id is not null or recipient_email is not null),
  constraint notification_mvp_channel check (channel in ('in_app', 'email'))
);
-- Index lu par la file d'envoi et par la cloche du membre.
create index notification_queue on public.notification (next_attempt_at) where status = 'queued';
create index notification_recipient on public.notification (recipient_user_id, created_at desc);

create trigger notification_touch before update on public.notification
  for each row execute function private.touch_updated_at();

-- RLS activée dès la création : une table sans politique est fermée (security.md §Tenant Isolation).
alter table public.notification enable row level security;
