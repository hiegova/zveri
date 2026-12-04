-- Execute only on an isolated Supabase target after the existing migrations.
-- This file intentionally does not create buckets or policies automatically.
select to_regclass('storage.buckets') is not null as storage_schema_exists;
select exists (
  select 1
  from storage.buckets
  where id = 'character-poc'
    and public = false
) as protected_bucket_is_private;

-- The integration harness must perform an authorized read and an unauthorized
-- read using two synthetic identities and assert that the latter is denied.
