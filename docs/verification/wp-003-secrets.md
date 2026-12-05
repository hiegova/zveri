# WP-003 Secrets verification

## Матрица

| Environment | Data/Storage/Auth | Secret scope | Preview policy |
|---|---|---|---|
| Development | local-only Supabase CLI/Docker | local server/CLI | N/A |
| Ephemeral Testing | per-run disposable target and synthetic data | CI-only per run | N/A |
| Production | existing cloud Supabase/Vercel | protected server/CI | N/A |
| Preview | disabled | no credentials | blocked until independent non-production Supabase |

Service-role keys, PostgreSQL credentials, OAuth secrets и backup namespace slots не попадают в Git, client bundle, logs, fixtures, reports или archives. Rotation procedure: add → verify → cutover → revoke → incident handling. Backup target и runner не выбирались.

## Read-only local configuration inventory

Проверены только имена переменных, без чтения или записи значений:

- `.env.example` содержит канонический ZV-22 набор (`ZVERI_*`, `SUPABASE_*`, `POSTGRES_URL_NON_POOLING`, `NEXT_PUBLIC_APP_URL`).
- `.env.local` содержит legacy/local names (`POSTGRES_*`, `SUPABASE_ANON_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`), но не содержит всех обязательных `ZVERI_ENV`, `ZVERI_TARGET`, `SUPABASE_STORAGE_BUCKET` и provider identity names.
- Shell environment не содержит `SUPABASE_ACCESS_TOKEN`, `VERCEL_*` или `ZVERI_*` values for provider inventory.

Это configuration drift, зафиксированный без раскрытия secret values. `.env.local` не изменялся: его актуализация требует owner-approved local credentials/target mapping and must not be inferred from production values.
