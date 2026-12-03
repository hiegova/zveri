# Database verification harness

SQL checks запускаются на disposable PostgreSQL/Supabase target, отличном от production. Перед запуском задаются `ZVERI_ENV`, `ZVERI_TARGET`, `POSTGRES_URL_NON_POOLING`, `SUPABASE_URL` и `SUPABASE_SERVICE_ROLE_KEY`.

`foundation-migrations.sql` проверяет replay/constraints; `tenant-isolation.sql` проверяет RLS и cross-workspace отрицательные сценарии. Если disposable target недоступен, evidence записывается как `NOT RUN` с причиной.
