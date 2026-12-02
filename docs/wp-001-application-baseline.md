# WP-001 — Application Baseline

## Метаданные обследования

| Поле | Значение |
| --- | --- |
| Проект | Zveri |
| Релиз | v0.1.0 — Foundation |
| Work Package | WP-001 — Application Baseline |
| Jira | [ZV-16](https://andriysofteng.atlassian.net/browse/ZV-16) |
| Дата обследования | 2026-12-02 |
| Текущий commit | `b58fea4` (`WP-001-Application-Baseline`) |
| Область | Только обследование и документирование; код, схема БД, Jira и Notion не изменялись |

## 1. Итог

Репозиторий содержит минимальный работающий POC на Next.js App Router для одного
фиксированного персонажа. POC реализует серверное сохранение текстовых данных и
JSON metadata, загрузку одного изображения и одного аудиофайла в закрытый
Supabase Storage, чтение через серверный proxy, ревизии, audit log, полный JSON
backup и restore с проверкой SHA-256. CLI дополнительно умеет работать с
`rclone`-remote.

Это не baseline production-приложения и не реализация согласованной архитектуры
Zveri целиком. В репозитории отсутствуют аутентификация, tenant isolation,
Workspace-модель, RLS, каталог, версионированный REST API `/api/v1`, OpenAPI,
инкрементальные и выборочные backup-операции, фоновые задания, i18n, Storybook,
тестовый набор, CI и versioned migrations.

Ключевой вывод: приложение технически собирается и локально запускается, но
бизнес-операции с Supabase и Storage в этом checkout не подтверждены из-за
отсутствующих environment variables. Развёртывание текущих write/read/restore
маршрутов без отдельного auth-слоя противоречило бы требованиям безопасности и
изоляции Constitution.

## 2. Источники и метод

Использованы следующие источники:

- [Бизнес-требования и архитектура Zveri](https://app.notion.com/p/4238dfb7ff5a81d0a966f49297857f4c), включая BR-01…BR-25, согласованные архитектурные решения, POC и открытые вопросы.
- [Project Constitution v1.0.0 в Notion](https://app.notion.com/p/4288dfb7ff5a81a79a6bcd2f0a36efc4).
- Репозиторная [Constitution](../.specify/memory/constitution.md) и [AGENTS.md](../AGENTS.md).
- Jira [ZV-16](https://andriysofteng.atlassian.net/browse/ZV-16).
- Текущий код, конфигурация, lockfile, README и SQL-схема.

Пункты исходной архитектурной страницы, помеченные как предложение, roadmap или
открытый вопрос, не трактовались как реализованные требования. Результаты
разделены на:

- проверено статически в checkout;
- проверено запуском локальной команды или HTTP-запросом;
- не проверено из-за отсутствия изолированной Supabase-конфигурации;
- расхождение с утверждённой архитектурой.

## 3. Контекст Constitution и Spec Kit

### 3.1 Локальные правила

- [AGENTS.md](../AGENTS.md) требует читать `.specify/memory/constitution.md` до планирования, реализации и review и направляет браузерную работу через `orca-cli`, а Jira/Notion — через MCP.
- Репозиторная Constitution имеет версию `1.0.0`, дату ратификации `2026-11-30` и является каноническим локальным источником инженерных ограничений.
- Обязательные для текущего baseline принципы: non-invention и traceability, минимальный scope, модульный монолит + Ports and Adapters, явные server-side boundaries, server authorization, tenant isolation, versioned migrations, проверяемые quality gates, разделение окружений и русский explanatory prose в артефактах Spec Kit.

### 3.2 Конфигурация Spec Kit

Проверено:

- `.specify/init-options.json`: Codex integration, `speckit_version: 1.1.2`, sequential feature numbering, skills enabled.
- `.specify/integration.json`: Codex integration версии `1.1.2`.
- `.specify/workflows/speckit/workflow.yml`: full SDD cycle `specify → plan → tasks → implement` с gate-проверками между фазами.
- `.specify/workflows/workflow-registry.json`: установлен workflow `speckit` версии `1.0.1`.
- `spec-kitty` в окружении доступен, версия CLI `3.2.7`.

В текущем checkout нет feature-артефактов `spec.md`, `plan.md`, `tasks.md`,
`research.md` или отдельного mission runtime state. Поэтому для WP-001 применён
документационный baseline-flow: источники → инвентаризация → проверки → отчёт.
Полный feature-цикл Spec Kit и `implement/converge` для этого обследования не
запускались и не требуются Definition of Done WP-001.

### 3.3 Расхождение статуса Constitution

Notion-страница Project Constitution v1.0.0 помечена как «Initial version for
owner review and adoption» и содержит `Ratified: pending owner adoption`. Локальная
копия в репозитории содержит ratification date `2026-11-30`. Это несогласованное
состояние источников; оно не изменялось агентом. До следующего governance-шага
владелец должен подтвердить, что локальная версия и Notion-версия синхронизированы
по статусу и содержанию.

## 4. Инвентарь репозитория

### 4.1 Фактическая структура

```text
app/
  layout.tsx                         Корневой layout и metadata
  page.tsx                           Единственный экран POC
  actions.ts                         Server Actions save/restore
  api/backup/route.ts                GET полного JSON backup
  api/media/[kind]/route.ts          GET image/audio через Storage proxy
  globals.css                        Tailwind 4 + проектные CSS-классы
lib/
  types.ts                           Типы и константы POC
  supabase-rest.ts                   REST/Storage HTTP-адаптер
  backup.ts                          Сохранение, ревизии, backup/restore/checksum
scripts/
  apply-schema.ts                    Выполнение supabase/schema.sql через pg
  backup.ts                          rclone CLI full/verify/restore/list
  seed-media.ts                      Загрузка локальных MP3/JPG в POC
supabase/
  schema.sql                         Единственный SQL-файл схемы
public/                              Статические Create Next App assets
.specify/                            Spec Kit configuration, templates, scripts
.agents/skills/                       Codex Spec Kit skill files
```

Точек входа приложения две категории:

1. Web: `app/page.tsx`, `app/actions.ts`, `/api/backup`, `/api/media/[kind]`.
2. CLI: `scripts/backup.ts`, `scripts/apply-schema.ts`, `scripts/seed-media.ts`.

### 4.2 Конфигурационные файлы

- `package.json`, `package-lock.json` — зависимости и команды.
- `tsconfig.json` — strict TypeScript, alias `@/*`, `noEmit`, Next plugin.
- `next.config.ts` — `allowedDevOrigins: ["127.0.0.1"]`.
- `eslint.config.mjs` — ESLint 9 + `eslint-config-next` core web vitals/typescript.
- `postcss.config.mjs` — `@tailwindcss/postcss`.
- `app/globals.css` — `@import "tailwindcss"`, CSS variables и вручную определённые классы.
- `.gitignore` — исключает `node_modules`, `.next`, `.env*`, backup-папку и debug logs.
- `.specify/*` — Spec Kit configuration и workflow.

В репозитории не обнаружены GitHub Actions workflow, Dockerfile проекта,
`vercel.json`, OpenAPI-документ, Storybook-конфигурация, Vitest/Playwright
конфигурация, dependency-cruiser configuration, миграционная директория или
отдельная архитектурная документация.

## 5. Фактический технологический стек

Версии ниже взяты из `package-lock.json` после `npm ci --ignore-scripts`.

| Область | Факт |
| --- | --- |
| Runtime при проверке | Node.js `v22.22.0`, npm `10.9.4` |
| Web framework | Next.js `16.2.4`, App Router, Turbopack build |
| UI runtime | React `19.2.4`, React DOM `19.2.4` |
| Язык | TypeScript `5.9.3`, strict mode |
| Styling | Tailwind CSS `4.2.2`, `@tailwindcss/postcss` `4.2.2`, ручной CSS |
| Lint | ESLint `9.39.4`, `eslint-config-next` `16.2.4` |
| DB driver | `pg` `8.23.1` используется только в `scripts/apply-schema.ts` |
| Script runner | `tsx` `4.23.15` |
| Backend access | Собственный fetch-клиент Supabase REST API и Storage API; `@supabase/supabase-js` не подключён |
| Database | Supabase PostgreSQL по архитектурному намерению; реальное подключение из checkout не проверено |
| File storage | Supabase Storage по архитектурному намерению; bucket `character-poc`, private |
| Backup target | `rclone` `v1.76.0` доступен локально; remote не проверялся |
| Local infrastructure | Docker `29.4.1` доступен и daemon отвечает; Supabase CLI не установлен |
| Package lock | npm lockfile version `3` |

Не подключены и не обнаружены в `package.json`: `next-intl`, shadcn/ui, Base UI,
Storybook, Vitest, React Testing Library, Playwright, pgTAP,
dependency-cruiser, Supabase CLI, `@supabase/supabase-js` и OpenAPI tooling.
`zod` присутствует транзитивно в установленном дереве, но не является прямой
зависимостью проекта.

## 6. Текущее поведение и функциональность

### 6.1 Что реализовано в коде

1. Единственная страница принимает `name`, `summary`, `description`, JSON
   metadata и необязательные image/audio файлы.
2. Save использует фиксированный slug `test-character` и upsert в таблицу
   `characters`.
3. Изображение и аудио отправляются в private bucket Supabase Storage, а
   metadata, object path, content type, size и SHA-256 сохраняются в
   `character_files`.
4. При сохранении создаются `character_revisions` и `audit_log_events`.
5. `/api/media/[kind]` читает объект через серверный service-role proxy, не
   выдавая Storage URL в UI.
6. `/api/backup` формирует полный JSON-пакет с DB rows и base64-бинарными
   файлами, затем проверяет размер и SHA-256.
7. Restore проверяет пакет, загружает бинарные файлы, повторно читает их из
   Storage для checksum verification и upsert-ит DB rows.
8. CLI `scripts/backup.ts` предоставляет команды `full`, `verify`, `restore`,
   `list` и использует `rclone` для remote target.

### 6.2 Что подтверждено только статически

По коду видно наличие перечисленных механизмов. Их фактическая работа с
Supabase, Storage и внешним remote не подтверждена в этом запуске, потому что в
checkout нет `.env.local` или другого env-файла и не предоставлены изолированные
dev/test credentials.

Особенно не подтверждены:

- применение `supabase/schema.sql` к тестовой БД;
- создание private bucket;
- save/read/revision/audit на реальных данных;
- загрузка, замена, выдача и воспроизведение реальных файлов;
- round-trip backup/restore в независимую БД и Storage;
- сохранность после повторного деплоя;
- `rclone` upload/check/download с настроенным remote;
- побайтовое совпадение файлов в изолированном recovery target;
- конкурентное редактирование, tenant isolation и negative access tests.

### 6.3 Ограничения текущего POC

- Ровно один глобальный персонаж определяется фиксированным slug.
- Для каждого персонажа поддерживается максимум один `image` и один `audio` row.
- Backup — один полный JSON-пакет; он содержит base64 и не является проверенным
  переносимым форматом для больших объёмов.
- CLI не содержит команду incremental/selective backup или selective restore.
- Restore выполняется в текущий настроенный Supabase и не имеет dry-run,
  выбора target, конфликтной политики или предварительной копии текущего
  состояния.
- Нет удаления персонажа, soft delete, сохранения удалений в change tracking и
  отдельного UI истории.
- Нет микрофонной записи через `MediaRecorder`.
- Все операции используют service-role key и не имеют пользовательской
  аутентификации. README прямо называет это ограничением PoC.

## 7. Архитектурная оценка

### 7.1 Границы и поток вызовов

Фактический поток выглядит так:

```text
UI Server Component / Server Action / Route Handler
                ↓
         lib/backup.ts
                ↓
      lib/supabase-rest.ts
                ↓
       Supabase REST + Storage
```

Это позволяет проверить минимальный Storage/backup PoC, но не соответствует
полному потоку `UI → application use cases → domain/repository contracts →
adapters`, потому что отдельные domain и application слои отсутствуют.
`lib/backup.ts` одновременно содержит orchestration, POC business behavior,
формат backup и вызовы infrastructure adapter.

Положительная часть: UI не импортирует Supabase SDK напрямую, а privileged
вызовы находятся в server-side paths текущего приложения. Ограничение: нет
`server-only` guard для `lib/backup.ts`/`lib/supabase-rest.ts`, нет composition
root с явной передачей зависимостей и нет архитектурной проверки запретных
импортов.

### 7.2 Данные, транзакции и миграции

`supabase/schema.sql` создаёт четыре таблицы:

- `characters`;
- `character_files`;
- `character_revisions`;
- `audit_log_events`.

Есть UUID primary keys, foreign keys, `jsonb` metadata/snapshot/payload,
ограничение `kind in ('image', 'audio')`, unique `(character_id, kind)` и
индексы по `character_id`. Это достаточная минимальная схема для POC.

Отсутствуют `workspace_id`, users/memberships, RLS, Storage policies, soft
delete/change tracking, optimistic-lock version, triggers for updated timestamps,
versioned migration history и SQL tests. Схема представлена одним SQL-файлом и
применяется целиком через `pg`.

`saveCharacterFromForm` выполняет несколько независимых REST-запросов:
character upsert → Storage upload → file upsert → revision insert → audit insert.
`restoreBackupPackage` аналогично выполняет последовательные upsert/upload
операции. Единой транзакции, idempotency key, outbox или безопасной компенсации
при частичном отказе нет.

Номер ревизии вычисляется как `MAX/latest + 1` отдельным чтением, поэтому два
конкурентных сохранения могут получить один номер и завершиться конфликтом или
потерей ожидаемого порядка. При замене файла новый path записывается через
upsert, но прежний Storage object явно не удаляется.

### 7.3 Server/API boundary

Имеющиеся endpoints:

- `GET /api/backup`;
- `GET /api/media/image`;
- `GET /api/media/audio`.

Они не находятся под `/api/v1`, не имеют DTO/runtime validation, OpenAPI,
RFC 9457 Problem Details, request ID, authorization, rate limiting или
idempotency contract. `restore` и `save` доступны через Server Actions, но
также не имеют authentication/authorization boundary.

`app/page.tsx` корректно использует server-rendered entry point и не обращается
к собственному HTTP API для чтения страницы. Однако бизнес-правила и
инфраструктурные операции пока не вынесены в shared application use cases.

### 7.4 Безопасность и tenancy

Текущее состояние не соответствует обязательным security и multi-tenancy
ограничениям:

- любой доступ к текущей странице и действиям не отделён от authenticated user;
- service-role key применяется для всех REST/Storage операций;
- нет Workspace, membership, RLS, Storage policy, tenant-scoped query или
  negative isolation test;
- restore принимает загруженный JSON и делает `JSON.parse` с type assertion
  без runtime schema validation;
- ошибки Supabase преобразуются в текстовые `Error`, а не в безопасные
  стабильные machine-readable codes;
- нет CSRF/CORS/auth policy для mutation paths.

README корректно предупреждает, что это не production auth layer. Это снижает
риск неверной интерпретации POC, но не устраняет расхождение с целевой
архитектурой.

### 7.5 UI, i18n и дизайн-система

Tailwind CSS 4 подключён, но UI использует ручные CSS-классы и обычные HTML
элементы. shadcn/ui, Base UI и Storybook отсутствуют. Пользовательские строки
в `app/page.tsx` на английском, при этом корневой `<html lang="ru">`; next-intl
и словари отсутствуют. Это допустимо как текущий POC UI, но не соответствует
согласованной design-system/i18n baseline для дальнейшего MVP.

### 7.6 Backup/Restore и инфраструктурные адаптеры

Есть минимальный Storage adapter и CLI adapter через `rclone`. Это можно
переиспользовать как доказательство чтения/загрузки/проверки канонических
байтов и как основу для выделения Backup application layer.

Не реализованы или не подтверждены: независимый backup catalog/manifest,
инкрементальные дельты с удалениями, selective backup/restore, job dispatcher,
устойчивые job statuses, background runner, encrypted archives, recovery в
чистый target, проверка tenant boundaries и автоматический schedule.

## 8. Матрица соответствия требованиям

Статусы используются в значении из задания: `Implemented`, `Partially
implemented`, `Not implemented`, `Not verified`, `Non-compliant`,
`Not applicable`.

| Компонент / требование | Статус | Фактическое основание |
| --- | --- | --- |
| Next.js App Router + TypeScript | Implemented | `app/`, strict `tsconfig`, production build проходит |
| Один персонаж с текстом и JSON metadata (POC) | Implemented | форма и `characters.metadata` |
| Полный CRUD персонажей BR-01 | Partially implemented | есть create/read/update через fixed slug; delete и каталог отсутствуют |
| Structured metadata BR-02 | Partially implemented | JSONB есть, явная версионируемая schema metadata отсутствует |
| Image/audio attachment BR-03 | Partially implemented | image/audio upload/read есть; максимум по одному, auth и live verification отсутствуют |
| Замена вложений | Partially implemented | DB row upsert есть; старый Storage object не удаляется явно |
| Catalog/search/filter/sort/pagination BR-04 | Not implemented | нет catalog module или route |
| History/revisions/audit BR-05 | Partially implemented | revision/audit insert есть; delete history и полноценный UI отсутствуют |
| Durable persistence BR-06 | Not verified | Supabase intended, но реальный deploy/redeploy test не выполнен |
| Full backup BR-07 | Partially implemented | full JSON/base64 package есть; independent recovery не проверен |
| Incremental backup BR-07 | Not implemented | нет incremental command или delta model |
| Automated backup without browser BR-08 | Not implemented | schedule/worker/job dispatcher отсутствуют |
| CLI backup/restore BR-08 | Partially implemented | `scripts/backup.ts` есть; live remote и restore не проверены |
| Backup & Restore admin section BR-14 | Not implemented | текущий экран — POC form, нет jobs/progress/history/selection |
| External targets BR-09 | Partially implemented | `rclone` remote abstraction есть; Google Drive/OneDrive/local target не проверены |
| Restore into new/existing infrastructure BR-10 | Partially implemented | текущий target restore code есть; clean isolated target не проверен |
| Independent functional modules BR-11 | Partially implemented | только один смешанный POC module; public module boundaries отсутствуют |
| Status Page BR-12 | Not implemented | health/status endpoint отсутствует |
| Browser microphone recording BR-13 | Not implemented | нет `getUserMedia`/`MediaRecorder` |
| Workspace isolation BR-15 | Not implemented | нет workspace/member tables, tenant context или RLS |
| Controlled registration BR-25 | Non-compliant | auth/registration policy отсутствуют; service-role paths не защищены |
| Interface/content localization BR-16 | Not implemented | нет next-intl, resources, locale preference или localized content tables |
| Badges, abilities, teams, progression, ratings, analytics BR-17…BR-24 | Not applicable | источник относит их к roadmap/open business questions, не к текущему POC |
| Versioned REST API `/api/v1` | Non-compliant | есть только unversioned `/api/backup` и `/api/media/[kind]` |
| OpenAPI 3.1, DTO validation, Problem Details | Not implemented | contracts/tooling отсутствуют |
| Modular monolith / Ports and Adapters | Partially implemented | есть отдельный REST helper, но нет domain/application ports и composition root |
| PostgreSQL schema + Storage | Partially implemented | минимальные tables/Storage calls есть; policies, migrations and transactions отсутствуют |
| Versioned migrations | Not implemented | один `supabase/schema.sql` |
| CacheProvider and invalidation | Not implemented | используется `no-store`; server cache/tag/invalidation не реализованы |
| Design system shadcn/ui + Base UI + Tailwind 4 | Partially implemented | Tailwind 4 есть, shadcn/Base UI/semantic component levels отсутствуют |
| Storybook | Not implemented | package/config/stories отсутствуют |
| Approved test stack | Not implemented | Vitest/RTL/Playwright/pgTAP/dependency-cruiser не подключены |
| CI/CD quality gates | Not implemented | GitHub Actions и deploy gating не найдены |

## 9. Development environment

### 9.1 Environment variables

Значения не выводились и не сохранялись. По коду и README обнаружены имена:

| Имя | Использование |
| --- | --- |
| `SUPABASE_URL` | основной Supabase URL для REST/Storage |
| `NEXT_PUBLIC_SUPABASE_URL` | fallback URL в server helper; публикация URL не нужна текущему UI |
| `SUPABASE_SERVICE_ROLE_KEY` | основной privileged key |
| `SUPABASE_SERVICE_KEY` | fallback privileged key |
| `NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY` | fallback private privileged key |
| `POSTGRES_URL_NON_POOLING` | DB connection для `db:apply-schema`; fallback в REST helper выглядит некорректным, если это обычная PostgreSQL URL |
| `rclone` remote configuration | внешняя конфигурация target для CLI, не env-переменная в репозитории |

В checkout не найдено `.env.local`, `.env`, `.env.production` или другого
env-файла. Секреты в tracked files не обнаружены. `.gitignore` исключает `.env*`.

### 9.2 Команды

| Команда | Наблюдение |
| --- | --- |
| `npm install` | описана в README; lockfile присутствует |
| `npm ci --ignore-scripts` | PASS: установлено 379 packages, audit завершён |
| `npm run dev` | PASS: Next dev поднялся на `127.0.0.1:3000` |
| `npm run build` | PASS |
| `npm run lint` | PASS с одним warning |
| `npm run db:apply-schema` | ожидаемый fail без `POSTGRES_URL_NON_POOLING` |
| `npm run media:seed` | команда есть; не запускалась, поскольку потребовала бы реальные файлы и Supabase |
| `npm run backup` | команда есть; live backup/restore не запускались без изолированного env/remote |
| `npm test` | отсутствует script |
| `npm run format:check` | отсутствует script |
| `npm run storybook` | отсутствует script |

`npm run` содержит только `dev`, `build`, `start`, `lint`, `media:seed`,
`backup`, `db:apply-schema`.

## 10. Quality baseline

Проверки выполнены 2026-12-02 на текущем commit.

| Проверка | Результат | Детали |
| --- | --- | --- |
| Dependency installation | PASS with audit findings | `npm ci --ignore-scripts`; 19 vulnerabilities в полном дереве по итоговому npm audit сообщения |
| TypeScript | PASS | `./node_modules/.bin/tsc --noEmit`, ошибок нет |
| ESLint | PASS with warning | 0 errors; `app/page.tsx:212` — `@next/next/no-img-element` |
| Formatting check | NOT AVAILABLE | `format:check` script и Prettier отсутствуют |
| Tests | NOT AVAILABLE | `test` script, test files и approved test runners отсутствуют |
| Production build | PASS | `npm run build`, Next.js 16.2.4; routes `/`, `/api/backup`, `/api/media/[kind]` собраны |
| Local dev start | PASS | `npm run dev -- --hostname 127.0.0.1`, readiness успешна |
| `GET /` without Supabase env | PASS for shell | HTTP 200; UI показывает `Supabase is not ready` |
| `GET /api/backup` without Supabase env | EXPECTED FAIL | HTTP 500; missing `SUPABASE_URL` |
| Schema apply | NOT VERIFIED | команда остановилась до подключения: `POSTGRES_URL_NON_POOLING` отсутствует |
| Supabase integration | NOT VERIFIED | isolated dev/test credentials отсутствуют |
| rclone remote | NOT VERIFIED | бинарник есть, configured remote не проверялся |
| Architecture checks | NOT AVAILABLE | dependency-cruiser/config отсутствуют |
| Security audit | FINDINGS | `npm audit --omit=dev`: 6 production-path findings — 1 moderate, 4 high, 1 critical; audit names Next.js, postcss, sharp, nanoid и другие зависимости |

Ни один результат `NOT VERIFIED`, `NOT AVAILABLE` или `EXPECTED FAIL` не
объявляется успешным прохождением соответствующей проверки.

## 11. Gap analysis и риски

| ID | Приоритет | Область | Evidence | Влияние |
| --- | --- | --- | --- | --- |
| R-01 | Critical | Auth / privileged access | `app/actions.ts`, `/api/backup`, `/api/media/[kind]` не проверяют identity; `lib/supabase-rest.ts` использует service role | Любой доступный клиентский путь может читать/изменять POC-данные и инициировать restore; production deployment небезопасен |
| R-02 | Critical | Tenant isolation | Нет Workspace/member/RLS/Storage policy и tenant context | Невозможно доказать изоляцию пользователей и выполнить BR-15/Constitution multi-tenancy gate |
| R-03 | High | Restore integrity | `lib/backup.ts:321-377` выполняет независимые DB/Storage операции без transaction/reconciliation | Частичный restore может оставить несогласованные строки, файлы, ревизии или audit |
| R-04 | High | Schema evolution | Единственный `supabase/schema.sql`, нет versioned migrations и recovery path | Изменение схемы и повторяемое развёртывание не управляются как миграции |
| R-05 | High | Backup semantics | Нет incremental/selective chain, independent catalog, job state и isolated recovery drill | BR-07/08/10/14 и требования Recovery остаются только частично покрытыми |
| R-06 | High | Concurrency | Revision number вычисляется read-then-insert, optimistic locking отсутствует | Конкурентные сохранения могут конфликтовать или нарушить историю |
| R-07 | High | API contract | Endpoints не `/api/v1`, нет DTO validation/OpenAPI/Problem Details | Реализованный transport не соответствует согласованному REST baseline |
| R-08 | High | Quality gates | Нет tests, CI, architecture checks, Storybook build, pgTAP/RLS и Playwright | Нельзя подтвердить инварианты, security и recovery перед merge/deploy |
| R-09 | Medium | Attachment lifecycle | При замене path меняется, старый object явно не удаляется | Риск orphaned objects и расхождения Storage/DB; возрастает стоимость хранения |
| R-10 | Medium | Input/error handling | `JSON.parse(... ) as BackupPackage`, raw upstream text в Error | Непроверенный backup может вызвать частично начатую операцию; ошибки не имеют стабильного безопасного контракта |
| R-11 | Medium | Dependency security | npm audit на 2026-12-02 выявляет critical/high advisories, включая текущий Next.js range | До публичного доступа требуется отдельная dependency/security triage; в WP-001 зависимости не обновлялись |
| R-12 | Medium | Environment safety | Нет fail-closed target validation для schema/restore кроме отсутствия env; нет отдельных namespaces | Есть риск ошибочно направить destructive restore/reset на неподходящий target |
| R-13 | Medium | i18n/design system | English UI strings при `lang="ru"`, нет next-intl/shadcn/Base UI/Storybook | Расхождение с UI/i18n baseline и будущая стоимость миграции |
| R-14 | Low | Lint warning | `app/page.tsx:212` использует `<img>` | Не блокирует текущий build, но требует решения для image delivery/optimization |
| R-15 | Medium | Source governance | Notion Constitution pending adoption vs repository ratified | Нельзя автоматически считать две копии одного governance source синхронизированными |

## 12. Переиспользуемые части и части для доработки

### Можно переиспользовать

- `lib/types.ts` как временный POC contract, после выделения доменных моделей и
  DTO.
- `sha256` и локальные checksum-проверки как часть будущего IntegrityValidator.
- `lib/supabase-rest.ts` как начальный инфраструктурный эксперимент, но не как
  application/domain dependency и не как готовый multi-tenant adapter.
- Storage path/metadata и private proxy как доказательство базового media flow.
- `verifyBackupPackage` как начальный набор инвариантов формата, после
  перехода к версионируемому manifest и runtime schema validation.
- `scripts/backup.ts` и `rclone` integration как прототип BackupTarget adapter.
- `supabase/schema.sql` как исходный POC schema snapshot, не как миграционный
  журнал.
- `README.md` как описание текущего POC flow; его следует сохранить как
  evidence и отделить от production runbook.
- Lockfile, strict TypeScript, Next.js App Router и Tailwind CSS 4.

### Требуют доработки

- Auth/Access и Workspace ownership перед любым внешним доступом.
- Domain/Application/Infrastructure boundaries, ports и explicit composition root.
- Versioned migrations, RLS, Storage policies, tenant-scoped indexes и
  transaction/concurrency contracts.
- Backup engine: full/incremental/selective semantics, manifest/catalog, job
  dispatcher, independent target, dry-run, safe restore и recovery tests.
- `/api/v1` DTO/contracts/OpenAPI/error model и общие application use cases для
  Server Components, Actions, Route Handlers и CLI.
- Тестовый и CI baseline из approved stack.
- i18n, component system, accessibility and Storybook states.

## 13. Открытые вопросы

Эти пункты не решались предположением и требуют отдельного owner/architecture
решения:

1. Auth provider, роли и точная Registration Policy implementation.
2. Детальная Workspace/member/collection модель и границы системных операций.
3. Выбор прямого Supabase access/SDK/ORM для repository adapters и точная
   migration strategy.
4. API DTO contract, OpenAPI generation, auth method for external clients,
   pagination and error code catalog.
5. Incremental backup cursor/delta format, selective scope, independent
   catalog, encryption, retention, runner and job status store.
6. Canonical media lifecycle on replacement, old-file retention and restore
   conflict policy.
7. Target RPO/RTO, isolation strategy for recovery drills and independent
   restore destination.
8. Supported locales, URL strategy, fallback rules and content translation
   scope.
9. Exact attributes/metadata schema for Character.
10. Current status of Notion Constitution ratification and synchronization with
    repository v1.0.0.

## 14. Рекомендации для следующих итераций

Порядок ниже не является новой функциональной спецификацией; это техническая
очередность устранения обнаруженных gaps.

1. Зафиксировать governance source of truth: синхронизировать статус
   Constitution и уточнить owner-approved scope текущего MVP/POC.
2. До расширения функциональности определить серверную аутентификацию,
   Registration Policy, Workspace context, RLS и private Storage policies.
3. Ввести versioned migrations и минимальную tenant-aware схему; добавить
   проверки target environment и безопасные test fixtures.
4. Разделить application use cases, domain contracts и infrastructure
   adapters; добавить server-only boundary и composition root.
5. Согласовать и задокументировать `/api/v1` контракт, DTO validation,
   Problem Details, authorization и optimistic-lock semantics.
6. Отдельно спроектировать Backup/Restore engine и recovery contract, затем
   провести full/incremental/selective tests в чистой изолированной среде.
7. Подключить approved quality baseline: Vitest/RTL, Storybook, Playwright,
   pgTAP, dependency-cruiser и GitHub Actions; не заменять эти проверки
   mock-only тестами.
8. После boundary foundation подключить next-intl и design-system layers,
   сохранив POC как текущий evidence до миграции UI.
9. Провести dependency/security triage, особенно для advisories, выявленных
   `npm audit --omit=dev`; обновления и изменения стека выполнять отдельной
   согласованной задачей.

## 15. Definition of Done WP-001

| Пункт | Результат |
| --- | --- |
| Существующий код изучен | Выполнено |
| Фактическая архитектура документирована | Выполнено в разделах 4–7 |
| Технологический стек инвентаризирован | Выполнено в разделе 5 |
| Доступные проверки выполнены | Выполнено; unavailable/not verified явно отмечены |
| Расхождения выявлены | Выполнено; разделы 8 и 11 |
| Итоговый отчёт подготовлен | Этот файл |
| Открытые вопросы и блокеры зафиксированы | Разделы 10, 11 и 13 |
| Новая функциональность не реализована | Выполнено |
| Схема БД, production data, Jira и Notion не изменены | Выполнено |

После WP-001 работа остановлена. Переход к ZV-17, ZV-26 или другим Work
Packages в рамках этого обследования не выполнялся.
