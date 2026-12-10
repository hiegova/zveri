# WP-003 Verification Summary

**Evidence date:** 2026-12-10. Jira was re-read through Atlassian MCP for this reconciliation; Notion was not changed.

## Repository checks

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| Historical `npm test` baseline | pass, 48 total: 48 passed, 0 failed, 0 skipped with `SUPABASE_E2E_ENABLED=true` against the isolated local target |
| Target lifecycle tests | pass, 18 total: 17 passed, 0 failed, 1 explicitly skipped (`SUPABASE_E2E_ENABLED` false); direct unit/integration command is recorded in `wp-003-ephemeral.md` |
| Current `npm test` | pass, 86 total: 84 passed, 0 failed, 2 explicitly skipped gated integration tests (`SUPABASE_E2E_ENABLED` false) |
| `npm run lint` | pass with one existing `@next/next/no-img-element` warning |
| `npm run check:architecture` | pass |
| `npm run build` | pass on Next `16.5.0` |
| `npm run audit:dependency-gate` | pass; `blockingFindings=0`, production-only audit clear, full-audit findings development-only |
| `npm run verify:environment -- --environment development --operation migration --target quota-policy --usage-percent 0` | pass; target guard allowed the synthetic non-destructive check and quota action was `none`; provider inventory explicitly remained `not-run` |
| `supabase migration list`, `supabase db lint --fail-on error` | pass; four local migrations aligned and lint returned `No schema errors found` |
| Local Supabase lifecycle | pass with explicit local bucket preflight; target guard, start, migrations, seed, Storage SQL checks, smoke, dynamic-port parallel runs, bounded collision-retry regression and project-scoped cleanup completed |

## Current Jira / Notion synchronization

