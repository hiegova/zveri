# WP-003 Ephemeral verification

`supabase/fixtures/manifest.json` и `supabase/fixtures/seed.sql` содержат только synthetic users, два Workspaces и bounded fixture version `wp-003-v1`. `scripts/ephemeral-test.ts` формирует per-run namespace и прогоняет target guard до seed.

## Evidence

| Check | Result | Evidence |
|---|---|---|
| Supabase CLI discovery | pass | `npx --yes supabase --version` → `3.5.0` |
| Docker discovery | pass | Docker server responded with version `29.4.1` |
| Local Supabase start | blocked | `npx --yes supabase start` reached image pull/init, then PostgreSQL failed with `No space left on device` while creating `/var/lib/postgresql/data/pg_wal`; CLI stopped the failed stack |
| Local migration, fixture, RLS and Storage checks | blocked | database never became healthy, so no live SQL evidence was claimed |
| Parallel target and cancellation cleanup | blocked | no healthy ephemeral target was available for execution |
| Cloud ephemeral target | not-run | no separately approved target or cloud provisioning authority exists |

## Docker resource diagnosis

Read-only diagnostics on 2026-12-04:

| Resource | Observation |
|---|---|
| Host filesystem `/` | 110 GiB available |
| Docker root | `/var/lib/docker` |
| Docker Desktop configured disk limit | `61035 MiB` from local read-only settings, approximately `59.6 GiB` / displayed as about `60 GiB` |
| Images | 35.57 GiB total; 20.96 GiB reported reclaimable |
| Local volumes | 6.677 GiB total; 6.384 GiB reported reclaimable |
| Build cache | 27.68 GiB total; 3.142 GiB reported reclaimable |
| Containers | 3 active containers from other projects; no Supabase container remained |

Preferred unblock path: increase Docker Desktop's VM/disk allocation, which preserves all existing projects and volumes. Alternative path requires owner review of the named inactive containers/images/volumes and an explicit allowlist; do not run broad `docker system prune`, `docker volume prune` or delete another project's volume. The Supabase images pulled by this attempt were removed explicitly; no broad Docker cleanup was run.

Recommended allocation: at least 80 GiB, preferably 100 GiB, based on the current approximately 60 GiB limit, observed 35.57 GiB image store plus 27.68 GiB build cache and Supabase headroom. No foreign Docker resources were deleted.

After the owner-approved resource change, retry `npx --yes supabase start`, verify that the local project is healthy, then run `npm run ephemeral:plan` followed by the explicitly enabled lifecycle. Workflow `.github/workflows/wp-003-ephemeral.yml` remains disabled by default through `SUPABASE_EPHEMERAL_ENABLED`/`SUPABASE_EPHEMERAL_EXECUTE` and never creates a cloud target automatically.
