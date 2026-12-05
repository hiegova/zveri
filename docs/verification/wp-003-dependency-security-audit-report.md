# WP-003 Dependency Security Audit Report

**Дата evidence:** 2026-12-04  
**Scope:** committed `package-lock.json`, production-only applicability, full development-tooling audit, compatibility verification.  
**Policy:** compatible updates within the approved stack are allowed; `npm audit fix --force` запрещён; breaking changes и Governance exceptions требуют owner approval.

## Executive decision

Production release gate: **clear** after compatible remediation. Public deployment remains subject to the repository gate and owner acceptance of this report. Full audit: **review**; remaining findings are development-only and are not silently suppressed.

| Audit scope | Critical | High | Moderate | Low | Decision |
|---|---:|---:|---:|---:|---|
| Production-only before remediation | 1 | 4 | 1 | 0 | blocked |
| Production-only after remediation | 0 | 0 | 0 | 0 | clear |
| Full before remediation | 2 | 8 | 8 | 1 | blocked |
| Full after remediation | 1 | 4 | 7 | 1 | review; development-only |

Commands run:

```text
npm audit --omit=dev
npm audit
npm ci --ignore-scripts
npm run audit:dependency-gate
npm run typecheck
npm run lint
npm test
npm run check:architecture
npm run build
```

## Remediation and versions

| Dependency | Before | After | Scope | Compatibility result |
|---|---:|---:|---|---|
| `next` | `16.2.4` | `16.5.0` | production | same major; build/typecheck passed |
| `eslint-config-next` | `16.2.4` | `16.5.0` | development | matching peer/tooling update; lint passed |
| `postcss` | `8.4.31` | `8.5.23` | production/transitive | Next-compatible; build passed |
| `sharp` | `0.34.5` | `0.35.6` | production/optional | Next-compatible; build passed |
| `baseline-browser-mapping` | `2.10.20` | `2.11.42` | development/transitive | tests passed |
| `nanoid` | `3.3.11` | `3.3.20` | transitive | tests passed |
| `source-map-js` | `1.2.1` | `1.3.0` | development/transitive | lint/architecture passed |

No force upgrade was used. No Governance exception was created.

## Production advisory IDs remediated

The pre-remediation production inventory included these advisory IDs:

- `next`: high — `GHSA-8h8q-6873-q5fj`, `GHSA-mg66-mrh9-m8jx`, `GHSA-c4j6-fc7j-m34r`, `GHSA-492v-c6pp-mqqv`, `GHSA-267c-6grr-h53f`, `GHSA-36qx-fr4f-26g5`, `GHSA-6gpp-xcg3-4w24`, `GHSA-m99w-x7hq-7vfj`, `GHSA-89xv-2m56-2m9x`, `GHSA-p9j2-gv94-2wf4`, `GHSA-cjq9-62q9-8jv4`; critical — `GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4`, `GHSA-vcvr-r3jv-pc5j`, `GHSA-2464-fhr4-w9xw`, `GHSA-673q-mjm6-r5xr`, `GHSA-p3m5-59mp-jv5r`, `GHSA-26hh-7cqf-hhc6`.
- `postcss`: `GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849`.
- `sharp`: `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w`.

After the update, `npm audit --omit=dev` returned `0 vulnerabilities` and the dependency gate reported `productionExitCode: 0` and `blockingFindings: 0`.

## Remaining full-audit development findings

All rows below are classified `development-only` by `scripts/verify-dependency-gate.ts`; they are not production runtime dependencies.

