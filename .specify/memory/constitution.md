<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0 (new proportionality principle and
  substantive governance, testing, dependency and workflow alignment).
- Modified principles: I. Requirements Traceability and Non-Invention;
  III. Architecture, Boundaries and Simplicity (formerly Change Scope and
  Simplicity); IV. Security, Data Integrity and Controlled Access (formerly
  Architecture and Explicit Boundaries); V. Proportional Quality and Delivery
  (formerly Quality, Security, and Delivery Discipline); new VI. Pragmatism,
  Proportionality and MVP Scope.
- Added sections: Product Development Stages; Problem Classification; Agent
  Autonomy and Approval Boundaries; Dependency Security; Definition of Done.
- Removed sections: none. Existing architecture, security, tenancy, data
  integrity and recovery constraints are retained.
- Ratification: the owner explicitly ratified version 1.1.0 on 2026-12-07.
- Previous ratified version: 1.0.0, ratified 2026-11-30.
- Follow-up TODOs: none for this amendment. Repository installation is recorded
  here; synchronization of the matching Notion reference remains separate.
-->

# Zveri Constitution

This Constitution governs Zveri specifications, architecture, implementation,
testing, deployment and coding agents, including Spec Kit and Codex. MUST and
MUST NOT denote mandatory rules; SHOULD denotes a default that may be departed
from with documented justification; MAY denotes permission, not an obligation.

Feature behavior belongs in approved product sources and feature specifications.
Technology choices and their rationale belong in the approved architecture
baseline and ADRs. Operational commands and repository instructions belong in
`AGENTS.md` and repository documentation. `AGENTS.md` MUST reference this
Constitution and MUST NOT weaken it or create product requirements.

Project baseline: the owner-approved Zveri business requirements and
architecture baseline. This document establishes durable constraints, not a
feature backlog or an assertion that planned functionality has been
implemented. This amendment was ratified by the owner on 2026-12-07 and is
effective as a ratified amendment.

## Core Principles

### I. Requirements Traceability and Non-Invention

- Every normative product requirement, acceptance scenario, edge case,
  assumption and out-of-scope statement MUST have a traceable source or, for an
  explicitly proposed assumption, a recorded rationale and status.
- Authoritative product sources are owner-approved Zveri requirements and
  clarifications, applicable approved Jira issues and linked specifications.
  Approved API contracts establish interface behavior within their scope. A
  backlog idea or unapproved proposal is not an approved requirement.
- Agents MUST NOT invent product behavior, business rules, numeric thresholds,
  constraints, UX requirements or acceptance criteria. Reasonable defaults MUST
  NOT silently become requirements.
- Material ambiguity, missing behavior or conflicting sources MUST be raised for
  clarification. Unaffected work MAY proceed without inventing the unresolved
  behavior. Non-material assumptions MAY be explicitly recorded and MUST NOT be
  presented as approved requirements.
- Existing code and proof-of-concept results are evidence of implementation,
  not authority to introduce new requirements. Best practices do not silently
  override approved behavior.
- Engineering safeguards required by this Constitution are legitimate
  engineering constraints; they MUST be distinguished from product behavior
  and traced to the applicable principle.

Coverage and Provenance Gates retain their purpose but are applied
proportionally:

1. Coverage Gate (Source → Spec): applicable authoritative requirements are
   represented, with exclusions explicitly justified where necessary.
2. Provenance Gate (Spec → Source): every normative requirement and acceptance
   scenario is supported by its source.

A full feature specification MUST satisfy both gates explicitly. A research
task or simple change MAY satisfy them through a concise report or change note
that records the applicable sources, scope and evidence. The gates MUST NOT be
used to require duplicate documents or detail that has no practical value.

### II. Language and Terminology

- This Constitution MUST be maintained in English.
- Explanatory prose in Spec Kit artifacts MUST be Russian: `spec.md`,
  `plan.md`, `research.md`, `data-model.md`, `tasks.md`, `quickstart.md`,
  checklists, explanatory contract text, assumptions, acceptance scenarios and
  verification reports. ADR prose and business-rule comments MUST be Russian.
- Fixed Spec Kit template headings, artifact names, API paths, commands,
  environment variables, code identifiers, filenames, enum values, status keys,
  role identifiers and machine-readable contracts MUST retain their original
  technical spelling. New code identifiers and machine-readable API
  identifiers MUST be English.
- Comments explaining business rules MUST explain their reason rather than
  repeat the implementation. User-facing UI strings MUST follow the
  localization policy, not the documentation language policy.
- An explicit owner instruction for a particular artifact or response MAY
  override its default language, but does not silently amend this Constitution.

### III. Architecture, Boundaries and Simplicity

- Zveri MUST evolve as a modular monolith with selective domain modeling and
  Ports and Adapters (Hexagonal Architecture), unless an explicit approved
  architecture decision changes this direction.
- Character identity MUST remain stable; independent capabilities belong to
  cohesive domain modules. Composition SHOULD be preferred over deep
  inheritance and generic extension engines.
