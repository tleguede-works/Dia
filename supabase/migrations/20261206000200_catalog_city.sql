-- T-20 · Ville : référentiel de la plateforme, sans agency_id (E.2).
-- Créée avant les tables de la plateforme parce que agency.city_id la référence.

create or replace function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create table public.city (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  country char(2) not null default 'TG',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (country, slug)
);
create trigger city_touch before update on public.city
  for each row execute function private.touch_updated_at();
alter table public.city enable row level security;

insert into public.city (name, slug, country) values ('Lomé', 'lome', 'TG');
