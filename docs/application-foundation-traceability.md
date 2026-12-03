# Application Foundation traceability

Snapshot: 2026-12-02. Source precedence: local `.specify/memory/constitution.md` v1.0.0, repository artifacts under `specs/001-application-foundation/`, then Jira ZV-17/ZV-18/ZV-20/ZV-22/ZV-23 and dependency WP-001. Jira status was checked before implementation; this snapshot is not auto-synchronized.

| Jira | Scope | Evidence |
| --- | --- | --- |
| ZV-17 | module boundaries/composition | `docs/module-boundaries.md`, `src/composition/`, `scripts/check-architecture.ts` |
| ZV-18 | domain model/migrations | `src/modules/*/domain/`, `supabase/migrations/`, `supabase/tests/` |
| ZV-20 | REST conventions/validation | `app/api/v1/`, `src/shared/application/validation.ts`, `contracts/openapi.yaml` |
| ZV-22 | typed runtime configuration | `src/shared/config/`, target guard, configuration tests |
| ZV-23 | errors/diagnostics | `src/shared/errors/`, `src/modules/diagnostics/`, error tests |

Additional convergence evidence: `src/shared/application/request-security.ts`, durable `/api/v1/jobs` acceptance/status routes, transactional mutation writer, composite ownership FKs, and executable architecture negative fixtures.

Coverage gate: all 38 FR and 7 SC are mapped by the feature checklist and task list; the implementation evidence above covers the package surfaces. Provenance gate: no external source overrides the local Constitution; unverified runtime claims are recorded as `NOT RUN` in verification evidence.
