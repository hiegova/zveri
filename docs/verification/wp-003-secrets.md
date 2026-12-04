# WP-003 Secrets verification

## Матрица

| Environment | Data/Storage/Auth | Secret scope | Preview policy |
|---|---|---|---|
| Development | local-only Supabase CLI/Docker | local server/CLI | N/A |
| Ephemeral Testing | per-run disposable target and synthetic data | CI-only per run | N/A |
| Production | existing cloud Supabase/Vercel | protected server/CI | N/A |
| Preview | disabled | no credentials | blocked until independent non-production Supabase |

Service-role keys, PostgreSQL credentials, OAuth secrets и backup namespace slots не попадают в Git, client bundle, logs, fixtures, reports или archives. Rotation procedure: add → verify → cutover → revoke → incident handling. Backup target и runner не выбирались.