- Domain and application logic MUST remain independent of UI frameworks,
  transport frameworks and infrastructure vendors. Ports express required
  semantics; infrastructure adapters implement those ports.
- Dependency inversion and explicit composition roots MUST be used where
  infrastructure dependencies enter application logic. An abstraction around a
  trivial operation MUST NOT be added without a boundary, testing need or other
  concrete practical value.
- Module ownership and public contracts MUST be explicit. Cyclic dependencies
  and direct writes to another module's internal tables MUST NOT be introduced.
- Existing approved patterns are the default. Deviations need a concrete
  rationale and, when significant, an approved ADR.
- A port required by an approved portability boundary is not premature
  abstraction. Speculative implementations, microservices, generic rule
  engines and event infrastructure MUST NOT be introduced without justified
  need.
- Portability is not a promise of interchangeable databases: transaction,
  query, consistency and concurrency semantics MUST be explicit and tested when
  relevant.
- The simplest transparent implementation that satisfies approved behavior,
  security and architectural boundaries is preferred. Generalization,
  automation and infrastructure MUST have demonstrated or clearly expected
  practical value at the current product stage.

### IV. Security, Data Integrity and Controlled Access

- Authorization and controlled registration MUST be enforced on the server for
  every entry path. Client-side validation, hidden UI controls and knowledge of
  a URL are not security boundaries.
- Workspace/tenant isolation MUST be preserved for users, queries, storage,
  jobs, exports, backups and recovery. User identity and workspace membership
  MUST remain distinct.
- Secrets and personal data MUST be protected from source control, logs, client
  bundles, test artifacts and unauthorized access.
- Durable user data, canonical media, referential integrity, atomic business
  writes and approved domain invariants MUST be preserved. Dangerous operations
  MUST fail safely and require the authorization and confirmation defined by the
  applicable contract.
- Development, Testing and Production MUST be isolated in credentials, data,
  media, auth, cache and backup namespaces.
- Basic backup and a verified restoration path MUST exist before real user data
  is admitted to Production.
- Pragmatism MUST NOT be used to justify an unsafe decision, conceal a material
  problem, bypass authorization, weaken tenant isolation or misrepresent data
  integrity or recovery evidence.

### V. Proportional Quality and Delivery

- New and changed code MUST be readable, appropriately typed, appropriately
  small, free of unjustified duplication, dead code, debug artifacts and
  temporary bypasses. The level of ceremony MUST match the change risk.
- Unvalidated external data MUST be treated as untrusted. Type assertions and
  `any` MUST NOT conceal invalid contracts; justified exceptions must remain
  narrow.
- Secrets MUST NOT be committed, logged, exposed to client bundles or included
  in test artifacts. Use environment-specific configuration and least-privilege
  credentials.
- An agent MUST report checks actually run, their outcomes and checks not run.
  It MUST NOT claim an unverified result or a successful deployment, recovery or
  security check without evidence.
- Code, tests, contracts and specifications MUST be consistent for the scope
  being delivered. A local implementation deviation is not an implicit product
  specification amendment.
- Critical security, authorization, tenant isolation, data integrity, dangerous
  operation and recovery requirements remain mandatory regardless of stage.

### VI. Pragmatism, Proportionality and MVP Scope

- Engineering decisions MUST correspond to the scale, risks, complexity and
  current stage of the product.
- During MVP Development, delivery of working, safe and usable user
  functionality has priority over technical perfection or speculative breadth.
- A simple, understandable and sufficient solution is preferred over a complex
  universal solution. The project MUST NOT solve hypothetical future scaling
  problems before evidence or an approved requirement justifies doing so.
- Architectural abstractions, automation and additional mechanisms MUST have
  a documented or readily explainable practical value. The absence of such
  mechanisms is not a defect when the simple solution is sufficient.
- Conscious technical debt is permitted. Deferred work MUST be classified and
  briefly documented when it has material consequences.
- Minor deviations and non-critical limitations MUST NOT block development when
  residual risk is acceptable and the cost of correction is disproportionate to
  the benefit.
- Documentation, testing and formal procedures MUST be proportional to change
  complexity, user impact, reversibility and risk. They MUST NOT become
  independent goals that materially delay useful delivery without a safety or
  traceability reason.
- The project MUST NOT pursue technical perfection at the cost of a substantial
  and unjustified delay to product delivery.
- This principle cannot waive the mandatory requirements in Principle IV,
  security-sensitive parts of this Constitution, approved business
  requirements or explicit owner constraints.

## Product Development Stages

### MVP Development

The primary goal is a working, safe and usable product.

Priorities are:

- user functionality;
- a simple maintainable architecture;
- access security and controlled registration;
- data integrity and tenant isolation;
- basic backup and verified recovery;
- automated checks for critical scenarios, invariants and negative security
  paths.

MVP does not require every secondary scenario, generalized abstraction,
operational automation or optimization that may be useful at a later stage.