JQL `labels = "wp-003" ORDER BY Rank ASC` returns exactly `ZV-26`, `ZV-27`, `ZV-28`, `ZV-33`, `ZV-120`; all five remain `To Do`. ZV-22 is currently `Done` and supplies the typed runtime configuration contract used here. The corresponding Notion page [WP-003 — Infrastructure & Environments](https://app.notion.com/p/42a8dfb7ff5a810f861ad41e45d16113) remains `In Progress` and was not edited. Related boundary pages are [WP-004 — Identity & Data Access Foundation](https://app.notion.com/p/42a8dfb7ff5a814ba8c7c58d559fe0e5) and [WP-005 — Storage & Cache Foundation](https://app.notion.com/p/42a8dfb7ff5a81c39076c6c50e4e4fd2).

Read-only provider inventory is recorded in [wp-003-provider-inventory.md](wp-003-provider-inventory.md). Supabase account access is blocked by missing CLI token; Vercel CLI/session and GitHub billing access are unavailable. Repository-side configuration was inspected without reading secret values.

## WP-003 Jira acceptance assessment

| Jira task | Implementation status | Acceptance/evidence | Remaining blockers | Done recommendation |
|---|---|---|---|---|
| ZV-26 | partial | Typed provider boundary, configured private-bucket verification, no auto-provisioning and server-only key boundary are in code/docs. | Live Marketplace/Supabase inventory and provider privacy/type/size evidence are not-run or blocked. Redeploy persistence is ZV-25/ZV-31; user Storage policies/FileStorage/access are ZV-70. | Do not move to Done yet. Owner must accept inventory/provider evidence path and downstream traceability. |
| ZV-27 | partial | CLI `3.5.0`, Docker `29.4.1`, effective runtime limit `102.1G`, executor admission re-check, explicit testing target guard, optional expected fingerprint, protected-migration preflight, four migrations, seed, lint, owned-address/port smoke, abort/timeout cancellation, bounded collision retry, SIGINT/SIGTERM process-tree handling, dynamic-port parallel runs and project-scoped cleanup are evidenced. | GitHub manual workflow and live provider inventory remain gated/not-run; only local synthetic data was used. | Do not move to Done until owner reviews the local evidence and accepts the remaining gated provider checks. |
| ZV-28 | partial | Environment matrix, server/client config boundary, redaction, Preview-disabled policy, rotation metadata and fail-closed target guard are implemented/documented. | Actual Vercel/GitHub Actions/Supabase provider wiring, credential rotation and live secret inventory were not-run. | Do not move to Done until owner approves the typed contract and provider wiring evidence. |
| ZV-33 | partial | 70/85/95 quota policy, dated ledger, no-paid-overage rule and mandatory-security continuation are implemented/documented. | Current provider account usage/plan observations are not-run; no billing or paid-resource mutation was performed. | Do not move to Done until owner accepts dated provider-plan/usage evidence and residual risks. |
| ZV-120 | implementation complete for current scope | Production audit after compatible update: `0/0/0/0`; dependency gate `blockingFindings=0`. Full audit: `1 critical / 4 high / 7 moderate / 1 low`, all development-only. Typecheck, lint, test (86 total: 84 passed, 2 skipped), architecture and build passed; `npm audit fix --force` was not used. | Thirteen package-level development-only findings remain as maintenance risk; no production findings remain. Jira task remains To Do pending owner acceptance of the full report. | Candidate for Done after owner reviews the report and accepts the residual development-only risks. Do not transition automatically. |

Auth Provider/Identity, membership, tenant context and PostgreSQL RLS remain ZV-46/ZV-19; authorization-aware media access and user Storage policies remain ZV-70. Their absence is not a WP-003 implementation blocker under the current Jira criteria, but the security requirements remain traceable in `spec.md`, `plan.md` and `tasks.md`.

## ZV-22 runtime configuration

`docs/verification/wp-002-runtime-config.md` records the accepted ZV-22 contract. It defines `ZVERI_ENV`, `ZVERI_TARGET`, optional expected target fingerprint, `SUPABASE_URL`, server-only `SUPABASE_SERVICE_ROLE_KEY`, `POSTGRES_URL_NON_POOLING`, `SUPABASE_STORAGE_BUCKET`, provider identifiers, registration policy, positive upload/page limits and public `NEXT_PUBLIC_APP_URL`. It also defines target format `supabase:<environment>:<opaque-target-ref>`, namespaces and an ephemeral `wp003/<fixture-version>/<run-id>/...` namespace.

Code status: schema validation, server/client split, fail-closed Preview/target guard, read-only private-bucket verification, redaction, env template and unit tests exist. Contract-only: provider inventory values, actual Vercel/GitHub Actions secret wiring and rotation execution. Checks: typecheck, lint, tests, architecture, build and dependency gate passed; live provider checks were not-run or blocked. ZV-22 is `Done`; no Jira transition was made by this work.

## Docker capacity diagnosis

The applied runtime limit was checked read-only from inside Docker: `102.1G` total, `56.8G` used, `40.0G` available, `59%` used. This confirms the owner-reported 104 GB decimal limit. The local Docker Desktop `settings.json` still says `diskSizeMiB=61035`, so the UI/config file should be reconciled separately; no settings mutation was made.

Post-run inventory: Docker root `/var/lib/docker`; images 40.98 GiB, local volumes 6.677 GiB, build cache 27.68 GiB, 21 stopped containers and no remaining Supabase containers. The cleanup comparison was 12 → 0 project `zveri` containers and 21 → 21 other-project containers. No foreign resources were deleted.

## ZV-120 dependency report

Before → after compatible updates:

- `next` `16.2.4 → 16.5.0`; matching `eslint-config-next` `16.2.4 → 16.5.0`.
- `postcss` `8.4.31 → 8.5.23`; `sharp` `0.34.5 → 0.35.6`.
- Previously safe transitive updates: `baseline-browser-mapping` `2.10.20 → 2.11.42`, `nanoid` `3.3.11 → 3.3.20`, `source-map-js` `1.2.1 → 1.3.0`.

Remediated production advisory examples: Next `GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4`; PostCSS `GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849`; Sharp `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w`. Full report: [wp-003-dependency-security-audit-report.md](wp-003-dependency-security-audit-report.md); detailed inventory: [wp-003-dependencies.md](wp-003-dependencies.md), including `GHSA-ghv9-86vm-4v8m` and `GHSA-m6qr-m48x-3xhh` for `cross-spawn`.

Compatibility checks: Node `22.22.0` satisfies Next `>=20.9.0`; `npm ci --ignore-scripts`, typecheck, lint, architecture, build and the current 86-test suite passed. The historical 48-test baseline is retained separately above. The live Supabase integration remains explicitly gated; local dynamic parallel and synthetic admission/smoke cancellation checks are recorded in the ephemeral verification. Residual risk is limited to the thirteen development-only audit findings and missing provider inventory; production deployment remains gated by the repository workflow.

## Overall gate

WP-003 is **not yet accepted**. Completed: local code/evidence surfaces, Docker-backed ephemeral Supabase checks and dependency production gate. Blocked/not-run: GitHub manual workflow, live provider inventory and provider usage/secret wiring evidence. Deferred, not blockers: WP-004/WP-005 Auth/Identity/membership/RLS and user Storage authorization.

Spec Kit reassessment: **58 tasks total; 50 complete, 4 actionable WP-003 acceptance/evidence tasks open, 4 deferred downstream tasks** (`T018`, `T024`, `T053`, `T054`). The remaining actionable tasks are final owner review, provider evidence and gated workflow review; T055 local lifecycle evidence is complete. No task was silently removed or added.

No public deployment, cloud provisioning, billing change, Jira status transition or move to WP-004 is authorized by this evidence.
