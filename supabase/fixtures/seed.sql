-- Synthetic-only seed for an isolated target. The runner must set target safety first.
insert into public.workspaces (id, name, owner_subject)
values
  ('00000000-0000-4000-8000-000000000001', 'WP-003 Workspace A', 'wp003-user-a'),
  ('00000000-0000-4000-8000-000000000002', 'WP-003 Workspace B', 'wp003-user-b')
on conflict (id) do update set name = excluded.name, owner_subject = excluded.owner_subject;

insert into public.workspace_members (workspace_id, subject, role)
values
  ('00000000-0000-4000-8000-000000000001', 'wp003-user-a', 'owner'),
  ('00000000-0000-4000-8000-000000000002', 'wp003-user-b', 'owner')
on conflict (workspace_id, subject) do update set role = excluded.role;
