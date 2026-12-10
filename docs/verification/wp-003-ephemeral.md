# WP-003 Ephemeral verification

## Scope and source alignment

Проверка относится к ZV-27 (WP-003, T055) и выполнялась 2026-12-10 от
`origin/main` SHA `97a40c551bdab1a55b4226ac0fe7284b0d9c9e0e`. Перед изменениями
сверены `AGENTS.md`, ратифицированная Constitution v1.1.0, Jira
[ZV-27](https://andriysofteng.atlassian.net/browse/ZV-27) через Atlassian MCP и
эта verification page на
[GitHub](https://github.com/hiegova/zveri/blob/main/docs/verification/wp-003-ephemeral.md).

Проверяется только одноразовый локальный Supabase CLI/Docker target. Каждый run
копирует `supabase/` во временный workdir, получает собственный project ID и два
свободных localhost-порта, использует только synthetic fixture `wp-003-v1`, а
затем удаляет собственные containers, volumes и временный workdir. Development,
Production, облачные Supabase/Storage, рабочие данные, foreign containers,
глобальный prune, платные ресурсы и постоянные сервисы не использовались.

## Reproducible lifecycle

Оператор обязан передать одинаковые testing target fingerprints:

```sh
ZVERI_ENV=testing \
ZVERI_TARGET=supabase:testing:local-zveri \
ZVERI_EXPECTED_TARGET=supabase:testing:local-zveri \
npm run ephemeral:plan -- --execute
```

`scripts/ephemeral-test.ts` выполняет следующий порядок на свежем временном
target:

1. Target guard требует `ZVERI_ENV=testing`, непустой `ZVERI_TARGET` и точное
   совпадение с `ZVERI_EXPECTED_TARGET`. При отсутствии expected target,
   non-testing environment или mismatch запуск блокируется до
   Docker/Storage/seed операций.
2. Во временной копии config отключаются migrations и seed, чтобы штатный
   `supabase start` не применил защищённую migration раньше preflight. Studio,
   mailpit, vector, logflare и edge-runtime исключены: они не нужны этому
   smoke и создают лишние port bindings.
3. После запуска локальной БД выполняется только project-scoped
   `docker exec supabase_db_<project-id> psql ...`. SQL preflight добавляет
   отсутствующий `character-poc` как private bucket с лимитом 50 MiB, но
   немедленно завершается ошибкой для public bucket или несовместимого bucket.
   Он не создаёт policies, users, tenants или Auth state.
4. Config временного target переключается обратно на migrations/seed, затем
   `supabase db push --include-seed` применяет versioned migrations и synthetic
   seed без `db reset`: reset здесь опасен, потому что пересоздаёт БД и удаляет
   подготовленный bucket.
5. `supabase status --output env` читается только в памяти; service key не
   печатается. Read-only smoke проверяет REST `workspaces` и Storage metadata
   (`character-poc`, `public=false`, `file_size_limit=52428800`).
6. Cleanup выполняет только
   `supabase stop --project-id <собственный-id> --no-backup` и удаляет свой
   временный workdir. SIGINT/SIGTERM останавливает текущую CLI-команду и
   переводит lifecycle в тот же project-scoped cleanup path.

Protected migration
`20261204000100_infrastructure_boundaries.sql` не изменялась и по-прежнему
отклоняет отсутствующий или public bucket. Ранее на свежем probe target без
preflight наблюдался ожидаемый `MigrationApplyError: Existing character-poc
bucket is missing or public; stop without provisioning`; исправление лишь
представляет явный local preflight до migration, не ослабляя guard и не добавляя
автопровижининг в production/provider adapter.

## Evidence — 2026-12-10

| Check | Result | Evidence |
|---|---|---|
| Target guard: matching testing target | pass | `npm run ephemeral:plan -- --execute` завершился `state=cleaned`, `cleanupResult=cleaned`, `smokeResult=passed`. |
| Target guard: wrong target / environment | pass | Fingerprint mismatch → exit 1, `reasonCode=target_mismatch`; `ZVERI_ENV=development` → exit 1, blocked before Docker; no run-owned containers. |
| Supabase CLI / Docker | pass | `npx --yes supabase@3.5.0 --version` → `3.5.0`; Docker server → `29.4.1`. |
| Fresh local lifecycle | pass | Temporary workdir, unique project/ports, start without migrations, private-bucket preflight, `db push --include-seed`, REST + Storage smoke, project cleanup. |
| Migrations and synthetic seed | pass | Four versioned migrations applied by `db push`; seed returned both `WP-003 Workspace A/B`. |
| Safe smoke | pass | REST returned both synthetic Workspaces; Storage metadata returned `id=character-poc`, `public=false`, `file_size_limit=52428800`. |
| Parallel independent runs | pass | Two concurrent runs `GITHUB_RUN_ID=parallel-a` and `parallel-b` both returned `state=cleaned`, `smokeResult=passed`; no `zv27-*` or Supabase containers remained. Distinct temporary configs, project IDs and dynamic ports were used. |
| Plausible command failure | pass (unit) | Injected runner failure in `ephemeral lifecycle reports residual state when cleanup fails` invokes cleanup and reports `cleanupResult=residual`; no real foreign resource was involved. |
| Cancellation | pass | SIGINT during `cancel-run-2` returned exit 1 with `state=residual`, `cleanupResult=cleaned`, `error=Ephemeral lifecycle interrupted by SIGINT.`; no `zv27-*` or Supabase containers remained. |
| Project-scoped cleanup | pass | After every successful, parallel and cancelled run, `docker ps -a` showed no run-owned Supabase containers. No other-project resources were stopped or pruned. |
| Cloud ephemeral target | not-run | Explicitly out of this local-only verification; no cloud credentials or provider mutation used. |

## Checks

| Check | Result |
|---|---|
| `npm ci --ignore-scripts` | pass; lockfile-resolved install. npm reported 13 existing audit findings; no dependency was added. |
| `npm run typecheck` | pass |
| `npm run lint` | pass with one pre-existing `@next/next/no-img-element` warning in `app/page.tsx`; zero errors |
| Focused `npm test -- --test-name-pattern='ephemeral|target'` | pass: 72 passed, 0 failed, 2 skipped by name filter |
| Full `npm test` | pass: 73 passed, 0 failed, 2 explicitly skipped integration tests (`SUPABASE_E2E_ENABLED` false) |
| Architecture/build/dependency gates | `npm run check:architecture` pass; `npm run build` pass; `npm run audit:dependency-gate` review with `productionExitCode=0` and no blocking findings (development-only findings remain recorded). No change to Auth, tenant RLS, user Storage policies, ZV-29 orchestration or final ZV-106 fixtures. |

## Boundaries and skips

- This change owns lifecycle orchestration only. Auth/Identity, tenant
  membership/RLS and user Storage authorization remain downstream WP-004/WP-005
  work and are not claimed here.
- `supabase/fixtures/seed.sql` and `manifest.json` remain unchanged; they are
  bounded synthetic fixtures, not the final ZV-106 fixture implementation.
- Cloud/provider inventory, Production/Vercel checks, paid resources and a
  permanent CI runner were not used. CI orchestration remains ZV-29.
- A cancellation is verified with SIGINT while a local start is in progress.
  Hard power loss or a host-level Docker daemon crash cannot be proven from this
  process; on such failure the result is intentionally residual and the safe
  follow-up is to inspect only the reported project ID and run its project-scoped
  `supabase stop --project-id ... --no-backup`.
