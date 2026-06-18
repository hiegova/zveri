create extension if not exists pgcrypto;

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text not null default '',
  description text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_files (
  id uuid primary key default gen_random_uuid(),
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

create table if not exists public.character_revisions (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters(id) on delete cascade,
  revision_number integer not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  unique (character_id, revision_number)
);

create table if not exists public.audit_log_events (
  id uuid primary key default gen_random_uuid(),
  character_id uuid references public.characters(id) on delete set null,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists character_files_character_id_idx
  on public.character_files(character_id);

create index if not exists character_revisions_character_id_idx
  on public.character_revisions(character_id);

create index if not exists audit_log_events_character_id_idx
  on public.audit_log_events(character_id);
