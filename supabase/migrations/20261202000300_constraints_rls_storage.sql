create unique index if not exists characters_workspace_slug_uq
  on public.characters (workspace_id, slug);
create unique index if not exists characters_workspace_id_uq
  on public.characters (workspace_id, id);
create unique index if not exists collections_workspace_key_uq
  on public.character_collections (workspace_id, key);
create unique index if not exists collections_workspace_id_uq
  on public.character_collections (workspace_id, id);
create unique index if not exists abilities_workspace_key_uq
  on public.abilities (workspace_id, key);
create unique index if not exists abilities_workspace_id_uq
  on public.abilities (workspace_id, id);
create unique index if not exists media_workspace_object_uq
  on public.media_assets (workspace_id, bucket, object_key);
create unique index if not exists media_workspace_id_uq
  on public.media_assets (workspace_id, id);
create unique index if not exists files_workspace_id_uq
  on public.character_files (workspace_id, id);
create unique index if not exists revisions_workspace_id_uq
  on public.character_revisions (workspace_id, id);
create unique index if not exists audit_workspace_id_uq
  on public.audit_log_events (workspace_id, id);
create unique index if not exists progression_workspace_id_uq
  on public.progression_states (workspace_id, character_id);
create unique index if not exists revisions_character_number_uq
  on public.character_revisions (character_id, revision_number);
create unique index if not exists workspace_owner_once_uq
  on public.workspace_members (subject) where role = 'owner';
create unique index if not exists workspace_default_collection_uq
  on public.character_collections (workspace_id) where is_default;
create unique index if not exists workspaces_id_uq
  on public.workspaces (id);

alter table public.character_collection_items alter column workspace_id set not null;
alter table public.character_abilities alter column workspace_id set not null;
alter table public.character_media alter column workspace_id set not null;
alter table public.character_localizations alter column workspace_id set not null;
alter table public.character_files alter column workspace_id set not null;
alter table public.audit_log_events alter column workspace_id set not null;

alter table public.character_collection_items
  add constraint collection_items_workspace_collection_fk
  foreign key (workspace_id, collection_id)
  references public.character_collections (workspace_id, id);
alter table public.character_collection_items
  add constraint collection_items_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.character_abilities
  add constraint character_abilities_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.character_abilities
  add constraint character_abilities_workspace_ability_fk
  foreign key (workspace_id, ability_id)
  references public.abilities (workspace_id, id);
alter table public.character_media
  add constraint character_media_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.character_media
  add constraint character_media_workspace_asset_fk
  foreign key (workspace_id, media_asset_id)
  references public.media_assets (workspace_id, id);
alter table public.character_files
  add constraint character_files_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.character_revisions
  add constraint character_revisions_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.progression_states
  add constraint progression_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.character_localizations
  add constraint localization_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.history_events
  add constraint history_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);
alter table public.audit_log_events
  add constraint audit_workspace_character_fk
  foreign key (workspace_id, character_id)
  references public.characters (workspace_id, id);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.characters enable row level security;
alter table public.character_collections enable row level security;
alter table public.character_collection_items enable row level security;
alter table public.abilities enable row level security;
alter table public.character_abilities enable row level security;
alter table public.media_assets enable row level security;
alter table public.character_media enable row level security;
alter table public.character_revisions enable row level security;
alter table public.character_files enable row level security;
alter table public.audit_log_events enable row level security;
alter table public.history_events enable row level security;
alter table public.progression_states enable row level security;
alter table public.jobs enable row level security;
alter table public.character_localizations enable row level security;

create or replace function public.is_workspace_member(candidate_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members member
    where member.workspace_id = candidate_workspace
      and member.subject = current_setting('request.jwt.claim.sub', true)
  );
$$;

drop policy if exists workspace_member_access on public.workspaces;
create policy workspace_member_access on public.workspaces
  using (public.is_workspace_member(id))
  with check (public.is_workspace_member(id));

drop policy if exists workspace_member_rows on public.workspace_members;
create policy workspace_member_rows on public.workspace_members
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'characters', 'character_collections', 'abilities', 'media_assets',
    'character_revisions', 'character_files', 'audit_log_events', 'character_collection_items', 'character_abilities', 'character_media', 'history_events', 'progression_states', 'jobs', 'character_localizations'
  ] loop
    execute format('drop policy if exists workspace_isolation on public.%I', table_name);
    execute format(
      'create policy workspace_isolation on public.%I using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id))',
      table_name
    );
  end loop;
end $$;
