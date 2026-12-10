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

Оператор обязан явно передать `ZVERI_ENV=testing` до запуска CLI. `ZVERI_TARGET`
обязателен; `ZVERI_EXPECTED_TARGET` остаётся optional по контракту ZV-22 и, если
передан, должен совпасть с observed fingerprint:

```sh
ZVERI_ENV=testing \
ZVERI_TARGET=supabase:testing:local-zveri \
ZVERI_EXPECTED_TARGET=supabase:testing:local-zveri \
npm run ephemeral:plan -- --execute
```

`scripts/ephemeral-test.ts` выполняет следующий порядок на свежем временном
target:

1. Target guard требует явный `ZVERI_ENV=testing` и непустой `ZVERI_TARGET`.
   `ZVERI_EXPECTED_TARGET` проверяется только если задан; при отсутствии
   `ZVERI_ENV`, non-testing environment или mismatch запуск блокируется до
   создания workdir, Docker/Storage/seed операций. Поэтому прежний безопасный
   вызов без expected fingerprint также действителен:
   `ZVERI_ENV=testing ZVERI_TARGET=supabase:testing:local-zveri npm run ephemeral:plan -- --execute`.
   Executor повторно вычисляет это admission decision из сохранённых
   `environment`/target/fingerprint непосредственно перед side effects; forged
   `state=provisioning` и дополнительные параметры (`target`, `skipSmoke`) не
   могут обойти отказ.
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
   печатается. Smoke принимает только `http://127.0.0.1:<apiPort>`, где
   `<apiPort>` совпадает с портом собственного временного target; другой адрес
   или порт отклоняется до сетевого запроса. Read-only smoke проверяет REST
   `workspaces` и Storage metadata (`character-poc`, `public=false`,
   `file_size_limit=52428800`). Каждый запрос имеет AbortSignal и 5-секундный
   timeout; отмена прерывает запрос и запрещает успешный итоговый статус.
6. Если `start` сообщает о collision (`EADDRINUSE`, `address already in use` или
   эквивалентное сообщение), lifecycle один раз останавливает и удаляет только
   свой частично поднятый target, освобождает его зарезервированные порты и
   повторяет план с новым project ID/workdir/портами. При ошибке этого cleanup
   retry не выполняется, а результат остаётся residual с причиной.
7. Cleanup выполняет только
   `supabase stop --project-id <собственный-id> --no-backup` и удаляет свой
   временный workdir. SIGINT/SIGTERM останавливает текущую CLI-команду, ждёт
   подтверждённого `close` процесса перед cleanup и переводит lifecycle в тот же
   project-scoped cleanup path. На Unix CLI запускается в собственной process
   group, поэтому штатный сигнал и bounded SIGKILL посылаются всему дереву
   собственного запуска; Windows использует доступный child-process fallback.
   Если `close` не подтверждён, cleanup намеренно не вызывается, результат
   residual явно сообщает, что процесс мог остаться запущенным. Partial
   bootstrap также всегда проходит через этот cleanup path. Для safe diagnosis
   в таком residual нужно использовать только напечатанный project ID и
   reported child PID, `ps` для этого PID и
   `docker ps --filter name=supabase_<project-id>` после подтверждения, что lifecycle process
   завершён; broad kill/prune не применяется. На Windows child fallback не
   гарантирует уничтожение отдельно отсоединённого descendant; такой residual
   остаётся диагностическим, а не поводом для широкого kill.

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
| Target guard: matching testing target | pass | `GITHUB_RUN_ID=zv27-review-single-final-20261210` завершился `state=cleaned`, `cleanupResult=cleaned`, `collisionRetryCount=0`, `smokeResult=passed`; отдельный реальный run `zv27-review-optional-expected` без `ZVERI_EXPECTED_TARGET` также завершился `state=cleaned`, `cleanupResult=cleaned`, `smokeResult=passed`. |
| Target guard: wrong target / environment | pass | Fingerprint mismatch → exit 1, `reasonCode=target_mismatch`; `ZVERI_ENV=development` → exit 1, blocked before Docker; no run-owned containers. |
| Target guard: missing explicit environment | pass | Real CLI `npm run ephemeral:plan -- --execute` with `ZVERI_ENV` absent and synthetic target → exit 1, `reasonCode=target_required`; no `supabase start`/`docker exec`. |
| Executor admission invariant (synthetic) | pass (unit) | Forged `state=provisioning` with mismatched target returned `state=blocked`, `reasonCode=target_mismatch`, and invoked zero runner commands even with an explicit target/`skipSmoke`. |
| Supabase CLI / Docker | pass | `npx --yes supabase@3.5.0 --version` → `3.5.0`; Docker server → `29.4.1`. |
| Fresh local lifecycle (normal) | pass | Project `zv27-zv27-review2-single-07e6aab5b01c` used a temporary workdir and dynamic ports, then passed private-bucket preflight, `db push --include-seed`, REST + Storage smoke and project cleanup (`state=cleaned`, `smokeResult=passed`). |
| Migrations and synthetic seed | pass | Four versioned migrations applied by `db push`; seed returned both `WP-003 Workspace A/B`. |
| Safe smoke | pass | REST returned both synthetic Workspaces; Storage metadata returned `id=character-poc`, `public=false`, `file_size_limit=52428800`. |
| Parallel independent runs (normal) | pass | Concurrent `zv27-review2-a` and `zv27-review2-b` returned `state=cleaned`, `cleanupResult=cleaned`, `collisionRetryCount=0`, `smokeResult=passed`; project IDs `zv27-zv27-review2-a-d4de4568256d` and `zv27-zv27-review2-b-eefbf3d7fd1d`; no `supabase_zv27-*` containers or `zv27` volumes remained. |
| Port collision retry (synthetic) | pass (unit) | Injected first `supabase start` collision; lifecycle issued project-scoped stop before second start, changed workdir/project configuration, retried once, and ended `state=cleaned`, `collisionRetryCount=1`; no real external collision or foreign resource was used. |
| Partial bootstrap / command failure (synthetic) | pass (unit) | Injected `docker exec` preflight failure after start; stop followed the failed bootstrap and result was `state=residual`, `cleanupResult=cleaned`. Injected cleanup failure reports `cleanupResult=residual`; no real foreign resource was involved. |
| Cancellation (normal local) | pass | SIGINT run `zv27-review2-cancel` and SIGTERM run `zv27-review2-cancel-term` each exited 1 with `state=residual`, `cleanupResult=cleaned`, project-scoped stop after confirmed child `close`, and errors explicitly stating `child process stopped before escalation`; no `supabase_zv27-*` containers remained. |
| Project-scoped cleanup | pass | After every successful, parallel and cancelled run, `docker ps -a` showed no run-owned Supabase containers. No other-project resources were stopped or pruned. |
| Synthetic HTTP smoke path (unit) | pass (synthetic) | Wrong `127.0.0.1` port made zero requests; SIGTERM aborted a pending request and returned residual without `smokeResult`; a non-cancellable request timed out at 5000ms and returned residual. Request errors redact apikey/Authorization values. This is not the real Next.js server smoke below. |
| Next.js smoke (synthetic separate target) | pass (synthetic) | Built app served `/` with HTTP 200 using `ZVERI_TARGET=supabase:testing:next-smoke` and synthetic local-only provider values; unauthenticated `/api/v1/characters` returned HTTP 401 Problem Details. No auth bypass or test-only auth weakening was configured; the own `next start` process was terminated and port was free. |
| GitHub manual workflow | not-run (gated) | `workflow_dispatch` was not launched in this local verification; live provider prerequisite remains gated. The local CLI path above is the Jira-accepted local alternative. |
| Cloud ephemeral target | not-run | Explicitly out of this local-only verification; no cloud credentials or provider mutation used. |