### Stabilization & Hardening

The primary goal is to improve the reliability of the existing product.

Typical directions are:

- removing accumulated technical debt;
- extending test coverage where risk or defects justify it;
- security hardening;
- performance improvements based on evidence;
- automation of operational processes;
- improved monitoring and diagnostics.

### Maintenance & Evolution

The primary goal is to maintain and further develop the product.

Typical directions are:

- dependency updates;
- correction of emerging problems;
- refactoring based on real needs;
- functionality development;
- adapting architecture to actual product growth.

The concrete allocation of existing requirements between stages is determined
separately. This Constitution amendment does not cancel approved business
requirements, Jira tasks, Work Packages or acceptance criteria.

## Problem Classification

Engineering findings MUST be classified by actual risk and consequence, not
only by formal divergence from an ideal technical solution.

### Must Fix

A problem is Must Fix when it creates an unacceptable risk to security, data
integrity, critical functionality or safe operation. It MUST be resolved before
the applicable acceptance gate or before users are admitted to the affected
capability.

### Should Fix

A problem is Should Fix when correction is desirable but need not block delivery
if residual risk is acceptable and the correction cost is disproportionate to
its current benefit. The decision and residual risk SHOULD be recorded when
they affect acceptance or operation.

### Technical Debt

Technical Debt is a consciously deferred technical improvement. It MUST be
briefly documented with the reason for deferral, consequences and a trigger,
condition or stage for reconsideration. Technical Debt MUST NOT disguise a Must
Fix or an unverified critical requirement.

### Accepted Limitation

An Accepted Limitation is a permissible current-stage constraint that does not
require mandatory removal within MVP. It MUST be visible to the relevant owner
or users when it affects expectations, safety or operation.

## Additional Constraints

### Compatibility and Dependencies

- Existing public contracts MUST be preserved by default. Breaking changes
  require an explicit reason, affected consumers, migration path and updated
  specification or contracts. Significant cross-module changes SHOULD have an
  ADR.
- New dependencies MAY be added only after checking existing capabilities,
  project infrastructure, security, license, maintenance and bundle/runtime
  cost where applicable. The depth of investigation MUST be proportionate to
  the dependency's reach and risk.
- Prefer existing capabilities or a small transparent implementation over an
  unnecessary dependency; prefer a suitable maintained library over risky
  reinvention of complex functionality.
- Changes to the approved technology stack require owner approval and a
  documented rationale. Compatible updates within the approved stack MAY be
  performed autonomously when they do not create a material migration risk.
- Reproducible dependency resolution MUST use the repository lockfile.

### Dependency Security

- Dependency findings MUST be assessed by practical applicability and reachable
  impact, including whether they affect Production runtime, development tooling
  or CI/CD supply-chain execution.
- An advisory alone MUST NOT automatically block development, and a
  development-only dependency MUST NOT automatically be treated as safe.
- Exhaustive investigation of every transitive dependency is not required when
  no substantial risk is evidenced. The investigation depth MUST match
  reachability, exploitability, data exposure and operational impact.
- Applicable serious vulnerabilities MUST be fixed before users are admitted
  to the affected capability or before the affected dangerous process is used.
- Compatible updates within the approved stack are allowed when applicable
  checks are run and evidence is recorded. A zero-advisory inventory is not a
  universal acceptance criterion.
- Non-critical residual findings MUST be documented as Technical Debt or
  Accepted Limitation with applicability, consequence, compensating controls
  and a review trigger where useful.
- A formal Governance exception is required only when accepting a substantial
  risk that cannot be handled by ordinary engineering classification. Routine
  compatible updates and ordinary MVP trade-offs do not require a Governance
  exception.

### Code Quality and Testability

- Separate business rules from presentation and transport; isolate complex
  runtime APIs behind testable boundaries when useful.
- Prefer clarity over premature optimization or abstraction. Do not create
  helpers, wrappers or patterns merely for uniformity.
- Business invariants MUST have an identifiable owner and a single authoritative
  implementation; do not duplicate power, rating or progression calculations
  across modules.

### Testing and Test Provenance

Testing is risk-based and proportional:

- Critical business logic and domain invariants MUST have automated tests.
- Authorization, tenant isolation and dangerous operations MUST have negative
  scenarios that demonstrate rejection of unauthorized or unsafe paths.
- Integration and recovery tests MUST verify real infrastructure guarantees
  where the change depends on transactions, migrations, constraints, RLS,
  Storage, cache behavior, cross-module contracts or restoration.
- Critical end-to-end flows and asynchronous Server Component behavior MUST be
  tested at the appropriate integration or E2E level when affected.
- The volume and depth of testing MUST reflect the consequences of a defect,
  not a target percentage or a formal checklist alone.
- Tests MUST NOT be created solely to increase coverage. Exhaustive testing of
  secondary scenarios is not required before MVP when the residual risk is
  acceptable. Non-critical tests MAY be deferred to Stabilization & Hardening.
