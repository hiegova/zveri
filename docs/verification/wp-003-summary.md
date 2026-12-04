# WP-003 Verification Summary

**Evidence date:** 2026-12-04. Jira and Notion were re-read through MCP before this reconciliation.

## Repository checks

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm test` | pass, 48 total: 46 passed and 2 integration tests skipped because live Supabase prerequisite is unavailable |
| `npm run lint` | pass with one existing `@next/next/no-img-element` warning |
| `npm run check:architecture` | pass |
| `npm run build` | pass on Next `16.5.0` |
| `npm run audit:dependency-gate` | pass; `blockingFindings=0`, production-only audit clear, full-audit findings development-only |

## Current Jira / Notion synchronization

JQL `labels = "wp-003" ORDER BY Rank ASC` returns exactly `ZV-26`, `ZV-27`, `ZV-28`, `ZV-33`, `ZV-120`; all five remain `To Do`. The corresponding Notion page [WP-003 — Infrastructure & Environments](https://app.notion.com/p/42a8dfb7ff5a810f861ad41e45d16113) remains `In Progress`. Related boundary pages are [WP-004 — Identity & Data Access Foundation](https://app.notion.com/p/42a8dfb7ff5a814ba8c7c58d559fe0e5) and [WP-005 — Storage & Cache Foundation](https://app.notion.com/p/42a8dfb7ff5a81c39076c6c50e4e4fd2).

## WP-003 Jira acceptance assessment

| Jira task | Implementation status | Acceptance/evidence | Remaining blockers | Done recommendation |
|---|---|---|---|---|
| ZV-26 | partial | Typed provider boundary, configured private-bucket verification, no auto-provisioning and server-only key boundary are in code/docs. | Live Marketplace/Supabase inventory and provider privacy/type/size evidence are not-run or blocked. Redeploy persistence is ZV-25/ZV-31; user Storage policies/FileStorage/access are ZV-70. | Do not move to Done yet. Owner must accept inventory/provider evidence path and downstream traceability. |
| ZV-27 | partial | CLI `3.5.0`, Docker `29.4.1`, fixtures, target guard, lifecycle workflow and cleanup contract exist. | `supabase start` fails with PostgreSQL `No space left on device`; migrations, safe smoke, cleanup and parallel live evidence did not run. ZV-22 is still To Do. | Do not move to Done until Docker is remediated and a safe local/ephemeral run is evidenced, or an explicit exception is approved. |
| ZV-28 | partial | Environment matrix, server/client config boundary, redaction, Preview-disabled policy, rotation metadata and fail-closed target guard are implemented/documented. | Actual Vercel/GitHub Actions/Supabase provider wiring, credential rotation and live secret inventory were not-run; ZV-22 acceptance remains open. | Do not move to Done until owner approves the typed contract and provider wiring evidence. |
| ZV-33 | partial | 70/85/95 quota policy, dated ledger, no-paid-overage rule and mandatory-security continuation are implemented/documented. | Current provider account usage/plan observations are not-run; no billing or paid-resource mutation was performed. | Do not move to Done until owner accepts dated provider-plan/usage evidence and residual risks. |
| ZV-120 | implementation complete for current scope | Production audit after compatible update: `0/0/0/0`; dependency gate `blockingFindings=0`. Full audit: `1 critical / 4 high / 7 moderate / 1 low`, all development-only. Typecheck, lint, test, architecture and build passed; `npm audit fix --force` was not used. | Two integration tests remain skipped because no healthy Supabase target exists. Jira task remains To Do pending owner acceptance; dev-tooling findings remain maintenance items. | Candidate for Done after owner reviews the report and accepts skipped-test reason/residual dev-only risks. Do not transition automatically. |

Auth Provider/Identity, membership, tenant context and PostgreSQL RLS remain ZV-46/ZV-19; authorization-aware media access and user Storage policies remain ZV-70. Their absence is not a WP-003 implementation blocker under the current Jira criteria, but the security requirements remain traceable in `spec.md`, `plan.md` and `tasks.md`.

## ZV-22 runtime configuration

`docs/verification/wp-002-runtime-config.md` is the proposed contract for owner review. It defines `ZVERI_ENV`, `ZVERI_TARGET`, optional expected target fingerprint, `SUPABASE_URL`, server-only `SUPABASE_SERVICE_ROLE_KEY`, `POSTGRES_URL_NON_POOLING`, `SUPABASE_STORAGE_BUCKET`, provider identifiers, registration policy, positive upload/page limits and public `NEXT_PUBLIC_APP_URL`. It also defines target format `supabase:<environment>:<opaque-target-ref>`, namespaces and an ephemeral `wp003/<fixture-version>/<run-id>/...` namespace.

Code status: schema validation, server/client split, fail-closed Preview/target guard, read-only private-bucket verification, redaction, env template and unit tests exist. Contract-only: provider inventory values, actual Vercel/GitHub Actions secret wiring, rotation execution and owner approval. Checks: typecheck, lint, tests, architecture, build and dependency gate passed; live provider/Supabase checks were not-run or blocked. ZV-22 remains `To Do` and was not transitioned.

## Docker capacity diagnosis

Docker CLI does not expose the quota, but the local Docker Desktop settings were read safely without mutation: `diskSizeMiB=61035`, approximately **59.6 GiB** (about **60 GiB** displayed). Observed state: host `/` has 110 GiB free; Docker root is `/var/lib/docker`; images use 35.57 GiB, local volumes 6.677 GiB, build cache 27.68 GiB; three active containers belong to other projects. No foreign resources were deleted.

Recommended owner action: raise Docker Desktop → Settings → Resources → Disk usage from approximately **60 GiB** to at least **80 GiB**, preferably **100 GiB** for this repository’s Supabase images plus build headroom. After approval, retry `supabase start`, then run migrations, smoke, fixture, target-isolation and cleanup checks. Do not use Development or Production as the Testing target.

## ZV-120 dependency report

Before → after compatible updates:

- `next` `16.2.4 → 16.5.0`; matching `eslint-config-next` `16.2.4 → 16.5.0`.
- `postcss` `8.4.31 → 8.5.23`; `sharp` `0.34.5 → 0.35.6`.
- Previously safe transitive updates: `baseline-browser-mapping` `2.10.20 → 2.11.42`, `nanoid` `3.3.11 → 3.3.20`, `source-map-js` `1.2.1 → 1.3.0`.

Remediated production advisory examples: Next `GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4`; PostCSS `GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849`; Sharp `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w`. The complete current development-only inventory is in [wp-003-dependencies.md](wp-003-dependencies.md), including `GHSA-ghv9-86vm-4v8m` and `GHSA-m6qr-m48x-3xhh` for `cross-spawn`.

Compatibility checks: Node `22.22.0` satisfies Next `>=20.9.0`; `npm ci --ignore-scripts`, typecheck, lint, architecture, tests and build passed. Two automated integration tests were skipped because `SUPABASE_E2E_ENABLED` was not enabled and no healthy isolated Supabase target was available after Docker space exhaustion; this is recorded as unavailable infrastructure, not a pass. Residual risk is limited to development-tooling audit findings and the unexecuted live Supabase scenarios; production deployment remains gated by the repository workflow.

## Overall gate

WP-003 is **not yet accepted**. Completed: local code/evidence surfaces and dependency production gate. Blocked/not-run: ZV-22 owner acceptance, live provider inventory, Docker-backed ephemeral Supabase checks and provider usage/secret wiring evidence. Deferred, not blockers: WP-004/WP-005 Auth/Identity/membership/RLS and user Storage authorization.

Spec Kit reassessment: **58 tasks total; 46 complete, 8 actionable WP-003 acceptance/evidence tasks open, 4 deferred downstream tasks** (`T018`, `T024`, `T053`, `T054`). No task was silently removed or added.

No public deployment, cloud provisioning, billing change, Jira status transition or move to WP-004 is authorized by this evidence.
