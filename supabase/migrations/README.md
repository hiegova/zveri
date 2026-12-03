# Versioned migrations

Миграции применяются лексикографически по имени через `npm run db:apply-schema`. Каждая миграция выполняется в собственной транзакции. `supabase/schema.sql` остаётся историческим PoC-артефактом и не является deploy step.

Legacy backfill требует явного `ZVERI_LEGACY_WORKSPACE_ID` и `ZVERI_LEGACY_IDENTITY_SUBJECT`, если в старых таблицах есть строки без Workspace mapping. При отсутствии mapping миграция завершается ошибкой и не назначает владельца сама.