- Test-first development SHOULD be used when it materially reduces risk. It is
  not a universal gate for every change or every critical test.
- Bug fixes SHOULD include a regression test when reliably reproducible. If not
  reproducible, document the reason and alternative evidence.
- A low-risk change without independent testable behavior MAY require no new
  test, while applicable existing checks remain required.
- Each new or changed test MUST trace to a requirement, acceptance scenario,
  bug/regression, explicit clarification, documented contract or constitutional
  invariant.
- Tests MUST verify observable production behavior or a documented data
  contract, not just fixtures, mocks or test setup. Negative tests MUST have a
  documented expectation.
- Agents MUST NOT delete, skip or weaken tests to make checks pass. Missing or
  unexecuted critical checks MUST NOT be reported as passed.
- React behavior SHOULD be tested through user-observable interactions using
  React Testing Library or appropriate Storybook browser interaction tests.
  Avoid duplicate tests across tools.
- New public reusable UI components SHOULD have relevant stories when their
  behavior is part of the component catalog or needs independent verification.
- The approved baseline is Vitest, React Testing Library, Storybook, Playwright,
  Supabase CLI/Docker, pgTAP and dependency-cruiser. Further tools require
  demonstrated need. No arbitrary global coverage target is established.

### Architectural Boundaries

The dependency direction is inward: driving adapters → application → domain.
Infrastructure adapters implement inward-owned ports and are composed at
explicit server-side entry points.

- Domain MUST NOT import React, Next.js, Supabase SDKs, transport DTOs or
  infrastructure implementations.
- Application owns use cases, orchestration, permission checks and ports as
  appropriate. It MUST NOT depend on concrete infrastructure implementations.
- UI owns presentation, local UI state and interactions. Shared UI MUST NOT
  depend on a feature's private implementation.
- Route Handlers, Server Actions, server-rendered entry points, CLI and job
  consumers MUST use shared application contracts; they MUST NOT implement
  competing versions of business rules.
- Server Components SHOULD call authorized server-side queries directly rather
  than make HTTP calls to their own application. Client and external callers
  use approved API contracts.
- Hooks and screen orchestration MAY coordinate lifecycle and requests, but MUST
  NOT become the authoritative implementation of domain rules.
- The privileged server composition root MUST NOT be reachable from client
  bundles. Mark and enforce server-only boundaries where applicable.
- Automated architecture checks MUST prevent prohibited dependencies, cycles and
  imports across private module boundaries when such checks are available and
  relevant to the change.

### Errors, Async Behavior and Edge Cases

- Async UI MUST distinguish relevant loading, success, empty, request error and
  unavailable/unauthorized states according to approved contracts.
- Errors MUST NOT be disguised as empty results; failed operations MUST NOT be
  presented as successful.
- Expected failures require explicit handling. Fail fast for impossible
  invariants when continuing risks corruption or misleading results.
- Use standard project error and request mechanisms. Preserve stable
  machine-readable error codes; localize presentation separately.
- Race conditions, stale responses, cancellation, double submissions, retries
  and debouncing MUST be addressed where the risk is real and relevant. Do not
  add generic complexity without a scenario.
- Retry side-effecting operations only with appropriate idempotency or
  reconciliation. Never hide a failed operation with an unbounded retry.
- Use structured, sanitized logging rather than incidental console debug
  statements.

### Performance and Resource Efficiency

- Optimize measured problems, known critical limits or clear structural risks.
  Do not add memoization, caching or virtualization automatically.
- Avoid redundant requests, unbounded list queries, expensive repeated
  rendering and loading entire entity graphs for catalog views. Use bounded
  queries and appropriate projections where relevant.
- Account for bundle size, storage, egress, runtime, database and CI
  consumption when selecting solutions.
- Cache MUST NOT be the source of truth. Cache keys and invalidation MUST
  preserve tenant, authorization and localization boundaries; invalidate after
  successful mutations and ensure required read-after-write behavior.
- Time-dependent values MUST be computed from authoritative state at the
  required time rather than treated as indefinitely valid cached results.
  Writes requiring current state MUST NOT trust stale cache.
- Additional infrastructure such as Redis or a dedicated worker requires a
  demonstrated need and approved decision.

### Security

- Treat external input and uploaded media as untrusted; enforce relevant size,
  type and authorization constraints. Do not bypass React escaping without
  justified sanitization.
- Use the approved auth and permission mechanisms, not parallel ad hoc schemes.
  Protect cookie-authenticated mutations from CSRF and constrain CORS to
  approved use cases.
- Private media access MUST be authorized before proxying or issuing temporary
  signed URLs. Persist stable object identifiers, not expiring URLs.
- Logs, health endpoints, errors and diagnostics MUST NOT expose secrets or
  unrelated tenant data.
- Apply defense in depth; privileged SDKs that bypass RLS MUST be confined to
  explicitly authorized server-side operations. Fail closed when
  security-critical configuration or authorization is unavailable.

