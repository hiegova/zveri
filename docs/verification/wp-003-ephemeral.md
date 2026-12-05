# WP-003 Ephemeral verification

`supabase/fixtures/manifest.json` и `supabase/fixtures/seed.sql` содержат только synthetic users, два Workspaces и bounded fixture version `wp-003-v1`. Локальный run использовал target `supabase:testing:local-zveri`; Development и Production targets не использовались.

## Evidence — 2026-12-04

| Check | Result | Evidence |
|---|---|---|
| Supabase CLI discovery | pass | `npx --yes supabase --version` → `3.5.0` |
| Docker discovery | pass | Docker server responded with version `29.4.1` |
| Docker effective disk limit | pass | Container filesystem reported `102.1G` total, `40.0G` available after image pulls; this is consistent with the owner-reported 104 GB decimal limit. |
| Docker settings cross-check | discrepancy recorded | Read-only `settings.json` still reports `diskSizeMiB=61035`; the runtime filesystem is the authoritative applied limit for this Docker context. |
| Target identity | pass | `ZVERI_ENV=testing`, `ZVERI_TARGET=ZVERI_EXPECTED_TARGET=supabase:testing:local-zveri`; target guard decision `allow`. |
| Local Supabase start | pass | `supabase start` completed after an explicit local-only preflight of the synthetic private `character-poc` bucket; no cloud target was contacted. |
| Migrations | pass | Four versioned migrations applied; `supabase migration list` reported all local versions aligned. |
| Fixtures/seed | pass | CLI reported `Seeding data from supabase/fixtures/seed.sql`; REST smoke found two synthetic Workspaces: `WP-003 Workspace A/B`. |
| Database lint | pass | `supabase db lint --fail-on error` → `No schema errors found`. |
| Storage SQL harness | pass | Read-only checks returned `storage_schema_exists=true` and `protected_bucket_is_private=true`. The CLI cannot execute the two-statement file as one prepared statement, so the two statements were run separately without mutation. |
| Safe smoke | pass | Local REST endpoint returned HTTP `200`; Storage bucket metadata returned HTTP `200`, `id=character-poc`, `public=false`, `file_size_limit=52428800`. |
| Previously skipped integration tests | pass | `SUPABASE_E2E_ENABLED=true ... npm test` → 48 total, 48 passed, 0 failed, 0 skipped. |
| Project-scoped cleanup | pass | Before: 12 `supabase_*_zveri` containers and 21 other-project containers. After `supabase stop --project-id zveri --no-backup`: 0 and 21 respectively. No other-project resources were removed. |
| Cloud ephemeral target | not-run | No cloud target or provisioning authority was used. |

## Local preflight and lifecycle boundary

Migration `20261204000100_infrastructure_boundaries.sql` intentionally refuses to auto-create or accept a missing/public `character-poc` bucket. For this disposable local target, the bucket was prepared explicitly inside the local Supabase database before migration application, with `public=false` and the configured 50 MiB limit. This was not a production/provider mutation and did not weaken the migration guard.

The repository lifecycle function in `scripts/ephemeral-test.ts` still calls `supabase start` before it has a local bucket-preflight hook. Therefore the manual lifecycle is green, while the reusable harness remains partial until that preflight is represented explicitly. The harness also does not yet execute two concurrent fixed-port targets; parallel-target evidence remains open. This is recorded as an implementation gap, not as a successful parallel-isolation claim.

## Docker resource diagnosis

Read-only diagnostics after the run:

| Resource | Observation |
|---|---|
| Container filesystem limit | `102.1G` total, `56.8G` used, `40.0G` available, `59%` used |
| Docker root | `/var/lib/docker` |
| Images | 40.98 GiB total; 26.16 GiB reported reclaimable |
| Local volumes | 6.677 GiB total; 6.384 GiB reported reclaimable |
| Build cache | 27.68 GiB total; 3.142 GiB reported reclaimable |
| Containers | 21 stopped containers remain; no Supabase container remains after cleanup |

Supabase images were pulled as part of the approved local run. No broad prune, foreign volume deletion, container deletion or resource cleanup was performed. The only destructive operation was project-scoped `supabase stop --project-id zveri --no-backup` for the disposable local target.

## Remaining lifecycle evidence

- Parallel target/isolation: `not-run`; `supabase/config.toml` uses fixed ports `54321/54322`, and switching to the experimental multi-project stack was not authorized.
- Two-user/two-Workspace RLS and user Storage authorization: downstream ZV-19/ZV-70 evidence, not a WP-003 implementation claim.
- Production/provider inventory: `not-run` pending read-only Supabase/Vercel/GitHub access; no provider credentials or permanent tokens were created.