## Checks

| Check | Result |
|---|---|
| `npm ci --ignore-scripts` | pass; lockfile-resolved install. npm reported 13 existing audit findings; no dependency was added. |
| `npm run typecheck` | pass |
| `npm run lint` | pass with one pre-existing `@next/next/no-img-element` warning in `app/page.tsx`; zero errors |
| Target lifecycle tests | pass: command `node --experimental-test-module-mocks --import tsx --test tests/unit/ephemeral-lifecycle.spec.ts tests/integration/ephemeral-isolation.spec.ts` → 18 total, 17 passed, 0 failed, 1 explicitly skipped (`SUPABASE_E2E_ENABLED` false); covers executor admission, missing-env, optional-expected, collision-order, partial-bootstrap, owned-port, abort, timeout, redaction and final-status cancellation regressions |
| Full `npm test` | pass: 86 total, 84 passed, 0 failed, 2 explicitly skipped integration tests (`SUPABASE_E2E_ENABLED` false) |
| Architecture/build/dependency gates | `npm run check:architecture` pass; `npm run build` pass; `npm run audit:dependency-gate` review with `productionExitCode=0` and no blocking findings (development-only findings remain recorded). No change to Auth, tenant RLS, user Storage policies, ZV-29 orchestration or final ZV-106 fixtures. |

## Boundaries and skips

- This change owns lifecycle orchestration only. Auth/Identity, tenant
  membership/RLS and user Storage authorization remain downstream WP-004/WP-005
  work and are not claimed here.
- `supabase/fixtures/seed.sql` and `manifest.json` remain unchanged; they are
  bounded synthetic fixtures, not the final ZV-106 fixture implementation.
- Cloud/provider inventory, Production/Vercel checks, paid resources and a
  permanent CI runner were not used. CI orchestration remains ZV-29.
- Jira was re-read through Atlassian MCP on 2026-12-10: ZV-22 is `Done` with
  typed runtime configuration; this verification makes no Jira or Notion edits.
- SIGINT and SIGTERM were verified while a local start was in progress. Hard
  power loss or a host-level Docker daemon crash cannot be proven from this
  process; on such failure the result is intentionally residual and the safe
  follow-up is to inspect only the reported project ID and run its
  project-scoped `supabase stop --project-id ... --no-backup` after confirming
  no lifecycle process remains.