### Multi-Tenancy and Controlled Access

- Workspace is the boundary of ownership and access. User identity and
  Workspace membership MUST remain distinct. Tenant-owned records MUST have
  explicit or unambiguously enforced ownership; cross-tenant references are
  prohibited unless a specific authorized transfer is approved.
- Derive tenant context from authenticated identity and verified membership. Do
  not trust a client-supplied workspace ID or resource ID alone. Apply the same
  checks to API, RSC, actions, CLI and jobs.
- PostgreSQL RLS and appropriate storage policies MUST provide defense in depth.
  Application authorization remains mandatory even when a privileged adapter
  bypasses RLS.
- Queries, search, pagination, cache keys, media, background jobs, exports,
  backups, audit and restore MUST preserve tenant boundaries. Workspace
  ownership does not confer platform administration rights.
- Public account creation MUST be closed by default in non-commercial
  operation. Registration is allowed only through the approved invitation
  mechanism or explicit platform-admin enablement. All account-creation paths
  MUST enforce the policy server-side; existing account login remains separate.
- Invitation and quota checks MUST resist replay and concurrent bypass where
  relevant. Exact limits, roles, membership workflows and commercial plans
  require approved specifications.
- Tenant isolation MUST be verified with distinct users/workspaces and negative
  access tests before the affected capability is accepted.

### Data Integrity and Persistence

- Durable data MUST survive deployments. Database and canonical media storage
  are authoritative; deployment filesystem, browser state and cache are not
  durable sources of truth.
- Schema changes MUST use versioned migrations. Destructive changes require
  explicit authorization, impact assessment and a verified recovery path. Do
  not silently discard existing records or historical versions.
- Related database writes, revision and audit records MUST be atomic when they
  form one business operation. Enforce referential integrity and approved
  domain invariants.
- Use optimistic concurrency control for concurrent editing and atomic writes
  for state-dependent resource consumption. Reject or resolve conflicts
  according to an approved contract rather than silently overwrite.
- Database and object storage do not share an ACID transaction. Use versioned
  immutable object keys, explicit lifecycle states, idempotent operations and
  safe reconciliation/cleanup as appropriate.
- Preserve canonical media required by revisions or backups. Restore MUST
  reproduce it without re-optimization.
- Structured metadata MUST have an explicit schema. Do not implement arbitrary
  dynamic fields merely for hypothetical extensibility.
- Time-dependent state transitions and changes to shared definitions MUST
  preserve approved temporal semantics and authoritative calculation rules.

### Backup and Disaster Recovery

- Backup and restore MUST be independent of the availability of the primary
  application and source infrastructure. Retain an independent backup
  catalog/manifest and portable, versioned export format with data and
  canonical media.
- Full, incremental and selective backup and full/selective restore are
  distinct approved capabilities; restoration from a selected backup may
  apply the required delta chain. Do not promise arbitrary point-in-time
  recovery.
- Verify completeness, dependencies, checksums (including SHA-256 for canonical
  media), schema/format compatibility and recoverability. A successful upload
  is not proof of recoverability.
- Every persistent functional module MUST define its ownership, backup
  representation, dependencies, restore behavior and compatibility
  implications before it stores real user data.
- Use shared backup/restore application logic for CLI, admin UI and scheduled
  execution; long-running jobs MUST execute independently of request/browser
  lifetime.
- Partial restore MUST preserve unrelated data and tenant boundaries;
  cross-workspace transfer requires explicit authorization and validation. Full
  production restore requires authorization, confirmation, integrity
  verification and safe handling of concurrent writes. A pre-restore verified
  copy is required where the current state is available.
- Recovery drills MUST restore into an isolated clean target and verify actual
  data, relationships and canonical bytes; restoring over existing data alone
  does not establish disaster recovery.
- Backup provider, runner, retention, encryption details and archive structure
  are governed by approved architecture/specifications; do not invent
  guarantees or treat proof-of-concept JSON packaging as the final format.

### REST API Contracts

- Zveri MUST expose a versioned REST API through Next.js App Router Route
  Handlers under `/api/v1` for implemented resources. OpenAPI 3.1 documents the
  approved HTTP contract. Do not prebuild hypothetical endpoints.
- Route Handlers are transport adapters: authenticate, validate DTOs, establish
  trusted context, call use cases and map results. Business rules and
  authorization invariants remain shared across entry paths.
- Separate DTOs from domain entities; runtime-validate untrusted input and
  document responses, errors, permissions and pagination. Maintain
  specification/implementation consistency through applicable tests.
- Use standard HTTP semantics and RFC 9457 Problem Details with safe stable
  codes. Include request correlation where appropriate; do not expose stack
  traces or secrets.
- Use stable cursor pagination for scalable catalogs, optimistic locking and
  idempotency keys where required by the approved contract, and rate limits
  appropriate to the risk and resource budget.
