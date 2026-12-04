# WP-003 Storage verification

## Выполнено

- `lib/supabase-rest.ts` проверяет существующий bucket через read-only GET и требует `public=false`.
- `src/shared/config/storage.ts` отклоняет URL-like object identifiers.
- SQL harness добавлен в `supabase/tests/storage-isolation.sql`.

## Не выполнено в текущем окружении

Supabase CLI `3.5.0` и Docker `29.4.1` доступны, но локальный `supabase start` заблокирован `No space left on device` при инициализации PostgreSQL. Поэтому live private-bucket/provider check имеет статус `blocked`, а cloud target — `not-run`. RLS, authorized/unauthorized object access принадлежат ZV-19/ZV-70; save-then-redeploy persistence проверяется в ZV-25/ZV-31. Production credentials и cloud resource provisioning не использовались.

Auth Provider, tenant membership и RLS принадлежат WP-004/ZV-46/ZV-19; authorization-aware media access и provider Storage policies принадлежат WP-005/ZV-70. WP-003 фиксирует только private-bucket boundary, configured identity и безопасный read-only verification path.
