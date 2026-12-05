# WP-003 — Infrastructure & Environments

## Статус

Реализованы локальные typed safety boundaries, redaction/evidence contracts, quota policy, dependency gate, synthetic fixture contract и CI gate scaffolding. Live Supabase/Vercel inventory, cloud provisioning, billing changes и public deployment не выполнялись.

## Jira snapshot

Проверка через Atlassian MCP выполнена 2026-12-04 по JQL `labels = "wp-003" ORDER BY Rank ASC`. Порядок такой: ZV-26, ZV-27, ZV-28, ZV-33, ZV-120; все задачи имеют статус `To Do`. ZV-16 (WP-001) — `Done`; ZV-22 (WP-002 typed runtime configuration) — `To Do` и остаётся implementation gate для environment/deployment changes. Соответствующая страница [Notion WP-003](https://app.notion.com/p/42a8dfb7ff5a810f861ad41e45d16113) fetched 2026-12-04 и имеет статус `In Progress`.

## Реализованные границы

- `src/shared/config/target-guard.ts` отклоняет missing, unavailable, mismatched targets, Preview и production destructive operations.
- `src/shared/config/evidence.ts` создаёт redacted evidence records со статусами `pass`, `fail`, `not-run`, `blocked`.
- `src/shared/config/quota-policy.ts` фиксирует policy 70% warning, 85% owner review, 95% block non-essential; paid overage запрещён, security checks обязательны.
- `src/shared/config/dependency-gate.ts` блокирует применимые `critical`/`high` findings в `production` или `reachable-unknown`, если нет действующего Governance exception; после обновления `next` production-only audit clear.
- [WP-002 / ZV-22 runtime configuration contract](verification/wp-002-runtime-config.md) фиксирует канонические env names, target identity и namespaces без принятия Auth/tenant contracts; документ предоставлен владельцу на согласование, Jira Done не заявляется.
- `lib/supabase-rest.ts` больше не создаёт Storage bucket автоматически: существующий bucket только проверяется как private.
- `src/shared/config/storage.ts` не допускает signed URL или URL-like value как canonical object key.
- `.github/workflows/wp-003-security-gate.yml` выполняет mandatory repository checks и dependency gate.
- Preview остаётся disabled; backup target/runner не выбран.

## Ограничения текущего запуска

Supabase CLI доступен (`3.5.0`), Docker отвечает (`29.4.1`), а фактический runtime disk limit подтверждён из контейнера: `102.1G` total, что соответствует заявленным 104 GB decimal. Локальный Docker Desktop `settings.json` всё ещё показывает старое `diskSizeMiB=61035`; это зафиксировано как UI/config discrepancy, но не мешает текущему Docker context.

Локальный isolated target `supabase:testing:local-zveri` прошёл start, migrations, seed, database lint, smoke, ранее skipped integration tests и project-scoped cleanup. Для прохождения намеренной private-bucket guard перед миграциями был создан только synthetic local `character-poc`; внешние provider targets не использовались. Parallel fixed-port target и live provider inventory остаются `not-run`; live inventory выполняется только после принятия `ZV-22` и read-only provider access.

## Evidence

- [Storage verification](verification/wp-003-storage.md)
- [Provider inventory](verification/wp-003-provider-inventory.md)
- [Ephemeral verification](verification/wp-003-ephemeral.md)
- [Secrets verification](verification/wp-003-secrets.md)
- [Quota verification](verification/wp-003-quota.md)
- [Dependency verification](verification/wp-003-dependencies.md)
- [Summary](verification/wp-003-summary.md)

## Convergence status

После implement pass выполнены `analyze` и read-only `converge`. Набор Spec Kit сохранён ровно из 58 технических задач; typed WP-002 contract подготовлен, но ZV-22 не переведена в `Done`. T053/T054 и связанные T018/T024 reclassified как deferred cross-package work: Auth/Identity/tenant/RLS принадлежат WP-004, а media authorization/Storage policies — WP-005. T015–T017 выполнены на локальном target; открыты T006/T052, T051, T055 и T058: Jira/owner acceptance, provider evidence, reusable lifecycle preflight/parallel evidence и final review. T018/T024/T053/T054 не являются WP-003 blockers. T056/T057 выполнены; документы разделяют implemented, `not-run`, `blocked` и deferred claims.