- Background operations MUST return acceptance only after durable job
  acceptance; provide job identity/status according to the contract. Do not
  rely on work continuing after an HTTP response.
- Large media transfers SHOULD bypass application functions through a properly
  authorized storage flow when appropriate. Maintain authorization, metadata
  and consistency checks.
- API documentation and external access MUST follow the approved
  visibility/authentication policy. Public REST architecture does not imply
  public access.

### Design System and Accessibility

- Use the approved shadcn/ui, Base UI and Tailwind CSS 4 baseline with
  centralized semantic design tokens. An alternate UI library or styling
  engine requires explicit approval.
- Maintain three distinct levels: UI primitives, shared UI compositions and
  feature components. Reuse existing primitives and stories before creating
  new components.
- Prefer composition and intentional typed variants; avoid duplicated
  components, arbitrary token values and brittle selectors tied to undocumented
  internals.
- Project-owned shadcn/ui component changes MUST be centralized, maintain
  accessibility and be reviewed for upstream compatibility. Do not rewrite
  generated library conventions solely to conform cosmetically.
- Storybook is the component catalog and a verification surface. Run it when
  the affected UI contract or component catalog requires it; permanent hosting
  is not part of the initial approved setup.
- Public reusable components MUST document meaningful states and interactions
  when they are part of the shared UI contract. Verify responsive behavior,
  keyboard access, focus and relevant loading/error/empty states in proportion
  to risk. Drag and drop requires an accessible alternative when introduced.
- Keep client boundaries limited to interactive/client-required code. Never move
  privileged logic into a client component to simplify rendering.

### Internationalization

- Use the approved next-intl baseline for interface localization. User-facing
  messages, labels, accessibility text and errors MUST use translation
  resources; stable identifiers and domain logic remain language-independent.
- Organize resources by module and use locale-aware formatting and pluralization
  rather than concatenating translated fragments. Store canonical dates/numbers
  independently of locale; time zone is distinct from language.
- Interface locale and content locale MUST remain independent. Preserve a
  single character identity across translations; only explicitly localizable
  fields and language-specific media require variants.
- Locale-sensitive caching, queries, search and sorting MUST respect the
  applicable language and access scope. Define fallback behavior without
  silently replacing user content.
- Localized data and media MUST participate in history and recovery. CI MUST
  check required dictionary consistency when localization is affected;
  Storybook SHOULD exercise representative locales, long text and missing
  translations.
- Do not infer supported languages, default locale, URL strategy, automatic
  translation or RTL delivery from this architecture; these require approved
  requirements.

### Environment, Deployment and Operational Safety

- Development, ephemeral Testing and Production MUST be isolated in
  configuration, credentials, data, media, auth, cache and backup namespaces.
  Staging is optional initially and requires separate non-production resources
  when introduced.
- Automated tests MUST NOT use production credentials or real user data. Use
  reproducible migrations, fixtures, seed data and isolated test accounts.
  Parallel tests MUST NOT corrupt each other's data.
- Destructive operations MUST validate the target environment and fail closed
  on missing or ambiguous configuration. Test reset/restore MUST NOT target
  production or ordinary development data.
- GitHub Actions is the approved CI baseline and Vercel the deployment
  baseline. Test commands MUST remain locally executable and portable. CI
  configuration orchestrates rather than embeds application logic.
- Applicable mandatory quality gates MUST pass before production deployment.
  Critical security, authorization, tenant, data integrity and recovery gates
  cannot be waived by convenience. An unavailable check is a blocker when it
  is relevant to the affected risk; otherwise it MUST be recorded as not run
  with a reason and follow-up.
- Keep infrastructure spending within the approved budget; measure CI and
  runtime usage and minimize unnecessary jobs/artifacts. Agents MUST NOT enable
  paid services, paid overages or new permanent cloud environments without
  explicit owner approval.
- The initial free-tier target is not a guarantee of zero cost. Check provider
  terms and quotas before deployment; Vercel Hobby is restricted to
  non-commercial use. Commercial launch requires an approved compliant
  infrastructure and resource policy.
- Health and operational diagnostics MUST cover applicable critical
  dependencies, disclose only safe information and distinguish service
  degradation from successful operation. Independent monitoring and recovery
  status SHOULD follow the approved architecture.

## Development Workflow

### Proportional Spec Kit Workflow

The workflow mode MUST match the task:

- Research tasks MAY end with a Russian-language report and evidence. They do
  not require feature implementation, full task decomposition or a full
  feature workflow unless the research produces an approved implementation
  scope.
- Simple, reversible, low-risk changes MAY use a concise change note, applicable
  source/provenance record and focused verification.
- Complex functionality, cross-module behavior, security-sensitive changes,
  data migrations and architecture changes REQUIRE a full specification, plan,
  analysis, tasks and verification appropriate to their risk.

Coverage Gate and Provenance Gate retain their purpose in every mode, but their
evidence MUST be concise when the scope is concise. Do not duplicate the same
content across Jira, Notion and Spec Kit artifacts without a synchronization or
decision-making benefit. Do not require owner approval for every non-material
technical decision that falls within approved architecture and autonomy.

