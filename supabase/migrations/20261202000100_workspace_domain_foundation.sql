create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_subject text not null,
  version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  subject text not null,
  role text not null check (role in ('owner', 'admin', 'member')),
  version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, subject)
);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  slug text not null,
  name text not null default '',
  summary text not null default '',
  description text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active', 'archived', 'deleted')),
  version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.characters add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;
alter table public.characters add column if not exists status text not null default 'active';
alter table public.characters add column if not exists version bigint not null default 0;
alter table public.characters add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table public.workspaces add column if not exists version bigint not null default 0;
alter table public.workspaces add column if not exists updated_at timestamptz not null default now();
alter table public.workspace_members add column if not exists version bigint not null default 0;
alter table public.workspace_members add column if not exists updated_at timestamptz not null default now();
alter table public.characters add column if not exists deleted_at timestamptz;

create table if not exists public.character_files (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  kind text not null check (kind in ('image', 'audio')),
  bucket text not null,
  storage_path text not null,
  original_name text not null,
  content_type text not null,
  size_bytes bigint not null,
  checksum_sha256 text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (character_id, kind)
);

create table if not exists public.audit_log_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  character_id uuid references public.characters(id) on delete set null,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.character_revisions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  revision_number integer not null,
  snapshot jsonb not null,
  actor_subject text,
  created_at timestamptz not null default now()
);

alter table public.character_files add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;
alter table public.character_revisions add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;
alter table public.character_revisions add column if not exists actor_subject text;
alter table public.audit_log_events add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;
alter table public.audit_log_events add column if not exists actor_subject text;
alter table public.audit_log_events add column if not exists correlation_id text;

create table if not exists public.character_collections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  key text not null,
  name text not null,
  is_default boolean not null default false,
  version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_collection_items (
  workspace_id uuid references public.workspaces(id) on delete cascade,
  collection_id uuid not null references public.character_collections(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  position integer not null default 0,
  primary key (collection_id, character_id)
);
alter table public.character_collection_items add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

create table if not exists public.abilities (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  key text not null,
  slug text,
  name text not null,
  description text not null default '',
  version integer not null default 1,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.abilities add column if not exists slug text;

create table if not exists public.character_abilities (
  workspace_id uuid references public.workspaces(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  ability_id uuid not null references public.abilities(id) on delete cascade,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (character_id, ability_id)
);
alter table public.character_abilities add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bucket text not null,
  object_key text not null,
  media_kind text not null default 'document',
  locale text,
  original_name text not null,
  content_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  checksum_sha256 text not null,
  lifecycle_status text not null default 'active' check (lifecycle_status in ('pending', 'active', 'replaced', 'deleted')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.character_media (
  workspace_id uuid references public.workspaces(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  media_asset_id uuid not null references public.media_assets(id) on delete cascade,
  kind text not null check (kind in ('image', 'audio', 'video', 'document')),
  primary key (character_id, media_asset_id, kind)
);
alter table public.character_media add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

create table if not exists public.character_revisions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  revision_number integer not null,
  snapshot jsonb not null,
  actor_subject text,
  created_at timestamptz not null default now()
);

create table if not exists public.history_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  character_id uuid references public.characters(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  actor_subject text,
  correlation_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.progression_states (
  character_id uuid primary key references public.characters(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  level integer not null default 1 check (level >= 1),
  experience bigint not null default 0 check (experience >= 0),
  energy integer not null default 0 check (energy >= 0),
  version bigint not null default 0,
  last_recovered_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  type text not null,
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed')),
  payload jsonb not null default '{}'::jsonb,
  result jsonb,
  error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_localizations (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  character_id uuid not null references public.characters(id) on delete cascade,
  locale text not null,
  name text not null default '',
  summary text not null default '',
  description text not null default '',
  primary key (workspace_id, character_id, locale)
);
