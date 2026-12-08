do $$
declare
  legacy_workspace uuid;
  legacy_subject text;
begin
  if exists (select 1 from public.characters where workspace_id is null) then
    legacy_workspace := nullif(current_setting('zveri.legacy_workspace_id', true), '')::uuid;
    legacy_subject := nullif(current_setting('zveri.legacy_identity_subject', true), '');

    if legacy_workspace is null or legacy_subject is null then
      raise exception using
        message = 'Legacy character rows require zveri.legacy_workspace_id and zveri.legacy_identity_subject';
    end if;

    insert into public.workspaces (id, name, owner_subject)
    values (legacy_workspace, 'Legacy workspace', legacy_subject)
    on conflict (id) do nothing;

    insert into public.workspace_members (workspace_id, subject, role)
    values (legacy_workspace, legacy_subject, 'owner')
    on conflict (workspace_id, subject) do nothing;

    update public.characters
    set workspace_id = legacy_workspace
    where workspace_id is null;
  end if;

  update public.character_revisions revision
  set workspace_id = character.workspace_id
  from public.characters character
  where revision.character_id = character.id and revision.workspace_id is null;

  update public.character_files file
  set workspace_id = character.workspace_id
  from public.characters character
  where file.character_id = character.id and file.workspace_id is null;

  update public.audit_log_events event
  set workspace_id = character.workspace_id
  from public.characters character
  where event.character_id = character.id and event.workspace_id is null;

  insert into public.media_assets (
    workspace_id, bucket, object_key, media_kind, original_name,
    content_type, size_bytes, checksum_sha256, lifecycle_status, metadata, created_at
  )
  select file.workspace_id, file.bucket, file.storage_path, file.kind, file.original_name,
    file.content_type, file.size_bytes, file.checksum_sha256, 'active', file.metadata, file.created_at
  from public.character_files file
  where file.workspace_id is not null
  on conflict do nothing;

  insert into public.character_media (workspace_id, character_id, media_asset_id, kind)
  select file.workspace_id, file.character_id, asset.id, file.kind
  from public.character_files file
  join public.media_assets asset
    on asset.workspace_id = file.workspace_id
   and asset.bucket = file.bucket
   and asset.object_key = file.storage_path
  where file.workspace_id is not null
  on conflict do nothing;

  if exists (select 1 from public.characters where workspace_id is not null) then
    insert into public.character_collections (workspace_id, key, name, is_default)
    select distinct workspace_id, 'default', 'Default collection', true
    from public.characters
    where workspace_id is not null
    on conflict do nothing;

    insert into public.character_collection_items (workspace_id, collection_id, character_id, position)
    select character.workspace_id, collection.id, character.id,
      row_number() over (partition by character.workspace_id order by character.created_at, character.id) - 1
    from public.characters character
    join public.character_collections collection
      on collection.workspace_id = character.workspace_id and collection.key = 'default'
    where character.workspace_id is not null
    on conflict do nothing;
  end if;
end $$;

alter table public.characters alter column workspace_id set not null;
alter table public.character_revisions alter column workspace_id set not null;
alter table public.character_files alter column workspace_id set not null;
alter table public.audit_log_events alter column workspace_id set not null;