### Specification Quality Gates

- Spec Kit specify and clarify workflows MUST perform Coverage and Provenance
  checks at the level required by the selected workflow mode.
- Unsupported normative statements MUST be removed or returned for
  clarification; non-material assumptions MUST be labeled rather than silently
  promoted.
- Acceptance criteria from authoritative sources MUST be represented in
  requirements or scenarios when the change affects them.
- Scenarios SHOULD use Given → When → Then, with an explicit initial state,
  action and observable outcome. Separate independent permission, navigation,
  rendering and mutation outcomes where practical.
- Specifications MUST distinguish approved behavior, assumptions, open
  questions, engineering constraints and out-of-scope items.
- Material conflicts MUST remain unresolved until the owner or authorized
  source clarifies them. Agents MUST NOT mark a conflicting specification
  complete.

### Development Workflow

- `plan.md`, `research.md`, `data-model.md`, contracts and `tasks.md` MUST
  derive from an approved specification when the full workflow is selected and
  MUST NOT silently expand product scope.
- Plans MUST identify applicable constitutional principles, risks, contracts,
  test strategy and data/environment implications before implementation. For a
  simple change, the same information MAY be captured in a concise note.
- New product requirements discovered during planning or implementation MUST
  return to the specification/clarification workflow.
- Engineering decisions and implementation constraints MUST be distinguished
  from product requirements.

### Definition of Done

Readiness is evaluated at the level being completed. A task is not required to
meet acceptance criteria owned by a future Work Package, and Work Package
completion is not the same as product readiness.

#### Task readiness

A task is done when:

- the agreed functionality or technical change is implemented;
- applicable acceptance criteria are satisfied;
- critical risks introduced by the task are eliminated or classified and
  accepted by the appropriate authority;
- applicable checks are run and their outcomes are recorded;
- material limitations and Technical Debt are documented; and
- no unverified critical requirement is presented as complete.

#### Work Package readiness

A Work Package is done when its included tasks and acceptance criteria are
complete, required cross-task integration is verified, critical risks are
resolved, and remaining Should Fix items, Technical Debt and Accepted
Limitations are visible. Criteria belonging to future packages MUST NOT be
required to close the current package.

#### Product readiness

MVP product readiness additionally requires the non-negotiable protections in
this Constitution: controlled registration and authorization, tenant isolation,
secret and personal-data protection, data integrity, safe dangerous operations,
environment isolation, basic backup and verified recovery before real user
data, and evidence for critical user scenarios. Stabilization and Maintenance
work is not required merely to declare a safe MVP usable.

Absence of non-critical improvements is not an automatic reason to reject a
task or Work Package. Critical requirements that were not checked cannot be
declared passed.

### Engineering Decisions and Documentation

- Feature-specific decisions belong in `spec.md`, `plan.md` or `research.md`
  according to their nature. Simple changes MAY use a focused change note.
- Significant decisions affecting behavior, architecture, security, data
  integrity or future changes MUST be recorded before merge.
- ADRs SHOULD document long-lived or cross-module choices: architecture
  boundaries, technical patterns, major dependencies, breaking contracts,
  migrations, security/performance trade-offs and consequential alternatives.
  Routine local implementation details do not require ADRs.
- Notion holds the business and architecture baseline; Jira tracks applicable
  tasks and approved clarifications; OpenAPI defines HTTP contracts; Storybook
  documents observable UI contracts. Repository README and `AGENTS.md` describe
  execution and operational conventions.
- Do not duplicate large documents across systems without a synchronization
  rule. Preserve source links and version identifiers.

### Sources, Artifacts and Conflict Resolution

- Constitution governs engineering and process constraints; it does not invent
  feature-specific behavior.
- Approved Notion requirements, explicitly approved Jira specifications and
  owner clarifications govern product scope. Approved architecture decisions
  and ADRs govern implementation constraints.
- `spec.md` is the approved, traceable feature representation, not a license to
  override its sources. OpenAPI defines the versioned HTTP interface; code is
  implementation evidence.
- A later explicitly approved clarification supersedes an earlier proposal
  within its stated scope. Recency alone does not establish approval.
- If authoritative sources, specifications, contracts or implementation
  disagree materially, do not choose silently. Record the conflict, obtain
  clarification and update the affected artifacts before merge.
- `AGENTS.md` and generated Spec Kit instructions MUST NOT weaken this
  Constitution. Agents MUST NOT amend this Constitution to evade a task
  constraint.

## Agent Autonomy and Approval Boundaries

Within the approved architecture, technology stack and change scope, an agent
MAY independently:

- make reversible technical decisions;
- choose the simplest sufficient implementation;
- resolve non-critical technical problems;
- perform compatible dependency updates;
- defer optional improvements as documented Technical Debt;
- choose a proportionate amount of testing and documentation; and
- continue work while non-blocking problems remain visible.