| Package | Installed | Severity | Affected range | Advisory IDs / gate identifiers |
|---|---:|---:|---|---|
| `@babel/core` | `7.29.0` | low | `<=7.29.0` | `GHSA-4x5r-pxfx-6jf8` |
| `@typescript-eslint/eslint-plugin` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | `npm:@typescript-eslint/eslint-plugin` |
| `@typescript-eslint/parser` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | `npm:@typescript-eslint/parser` |
| `@typescript-eslint/type-utils` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | `npm:@typescript-eslint/type-utils` |
| `@typescript-eslint/typescript-estree` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | `npm:@typescript-eslint/typescript-estree` |
| `@typescript-eslint/utils` | `8.58.2` | moderate | `6.16.0 - 8.72.2` | `npm:@typescript-eslint/utils` |
| `brace-expansion` | `5.0.5` | high/moderate | `<=1.1.20 || 3.0.0 - 5.0.11` | `GHSA-jxxr-4gwj-5jf2`, `GHSA-3jxr-9vmj-r5cp`, `GHSA-mh99-v99m-4gvg`, `GHSA-rgw5-rvv9-x895`, `GHSA-q2hr-2g5m-vwhr`, `GHSA-qhr7-859c-m2p7`, `GHSA-6j4f-fj2g-mc7p` |
| `browserslist` | `4.28.2` | high | `<=4.28.6` | `GHSA-c83g-rgw3-j3cx`, `GHSA-73wf-gq98-2v4g` |
| `cross-spawn` | `7.0.6` | critical/high | `7.0.0 - 7.0.6` | `GHSA-ghv9-86vm-4v8m`, `GHSA-m6qr-m48x-3xhh` |
| `js-yaml` | `4.1.1` | high/moderate | `4.0.0 - 4.3.1` | `GHSA-h67p-54hq-rp68`, `GHSA-52cp-r559-cp3m`, `GHSA-5p4m-2wfm-xmqj`, `GHSA-2883-xcg3-v3hh` |
| `minimatch` | `10.2.5` | moderate | `7.0.0 - 11.0.7` | `GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4` |
| `typescript-eslint` | `8.58.2` | moderate | `<=8.72.2` | `npm:typescript-eslint` |
| `zod` | `4.3.6` | high | `<4.6.6` | `GHSA-mrhx-c7xc-m3w5` |

Some npm audit rows expose package-level advisory identifiers rather than GHSA URLs; those identifiers are retained exactly as emitted by the repository gate.

## Per-finding applicability and remediation assessment

The following are the 13 package-level development-only findings remaining after production remediation. “Safe update” means a compatible toolchain update is technically available in principle; it is not an authorization to change the approved stack without lockfile review and the listed validation. No row was hidden and no force upgrade was used.

