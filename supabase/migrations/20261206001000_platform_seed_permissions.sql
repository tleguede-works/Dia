-- T-21 · Permissions et rôles système (G.1, G.2). Les permissions de v1 à v3 sont créées avec leur
-- version, pour que la matrice du référentiel soit complète ; le code MVP n'utilise que `MVP`.

insert into public.permission (key, supports_own, version) values
  ('property.read', false, 'MVP'), ('property.create', false, 'MVP'), ('property.update', false, 'MVP'),
  ('property.publish', false, 'MVP'), ('property.archive', false, 'MVP'), ('property.feature', false, 'MVP'),
  ('property.confirm', true, 'MVP'), ('property.exact_address', true, 'MVP'),
  ('catalog.manage', false, 'MVP'),
  ('inquiry.read', true, 'MVP'), ('inquiry.process', true, 'MVP'),
  ('visit.read', true, 'MVP'), ('visit.create', false, 'MVP'), ('visit.assign', false, 'MVP'),
  ('visit.cancel', false, 'MVP'), ('visit.update_status', true, 'MVP'), ('visit.be_assigned', false, 'MVP'),
  ('contact.read', true, 'MVP'), ('contact.create', false, 'MVP'), ('contact.update', false, 'MVP'),
  ('contact.delete', false, 'MVP'),
  ('team.manage', false, 'MVP'), ('settings.manage', false, 'MVP'),
  ('visit.reschedule', false, 'v1'), ('visit.report', true, 'v1'), ('absence.manage', true, 'v1'),
  ('payment.read', false, 'v1'), ('payment.mark_refunded', false, 'v1'), ('audit.read', false, 'v1'),
  ('owner.manage', false, 'v2'), ('role.manage', false, 'v2'),
  ('notification_settings.manage', false, 'v2'), ('property.import', false, 'v2'),
  ('property.review', false, 'v3');

insert into public.role (key, name, is_system) values
  ('manager', 'Gestionnaire', true), ('secretary', 'Secrétariat', true), ('agent', 'Agent', true);

-- (permission, gestionnaire, secrétariat, agent) ; '-' = aucune. Copie de la matrice G.2.
create temporary table matrix (perm text, manager text, secretary text, agent text);
insert into matrix values
  ('property.read', 'all', 'all', 'all'), ('property.create', 'all', 'all', '-'),
  ('property.update', 'all', 'all', '-'), ('property.publish', 'all', '-', '-'),
  ('property.archive', 'all', '-', '-'), ('property.feature', 'all', '-', '-'),
  ('property.confirm', 'all', 'all', 'own'), ('property.exact_address', 'all', 'all', 'own'),
  ('catalog.manage', 'all', '-', '-'),
  ('inquiry.read', 'all', 'all', 'own'), ('inquiry.process', 'all', 'all', 'own'),
  ('visit.read', 'all', 'all', 'own'), ('visit.create', 'all', 'all', '-'),
  ('visit.assign', 'all', 'all', '-'), ('visit.cancel', 'all', 'all', '-'),
  ('visit.update_status', 'all', 'all', 'own'), ('visit.be_assigned', '-', '-', 'all'),
  ('contact.read', 'all', 'all', 'own'), ('contact.create', 'all', 'all', '-'),
  ('contact.update', 'all', 'all', '-'), ('contact.delete', 'all', '-', '-'),
  ('team.manage', 'all', '-', '-'), ('settings.manage', 'all', '-', '-'),
  ('visit.reschedule', 'all', 'all', '-'), ('visit.report', 'all', '-', 'own'),
  ('absence.manage', 'all', 'all', 'own'), ('payment.read', 'all', 'all', '-'),
  ('payment.mark_refunded', 'all', '-', '-'), ('audit.read', 'all', '-', '-'),
  ('owner.manage', 'all', 'all', '-'), ('role.manage', 'all', '-', '-'),
  ('notification_settings.manage', 'all', '-', '-'), ('property.import', 'all', '-', '-'),
  ('property.review', 'all', '-', '-');

-- `visit.be_assigned` est un booléen : « oui » s'écrit `all`.
insert into public.role_permission (role_id, permission_key, scope)
select r.id, m.perm, v.scope::public.permission_scope
from matrix m
cross join lateral (values ('manager', m.manager), ('secretary', m.secretary), ('agent', m.agent)) v(key, scope)
join public.role r on r.key = v.key and r.is_system
where v.scope <> '-';
drop table matrix;