Owner approval is required for:

- changing business requirements;
- changing the approved architecture or technology stack;
- substantial irreversible decisions;
- accepting substantial security or data-integrity risk;
- financial commitments;
- changing Production infrastructure or Production data outside explicitly
  authorized operations; and
- changing this Constitution.

An agent MUST NOT stop development for an immaterial question that can be
resolved within this autonomy. An agent MUST stop and request direction when a
decision exceeds these boundaries or when safe progress is impossible without
owner input.

## Repository Development Conventions

### React and component style

- New project-owned React components MUST use function declarations with
  explicit return statements. Default exports SHOULD be used for page/route
  conventions and single primary feature components; named exports MAY be used
  for UI primitives, compound components and public module APIs where
  consistent with approved library conventions.
- For project-owned components, destructure props in the function body by
  default. Preserve library and generated component conventions unless an
  intentional change is justified.
- Do not mutate props, React state or shared objects directly. Keep independent
  business rules outside large JSX blocks.

### Effects policy

- `useEffect` MUST NOT be the default mechanism for derived state, event
  handling or internal state coordination. Prefer render derivation, event
  handlers, framework data APIs and appropriate query hooks.
- Effects MAY synchronize with external systems such as browser media APIs,
  subscriptions or imperative widgets when a more appropriate declarative API
  is unavailable. Raw fetching in effects is not the default and requires
  justification.
- Each effect MUST have a clear synchronization purpose, complete reactive
  dependencies and correct cleanup where resources are acquired.
- Do not suppress dependencies, use refs to conceal stale closures or require
  an arbitrary dependency-array length. Before introducing an effect, establish
  the external system, why a declarative alternative is unsuitable and how
  resynchronization/cleanup works.

### Imports and public exports

- Use the configured project alias for cross-module or deep imports; short
  local relative imports MAY be used. Avoid long parent-directory traversals.
- Modules expose only intentional public contracts. Do not export private
  layout, flow or implementation components for convenience.
- Do not mix server-only and client-only exports through a common barrel.
  Separate entry points MAY be used when necessary; no mandatory empty or
  speculative barrels.
- Type-only imports/exports SHOULD be explicit where needed to preserve runtime
  boundaries.

### Boolean naming

- New boolean identifiers MUST use meaningful predicates `is`, `has`, `can` or
  `should`. Prefer positive names and avoid double negatives.
- For compound subjects, subject-first `is`/`has` names SHOULD follow the
  established convention (`submitButtonIsEnabled`, `orderFormHasErrors`);
  use natural predicate-first names for simple predicates (`isLoading`,
  `hasItems`). `can` and `should` remain predicate-first.
- Preserve external APIs and library naming conventions.

### Formatting and comments

- Apply the repository's formatter, TypeScript validation and relevant tests
  after changes. Use Prettier when configured; do not introduce unrelated
  formatting churn.
- Business-rule comments MUST be Russian and explain why the rule exists.
  Avoid comments repeating obvious code.
- Exact aliases, file layout, package-manager commands and generated-file
  handling belong in `AGENTS.md` or repository conventions; do not invent them
  before inspecting the repository.

## Governance

- This Constitution takes precedence over generated defaults and operational
  repository instructions in matters of engineering and process. Product scope
  remains determined by authoritative approved requirements.
- Only the project owner or an explicitly authorized human decision-maker may
  approve amendments or feature-specific exceptions. Agents MAY prepare and
  propose amendments but MUST NOT adopt them autonomously.
- Amendments MUST be explicit, reviewed, versioned and dated, with rationale,
  affected principles, templates, checks, `AGENTS.md` and migration/follow-up
  implications recorded in a Sync Impact Report.
- A proposed amendment MUST be clearly marked as pending ratification and MUST
  NOT be described as ratified until the owner confirms it. Ratification and
  repository installation are separate from preparation of the Notion document.
- Exceptions MUST identify scope, rationale, risks, compensating controls,
  approver and expiry or review condition. They MUST NOT silently weaken
  traceability, tenant isolation, security or data integrity. Ordinary
  proportional engineering choices use the problem classification and do not
  require a formal exception.
- MAJOR: removal or incompatible redefinition of a fundamental principle.
  MINOR: a new principle, stage or substantive expansion of guidance. PATCH:
  clarification without a semantic change.
- The repository SHOULD hold the version-controlled `constitution.md` used by
  Spec Kit, with Notion maintained as its matching reference. If versions
  diverge, stop and reconcile with the owner rather than automatically choose
  or overwrite one copy.
- Every amendment review MUST check dependent templates and operational
  instructions for contradictions. Generated defaults MUST remain subordinate
  to this Constitution and MUST support proportional workflow selection.
- The Constitution MUST NOT be used to change approved business requirements,
  Jira tasks, Work Packages or functional code as part of an amendment.

**Version**: 1.1.0 | **Status**: Ratified | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-05