| Dependency | Advisory ID(s) | Applicability | Safe remediation assessment | Residual risk |
|---|---|---|---|---|
| `@babel/core@7.29.0` | `GHSA-4x5r-pxfx-6jf8` | Development-only Babel/ESLint tooling; not a production dependency | Update Babel/tooling to a release outside `<=7.29.0`; compatible in principle, then run `npm ci`, lint, tests and build. Deferred because it is isolated to development tooling. | Low risk to CI/developer tooling; no production runtime reachability evidenced. |
| `@typescript-eslint/eslint-plugin@8.58.2` | `npm:@typescript-eslint/eslint-plugin` | Development-only lint plugin | Coordinate the complete `typescript-eslint` family to a version outside `6.16.0–8.72.2`; do not update one package alone. Verify peer compatibility and lint/test results. | Moderate risk to lint/CI processing of source code; no production bundle reachability. |
| `@typescript-eslint/parser@8.58.2` | `npm:@typescript-eslint/parser` | Development-only parser | Same coordinated `typescript-eslint` family update as above; safe in principle, not applied. | Moderate CI/developer tooling risk only. |
| `@typescript-eslint/type-utils@8.58.2` | `npm:@typescript-eslint/type-utils` | Transitive development-only lint utility | Remediate through the coordinated `typescript-eslint` family update; direct override is not preferred. | Moderate CI/developer tooling risk only. |
| `@typescript-eslint/typescript-estree@8.58.2` | `npm:@typescript-eslint/typescript-estree` | Transitive development-only TypeScript AST tooling | Remediate through the coordinated family update outside the affected range; run typecheck and lint. | Moderate CI/developer tooling risk only. |
| `@typescript-eslint/utils@8.58.2` | `npm:@typescript-eslint/utils` | Transitive development-only lint utility | Remediate through the coordinated family update; avoid an untested override. | Moderate CI/developer tooling risk only. |
| `brace-expansion@1.1.14, 5.0.5` | `GHSA-jxxr-4gwj-5jf2`, `GHSA-3jxr-9vmj-r5cp`, `GHSA-mh99-v99m-4gvg`, `GHSA-rgw5-rvv9-x895`, `GHSA-q2hr-2g5m-vwhr`, `GHSA-qhr7-859c-m2p7`, `GHSA-6j4f-fj2g-mc7p` | Transitive development-only glob/parser tooling | Upgrade the parent lint/TypeScript tooling so affected `brace-expansion` paths resolve outside the vulnerable ranges; verify lockfile and full checks. | High/moderate risk is confined to developer/CI tooling input expansion; not production runtime. |
| `browserslist@4.28.2` | `GHSA-c83g-rgw3-j3cx`, `GHSA-73wf-gq98-2v4g` | Development-only browser-target tooling | Update to `>4.28.6` through a compatible parent/tooling update; rerun lint, build and tests. | High development build/configuration risk; no production server reachability. |
| `cross-spawn@7.0.6` | `GHSA-ghv9-86vm-4v8m`, `GHSA-m6qr-m48x-3xhh` | Transitive development-only process-spawn tooling | Update the ESLint/toolchain path to a patched `cross-spawn` release outside `7.0.0–7.0.6`; validate CI commands and lint. | Critical/high risk if untrusted input reaches CI tooling; residual exposure is limited to developer/CI execution, not deployed app runtime. |
| `js-yaml@4.1.1` | `GHSA-h67p-54hq-rp68`, `GHSA-52cp-r559-cp3m`, `GHSA-5p4m-2wfm-xmqj`, `GHSA-2883-xcg3-v3hh` | Transitive development-only ESLint/config parsing | Update the parent toolchain to a release outside `4.0.0–4.3.1`; verify lint and config parsing. | High/moderate development tooling risk; no production dependency path. |
| `minimatch@10.2.5` (the `3.1.5` path is also present) | `GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4` | Affected path is development-only; current `3.1.5` path is outside the reported affected range | Upgrade the parent tooling so the `10.2.5` path resolves outside `7.0.0–11.0.7`; do not force a global override. | Moderate glob-matching risk in CI/lint tooling; no production reachability. |
| `typescript-eslint@8.58.2` | `npm:typescript-eslint` | Development-only aggregate lint toolchain | Coordinate the complete family update outside `<=8.72.2`; run typecheck, lint, tests and build. | Moderate CI/developer tooling risk only. |
| `zod@4.3.6` | `GHSA-mrhx-c7xc-m3w5` | Transitive development-only `eslint-config-next` tooling path | Update the compatible parent (`eslint-config-next`/toolchain) to resolve `zod` outside `<4.6.6`; use an override only after peer and lockfile validation. | High risk in development config parsing only; no production runtime path evidenced. |

All 13 rows are therefore applicable to developer workstations or CI supply-chain execution, but not to the production runtime dependency graph reported by `npm audit --omit=dev`. The recommended disposition is a scheduled coordinated tooling update, with the release gate continuing to block any newly reachable production critical/high finding.

## Compatibility verification

- Node `22.22.0`; Next `16.5.0` requires Node `>=20.9.0`.
- `npm ci --ignore-scripts`: pass.
- Typecheck: pass.
- Lint: pass with one existing `@next/next/no-img-element` warning.
- Tests: 48 total, 48 pass, 0 skipped after enabling the isolated local Supabase target.
- Architecture check: pass.
- Production build: pass.
- Dependency gate: `decision=review`, `blockingFindings=0`, `productionExitCode=0`.

The two previously skipped tests require an explicitly enabled healthy isolated Supabase target; they passed after Docker capacity was applied. The reusable lifecycle harness still needs an explicit local bucket preflight before it can self-bootstrap from a fresh target.

## Residual risks and owner decision

1. Development tooling retains the full-audit findings listed above; they do not block production under the current applicability gate, but should be maintained in a later compatible tooling update.
2. The local migration, smoke, cleanup and private-bucket checks are now green; parallel fixed-port target isolation and cloud/provider inventory remain unrun.
3. Vercel/Supabase account plan, usage, project configuration and bucket state remain unverified because no authorized provider session/token is available.
4. No production infrastructure, credentials, billing, volumes, images, containers or data were modified.

Owner acceptance is required before transitioning ZV-120 to `Done`.
