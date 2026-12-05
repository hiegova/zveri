# WP-003 Dependency verification

Полный отчёт для owner acceptance: [wp-003-dependency-security-audit-report.md](wp-003-dependency-security-audit-report.md).

## Текущее состояние

Проверены production-only и full audits текущего `package-lock.json`; применена только безопасная non-force remediation, `npm audit fix --force` не запускался.

| Scope | Critical | High | Moderate | Low | Decision |
|---|---:|---:|---:|---:|---|
| production-only, before non-force remediation | 1 | 4 | 1 | 0 | `blocked` |
| production-only, after compatible update | 0 | 0 | 0 | 0 | `clear` |
| full, before non-force remediation | 2 | 8 | 8 | 1 | `blocked` |
| full, after compatible update | 1 | 4 | 7 | 1 | `review` — all findings are development-only |

Текущая gate блокирует public deployment при applicable `critical`/`high` или `reachable-unknown`. Dev-only findings остаются в inventory и не подавляются молча. Safe updates выполняются только после advisory/path/applicability triage и с повторным typecheck, lint, test, architecture check и build.

После запуска изолированного local Supabase target повторная проверка `SUPABASE_E2E_ENABLED=true ... npm test` дала `48/48` passed, `0` skipped. Полный per-finding applicability/remediation analysis для оставшихся 13 development-only findings находится в [полном отчёте](wp-003-dependency-security-audit-report.md).

Применены только non-force updates: `next 16.2.4 → 16.5.0`, matching `eslint-config-next 16.2.4 → 16.5.0`, `postcss 8.4.31 → 8.5.23`, `sharp 0.34.5 → 0.35.6`, а также ранее безопасные `baseline-browser-mapping 2.10.20 → 2.11.42`, `nanoid 3.3.11 → 3.3.20`, `source-map-js 1.2.1 → 1.3.0`. `npm audit --omit=dev` теперь возвращает `0 vulnerabilities`; полный audit оставляет только development-only findings. `npm audit fix --force` не запускался.

Representative current lockfile paths:

| Package | Installed | Path | Applicability | Advisory examples |
|---|---:|---|---|---|
| `next` | `16.5.0` | `node_modules/next` | production | previous `GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4` remediated |
| `postcss` | `8.5.23` | `node_modules/postcss` | production | previous `GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849` remediated |
| `sharp` | `0.35.6` | `node_modules/sharp` | production | previous `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w` remediated |
| `cross-spawn` | `7.0.6` | `node_modules/cross-spawn` | development-only | `GHSA-ghv9-86vm-4v8m`, `GHSA-m6qr-m48x-3xhh` remain in full audit |

### Current full-audit advisory inventory (development-only)

The post-update `npm audit --json` inventory reports the following package/range/advisory combinations. The `@typescript-eslint/*` and `typescript-eslint` rows are transitive tooling findings whose audit records did not expose a GHSA URL in the JSON payload; they remain listed by package and affected range rather than being silently discarded.

| Package | Installed path/version | Severity | Affected range | Advisory IDs |
|---|---|---|---|---|
| `@babel/core` | `7.29.0` | low | `<=7.29.0` | `GHSA-4x5r-pxfx-6jf8` |
| `@typescript-eslint/eslint-plugin` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | audit payload has no GHSA URL |
| `@typescript-eslint/parser` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | audit payload has no GHSA URL |
| `@typescript-eslint/type-utils` | transitive | moderate | `6.16.0 - 8.72.2` | audit payload has no GHSA URL |
| `@typescript-eslint/typescript-estree` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | audit payload has no GHSA URL |
| `@typescript-eslint/utils` | transitive | moderate | `6.16.0 - 8.72.2` | audit payload has no GHSA URL |
| `brace-expansion` | `1.1.14`, `5.0.5` | high + moderate | `<=1.1.20 || 3.0.0 - 5.0.11` | `GHSA-jxxr-4gwj-5jf2`, `GHSA-3jxr-9vmj-r5cp`, `GHSA-mh99-v99m-4gvg`, `GHSA-rgw5-rvv9-x895`, `GHSA-q2hr-2g5m-vwhr`, `GHSA-qhr7-859c-m2p7`, `GHSA-6j4f-fj2g-mc7p` |
| `browserslist` | `4.28.2` | high | `<=4.28.6` | `GHSA-c83g-rgw3-j3cx`, `GHSA-73wf-gq98-2v4g` |
| `cross-spawn` | `7.0.6` | critical + high | `7.0.0 - 7.0.6` | `GHSA-ghv9-86vm-4v8m`, `GHSA-m6qr-m48x-3xhh` |
| `js-yaml` | `4.1.1` | high + moderate | `4.0.0 - 4.3.1` | `GHSA-h67p-54hq-rp68`, `GHSA-52cp-r559-cp3m`, `GHSA-5p4m-2wfm-xmqj`, `GHSA-2883-xcg3-v3hh` |
| `minimatch` | `3.1.5`, `10.2.5` | moderate | `7.0.0 - 11.0.7` | `GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4` |
| `typescript-eslint` | `8.58.2` | moderate | `<=8.72.2` | audit payload has no GHSA URL |
| `zod` | `4.3.6` | high | `<4.6.6` | `GHSA-mrhx-c7xc-m3w5` |

This inventory is development-only because every path is under `eslint`, `eslint-config-next` or their transitive tooling. It does not override the production-only zero-vulnerability result; it remains a maintenance item for the development toolchain.

### Compatibility assessment

The selected target is a same-major Next update. NPM metadata reports Node `>=20.9.0`; repository verification used Node `22.22.0`. `next@16.5.0` declares `postcss@8.5.23` and optional `sharp@^0.35.6`, which removes the production findings without a force upgrade. The repository's App Router build, TypeScript, lint, architecture checks and tests all passed after the update. Remaining full-audit findings are confined to development tooling and do not block public deployment under the repository gate.

Каждый finding из `scripts/verify-dependency-gate.ts` содержит advisory ID, package/version, severity, affected range, dependency path, source URL при наличии и classification applicability. Governance exception допустим только с `approver`, `rationale`, non-empty `compensatingControls` и будущим `expiresAt`; workflow не принимает exception автоматически из environment secrets.
