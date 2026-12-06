-- T-26 · Le seed couvre chaque statut MVP (F.1, F.2, F.3, F.5), le bien périmé (J+30) et le bien masqué (J+45),
-- l'isolation des deux agences et le membre des deux agences (BO-23).
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(14);

select results_eq($$select count(distinct status)::int from public.property$$, $$values (6)$$,
  'les biens couvrent draft, published, reserved, rented, sold et archived');
select results_eq($$select count(distinct status)::int from public.inquiry$$, $$values (5)$$,
  'les demandes couvrent new, qualified, converted, refused et closed');
select results_eq($$select count(distinct status)::int from public.visit$$, $$values (5)$$,
  'les visites couvrent assigned, to_reassign, done, no_show et cancelled');
select results_eq($$select count(distinct stage)::int from public.contact where deleted_at is null$$, $$values (4)$$,
  'les contacts actifs couvrent new, visit_scheduled, visited et lost');
select results_eq($$select count(*)::int from public.contact where deleted_at is not null$$, $$values (1)$$,
  'un contact est anonymisé');

select results_eq($$select count(*)::int from public.property
  where status = 'published' and availability_confirmed_at < now() - interval '30 days'
    and availability_confirmed_at >= now() - interval '45 days'$$, $$values (1)$$,
  'un bien publié est périmé (J+30) et reste visible');
select results_eq($$select count(*)::int from public.property
  where status = 'published' and availability_confirmed_at < now() - interval '45 days'$$, $$values (1)$$,
  'un bien publié est masqué (J+45) sans changer de statut');
select results_eq($$select (public_api.search_properties('00000000-0000-4000-8000-0000000000a1') ->> 'total')::int$$, $$values (7)$$,
  'le site public voit 7 biens : le masqué et les non publiés en sont absents');
select results_eq($$select public_api.get_property('00000000-0000-4000-8000-0000000000a1', 'DHA-0008')::text$$,
  $$values (null::text)$$, 'le bien masqué donne une fiche vide (E-01)');

select results_eq($$select count(*)::int from public.membership$$, $$values (4)$$, 'quatre appartenances');
select results_eq($$select count(distinct agency_id)::int from public.membership
  where user_id = '00000000-0000-4000-8000-000000000a01'$$, $$values (2)$$,
  'le Gestionnaire est membre des deux agences');
select results_eq($$select count(distinct role_id)::int from public.membership$$, $$values (3)$$,
  'un membre par rôle système');
select results_eq($$select count(*)::int from public.property p
  where p.agency_id = '00000000-0000-4000-8000-0000000000b2' and p.reference not like 'DFO-%'$$, $$values (0)$$,
  'chaque agence a sa propre numérotation de références');
select results_eq($$select count(*)::int from public.property where status in ('published', 'reserved', 'rented', 'sold')
  and (select count(*) from public.property_media m where m.property_id = property.id) < 3$$, $$values (0)$$,
  'tout bien sorti du brouillon a au moins 3 photos');

select * from finish();
rollback;
