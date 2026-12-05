# WP-003 Storage verification

## Выполнено

- `lib/supabase-rest.ts` проверяет существующий bucket через read-only GET и требует `public=false`.
- `src/shared/config/storage.ts` отклоняет URL-like object identifiers.
- SQL harness добавлен в `supabase/tests/storage-isolation.sql`.

## Локальная проверка — pass

После применения фактического Docker runtime limit `102.1G` локальный target `supabase:testing:local-zveri` был запущен. Защитная migration не создаёт bucket автоматически, поэтому перед миграциями в этот disposable target был явно добавлен synthetic `character-poc` с `public=false` и лимитом `50MiB`; production/provider state не изменялся.

Read-only checks прошли:

- `storage_schema_exists=true`;
- `protected_bucket_is_private=true` из `supabase/tests/storage-isolation.sql` (два SQL statements выполнены отдельно из-за ограничения CLI prepared statement);
- Storage metadata HTTP `200`, bucket `character-poc`, `public=false`, `file_size_limit=52428800`;
- `lib/supabase-rest.ts` не содержит auto-provisioning POST path.

## Не выполнено в текущем окружении

Cloud Supabase/Vercel inventory имеет статус `not-run` из-за отсутствия read-only provider access. RLS, membership, authorized/unauthorized object access and user Storage policies принадлежат ZV-19/ZV-70; save-then-redeploy persistence проверяется в ZV-25/ZV-31. Production credentials и cloud resource provisioning не использовались.

Auth Provider, tenant membership и RLS принадлежат WP-004/ZV-46/ZV-19; authorization-aware media access и provider Storage policies принадлежат WP-005/ZV-70. WP-003 фиксирует только private-bucket boundary, configured identity и безопасный read-only verification path.
