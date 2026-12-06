-- T-21 · Buckets publics et politiques Storage (J.6, architecture §8). Le premier segment du chemin
-- est l'agence : la politique revérifie la permission sur ce segment, pas sur ce que dit le client.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('property-media', 'property-media', true, 10485760, array['image/webp', 'image/jpeg']),
  ('agency-assets', 'agency-assets', true, 10485760, array['image/webp', 'image/png'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy property_media_objects_select on storage.objects for select to authenticated
  using (bucket_id = 'property-media' and private.is_member(private.path_agency(name)));
create policy property_media_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'property-media'
    and private.has_perm(private.path_agency(name), 'property.update') = 'all');
create policy property_media_objects_update on storage.objects for update to authenticated
  using (bucket_id = 'property-media'
    and private.has_perm(private.path_agency(name), 'property.update') = 'all')
  with check (bucket_id = 'property-media'
    and private.has_perm(private.path_agency(name), 'property.update') = 'all');
create policy property_media_objects_delete on storage.objects for delete to authenticated
  using (bucket_id = 'property-media'
    and private.has_perm(private.path_agency(name), 'property.update') = 'all');

create policy agency_assets_objects_select on storage.objects for select to authenticated
  using (bucket_id = 'agency-assets' and private.is_member(private.path_agency(name)));
create policy agency_assets_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'agency-assets'
    and private.has_perm(private.path_agency(name), 'settings.manage') = 'all');
create policy agency_assets_objects_update on storage.objects for update to authenticated
  using (bucket_id = 'agency-assets'
    and private.has_perm(private.path_agency(name), 'settings.manage') = 'all')
  with check (bucket_id = 'agency-assets'
    and private.has_perm(private.path_agency(name), 'settings.manage') = 'all');
create policy agency_assets_objects_delete on storage.objects for delete to authenticated
  using (bucket_id = 'agency-assets'
    and private.has_perm(private.path_agency(name), 'settings.manage') = 'all');
