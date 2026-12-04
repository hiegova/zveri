# WP-002 / ZV-22 — Typed runtime configuration contract

**Статус:** контракт подготовлен для implementation review; Jira `ZV-22` проверена через Atlassian MCP 2026-12-04 и остаётся `To Do`. Этот документ не утверждает Jira acceptance и не переводит задачу в `Done`.

## Границы и источники

Контракт продолжает `specs/001-application-foundation/contracts/configuration.md`, текущие `src/shared/config/*`, `.env.example`, `README.md` и требования ZV-22. WP-003 добавляет только environment/provider identity, target safety и infrastructure integration points. Auth Provider, Identity/Access, tenant membership, roles и RLS не определяются этим контрактом.

## Канонические переменные

| Переменная | Scope | Обязательность | Семантика |
|---|---|---:|---|
| `ZVERI_ENV` | server + CLI | every entry point | `development`, `test`, `testing`, `production`; `preview` зарезервирован и fail-closed disabled |
| `ZVERI_TARGET` | CLI/destructive operations | reset/seed/restore/migration | непрозрачный target identity, не URL и не secret |
| `ZVERI_EXPECTED_TARGET` | CLI/destructive operations | optional but recommended | ожидаемый target fingerprint для mismatch protection |
| `SUPABASE_URL` | server/infrastructure | server adapter | canonical REST/Storage HTTP URL; PostgreSQL URL не является fallback |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only | privileged adapter | secret; не экспортируется в client/public config |
| `POSTGRES_URL_NON_POOLING` | CLI/migrations | direct PostgreSQL operations | отдельный secret connection URL |
| `SUPABASE_STORAGE_BUCKET` | server/infrastructure | server adapter | safe identifier; текущий canonical value `character-poc`; bucket должен быть private и заранее provisioned |
| `SUPABASE_PROJECT_REF` | inventory/diagnostics | recommended | non-secret provider project identity |
| `SUPABASE_REGION` | inventory/diagnostics | recommended | non-secret provider region |
| `SUPABASE_AUTH_REF` | inventory/diagnostics | optional | non-secret linkage label; не является Auth contract |
| `REGISTRATION_POLICY` | domain integration point | optional | default `closed`; provider/auth enforcement принадлежит профильным пакетам |
| `ZVERI_MAX_UPLOAD_BYTES` | domain integration point | optional | positive integer; бизнес-значение и enforcement принадлежат профильному пакету |
| `ZVERI_MAX_PAGE_SIZE` | domain integration point | optional | positive integer; бизнес-значение и enforcement принадлежат профильному пакету |
| `NEXT_PUBLIC_APP_URL` | explicitly allowlisted public | optional | единственное текущее public значение |

Missing/invalid values produce a typed configuration error. No value is inferred from another environment, and no PostgreSQL URL is accepted as a Supabase REST URL.

## Target identity and namespaces

Target identity не содержит secret, access token, полный URL или credential. Рекомендуемый формат значения:

```text
supabase:<environment>:<opaque-target-ref>
```

Examples:

- local development: `supabase:development:local`;
- disposable testing: `supabase:testing:<run-id>`;
- production: `supabase:production:<project-ref>`.

Production остаётся недоступным для destructive reset/seed/restore. `testing` не использует development или production target. `preview` не активируется до отдельного approved non-production target.

Namespaces разделены по владельцу:

- `ZVERI_*` — application safety, target и domain integration points;
- `SUPABASE_*` — non-secret provider identity и server connection settings;
- `POSTGRES_*` — direct database operations only;
- `NEXT_PUBLIC_*` — explicit public allowlist only.

Для ephemeral fixture harness используется bounded namespace `wp003/<fixture-version>/<run-id>/...`. Durable workspace/object naming remains a media/domain responsibility of WP-005; текущий legacy PoC path не объявляется окончательным tenant contract.

## Реализация и остаточные gates

- `src/shared/config/schema.ts` валидирует bucket/provider identifiers и positive integer integration points.
- `ServerConfig`/`CliConfig` разделяют server secret, direct PostgreSQL secret, provider metadata, registration policy и domain limits.
- `lib/supabase-rest.ts` проверяет configured private bucket read-only и не provision-ит его автоматически.
- `.env.example` содержит только local placeholders и canonical `character-poc` bucket name.
- Тесты подтверждают fail-closed parsing и отсутствие secret values в public/config evidence.

Открытыми остаются Jira acceptance и внешние provider checks: ZV-22, live target inventory, Auth/tenant/RLS decisions из WP-004 и media authorization/storage lifecycle из WP-005. До их закрытия WP-003 public deployment gate остаётся закрытым.
