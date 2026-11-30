<!--
Sync Impact Report
- Version change: template/unratified → 1.0.0
- Modified principles: all five core principle placeholders replaced with the
  approved Zveri governance principles.
- Added sections: Additional Constraints, Development Workflow, and the full
  Zveri-specific engineering baseline from the owner-provided Notion source.
- Removed sections: none; the Spec Kit scaffold was fully populated.
- Follow-up TODOs: TODO(RATIFICATION_DATE) remains until the project owner
  formally adopts this constitution; `AGENTS.md` still needs to reference this
  file, and templates/checklists/CI should be aligned with the new baseline.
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
feature backlog or an assertion that planned functionality has been implemented.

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

Two independent quality gates MUST pass before a specification is considered
complete:

1. Coverage Gate (Source → Spec): all applicable authoritative requirements are
   represented, with exclusions explicitly justified and approved where
   necessary.
2. Provenance Gate (Spec → Source): every normative requirement and acceptance
   scenario is supported by its source.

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

### III. Change Scope and Simplicity

- The smallest correct change is the default. Changes MUST address the current
  approved task and its necessary engineering safeguards.
- Unrelated cleanup, broad rewrites and speculative functionality MUST NOT be
  introduced.
- Refactoring MAY be performed when needed to prevent meaningful duplication,
  coupling or maintenance cost. Small low-risk improvements in directly
  affected code MAY be included if justified and reported.
- Prefer the simplest transparent solution that satisfies the requirements and
  architectural boundaries. Generalization MUST be justified by demonstrated
  need or an approved architectural constraint.
- Planned capabilities MUST NOT be implemented merely because they appear in the
  roadmap.

### IV. Architecture and Explicit Boundaries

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
  infrastructure dependencies enter application logic. Avoid abstractions
  around trivial operations without a boundary or testing need.
- Module ownership and public contracts MUST be explicit. Cyclic dependencies
  and direct writes to another module's internal tables MUST NOT be introduced.
- Existing approved patterns are the default. Deviations need a concrete
  rationale and, when significant, an approved ADR.
- A port required by an approved portability boundary is not premature
  abstraction. Speculative implementations, microservices, generic rule
  engines and event infrastructure MUST NOT be introduced without justified
  need.
- Portability is not a promise of interchangeable databases: transaction,
  query, consistency and concurrency semantics MUST be explicit and tested.

### V. Quality, Security, and Delivery Discipline

- New and changed code MUST be readable, strictly typed, appropriately small,
  free of unjustified duplication, dead code, debug artifacts and temporary
  bypasses.
- Unvalidated external data MUST be treated as untrusted. Type assertions and
  `any` MUST NOT be used to conceal invalid contracts; justified exceptions
  must remain narrow.
- Secrets MUST NOT be committed, logged, exposed to client bundles or included
  in test artifacts. Use environment-specific configuration and least-privilege
  credentials.
- Client-side validation, hidden UI controls and knowledge of a URL are not
  security boundaries. Validate and authorize on the server for every entry
  path.
- An agent MUST report checks actually run, their outcomes and checks not run.
  It MUST NOT claim an unverified result or a successful deployment or recovery
  without evidence.
- Code, tests, contracts and specification MUST converge before merge. An
  implementation deviation is not an implicit specification amendment.

## Additional Constraints

### Compatibility and Dependencies

- Existing public contracts MUST be preserved by default. Breaking changes
  require an explicit reason, affected consumers, migration path and updated
  specification/contracts; significant cross-module changes SHOULD have an ADR.
- New dependencies MAY be added only after checking existing libraries, project
  infrastructure, security, license, maintenance and bundle/runtime cost where
  applicable.
- Prefer existing capabilities or a small transparent implementation over
  unnecessary dependencies; prefer a suitable maintained library over risky
  reinvention of complex functionality.
- Changes to the approved technology stack MUST receive owner approval and a
  documented rationale. Do not introduce parallel frameworks or styling
  systems for convenience.
- Pin reproducible dependency resolution using the repository lockfile;
  dependency updates MUST pass applicable checks.

### Code Quality and Testability

- Separate business rules from presentation and transport; isolate complex
  runtime APIs behind testable boundaries when useful.
- Prefer clarity over premature optimization or abstraction. Do not create
  helpers, wrappers or patterns merely for uniformity.
- Business invariants MUST have an identifiable owner and a single authoritative
  implementation; do not duplicate power, rating or progression calculations
  across modules.

### Testing and Test Provenance

#### Test strategy

- New or changed independently meaningful pure logic MUST have unit tests.
  Critical domain invariants SHOULD be developed test-first; the approved
  testing strategy requires TDD for critical business logic.
- React behavior MUST be tested through user-observable interactions using React
  Testing Library or appropriate Storybook browser interaction tests. Avoid
  duplicate tests across tools. Static wrappers without independent behavior do
  not need tests solely for coverage.
- New public reusable UI components MUST have relevant stories; update them
  when public behavior changes.
- Bug fixes MUST include a regression test when reliably reproducible. If not
  reproducible, document the reason and alternative evidence.
- Integration tests MUST verify real database transactions, migrations,
  constraints, RLS, Storage, cache behavior and cross-module contracts where
  relevant. Mocks MUST NOT substitute for evidence of actual infrastructure
  guarantees.
- New infrastructure adapters MUST pass shared semantic contract tests.
  In-memory implementations do not replace real integration tests.
- Critical end-to-end flows and async Server Component behavior MUST be tested
  at the appropriate integration or E2E level.
- Tenant-scoped features MUST include negative isolation tests. Recovery changes
  MUST include restoration and integrity tests in isolated environments.
- The approved baseline is Vitest, React Testing Library, Storybook, Playwright,
  Supabase CLI/Docker, pgTAP and dependency-cruiser. Accessibility checks use
  applicable tools such as axe-core. Further tools require demonstrated need.
- Tests SHOULD be colocated with implementation; cross-module suites, fixtures
  and SQL tests belong in dedicated test directories according to repository
  conventions.
- No arbitrary global coverage target is established here. Coverage MUST NOT
  replace verification of critical invariants or negative scenarios.

#### Test provenance, scope and assertion quality

- Each new or changed test MUST trace to a requirement, acceptance scenario,
  bug/regression, explicit clarification, documented contract or constitutional
  engineering invariant.
- Tests MUST verify observable production behavior or a documented data
  contract, not just fixtures, mocks or test setup.
- Negative tests MUST have a documented expectation; absence of current
  implementation alone does not establish a requirement.
- Review feedback changing product behavior MUST be recorded in an authoritative
  source or specification before corresponding acceptance tests are added.
- Prefer accessible roles, labels and user-facing queries. Translation
  fixtures MUST be asserted through observable UI output in component tests;
  dictionary completeness belongs to dedicated localization checks, not
  component tests.
- Assertions MUST NOT merely confirm constants, loop variables, fixture
  construction or mock setup guaranteed by the test itself.
- Test network behavior at the approved transport boundary; avoid indiscriminate
  global fetch mocks when a suitable boundary exists.
- Agents MUST NOT delete, skip or weaken tests to make CI pass. A low-risk
  change without independent testable behavior MAY require no new test, with
  applicable existing checks still required.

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
  than make HTTP calls to their own application. Client and external callers use
  approved API contracts.
- Hooks and screen orchestration MAY coordinate lifecycle and requests, but MUST
  NOT become the authoritative implementation of domain rules.
- The privileged server composition root MUST NOT be reachable from client
  bundles. Mark and enforce server-only boundaries where applicable.
- Automated architecture checks MUST prevent prohibited dependencies, cycles and
  imports across private module boundaries. Public interfaces MUST be
  environment-safe.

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
  queries and appropriate projections.
- Account for bundle size, storage, egress, runtime, database and CI
  consumption when selecting solutions.
- Cache MUST NOT be the source of truth. Cache keys and invalidation MUST
  preserve tenant, authorization and localization boundaries; invalidate after
  successful mutations and ensure required read-after-write behavior.
- Time-dependent values MUST be computed from authoritative state at the
  required time rather than treated as indefinitely valid cached results. Writes
  requiring current state MUST NOT trust stale cache.
- Additional infrastructure such as Redis or a dedicated worker requires a
  demonstrated need and approved decision.

### Security

- Client-side validation, hidden UI controls and knowledge of a URL are not
  security boundaries. Validate and authorize on the server for every entry
  path.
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
  access tests. Do not infer multi-collection management is an MVP requirement
  merely from the ownership model.

### Data Integrity and Persistence

- Durable data MUST survive deployments. Database and canonical media storage
  are authoritative; deployment filesystem, browser state and cache are not
  durable sources of truth.
- Schema changes MUST use versioned migrations. Destructive changes require
  explicit authorization, impact assessment and a verified recovery path. Do not
  silently discard existing records or historical versions.
- Related database writes, revision and audit records MUST be atomic when they
  form one business operation. Enforce referential integrity and approved
  domain invariants.
- Use optimistic concurrency control for concurrent editing and atomic writes
  for state-dependent resource consumption. Reject or resolve conflicts
  according to an approved contract rather than silently overwrite.
- Database and object storage do not share an ACID transaction. Use versioned
  immutable object keys, explicit lifecycle states, idempotent operations and
  safe reconciliation/cleanup as appropriate.
- Preserve canonical media required by revisions or backups. The approved
  canonical-file policy defines which accepted bytes are authoritative; restore
  MUST reproduce them without re-optimization.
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
  distinct approved capabilities; restoration from a selected backup may apply
  the required delta chain. Do not promise arbitrary point-in-time recovery.
- Verify completeness, dependencies, checksums (including SHA-256 for canonical
  media), schema/format compatibility and recoverability. A successful upload is
  not proof of recoverability.
- Every persistent functional module MUST define its ownership, backup
  representation, dependencies, restore behavior and compatibility
  implications.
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
  specification/implementation consistency through tests.
- Use standard HTTP semantics and RFC 9457 Problem Details with safe stable
  codes. Include request correlation where appropriate; do not expose stack
  traces or secrets.
- Use stable cursor pagination for scalable catalogs, optimistic locking and
  idempotency keys where required by the approved contract, and rate limits
  appropriate to the risk and resource budget.
- Background operations MUST return acceptance only after durable job
  acceptance; provide job identity/status according to the contract. Do not rely
  on work continuing after an HTTP response.
- Large media transfers SHOULD bypass application functions through a properly
  authorized storage flow when appropriate. Maintain authorization, metadata
  and consistency checks.
- API documentation and external access MUST follow the approved
  visibility/authentication policy. Public REST architecture does not imply
  public access.

### Design System and Accessibility

- Use the approved shadcn/ui, Base UI and Tailwind CSS 4 baseline with
  centralized semantic design tokens. An alternate UI library or styling engine
  requires explicit approval.
- Maintain three distinct levels: UI primitives, shared UI compositions,
  feature components. Reuse existing primitives and stories before creating new
  components.
- Prefer composition and intentional typed variants; avoid duplicated
  components, arbitrary token values and brittle selectors tied to undocumented
  internals.
- Project-owned shadcn/ui component changes MUST be centralized, maintain
  accessibility and be reviewed for upstream compatibility. Do not rewrite
  generated library conventions solely to conform cosmetically.
- Storybook is the component catalog and a verification surface; run it locally
  and in CI. Separate permanent hosting is not part of the initial approved
  setup.
- Public reusable components MUST document meaningful states and interactions;
  verify responsive behavior, keyboard access, focus, relevant loading/error/
  empty states, and light/dark themes. Drag and drop requires an accessible
  alternative when introduced.
- Keep client boundaries limited to interactive/client-required code. Never move
  privileged logic into a client component to simplify rendering.

### Internationalization

- Use the approved next-intl baseline for interface localization. User-facing
  messages, labels, accessibility text and errors MUST use translation
  resources; stable identifiers and domain logic remain language-independent.
- Organize resources by module and use locale-aware formatting and pluralization
  rather than concatenating translated fragments. Store canonical dates/numbers
  independently of locale; time zone is distinct from language.
- Interface locale and content locale MUST remain independent. Preserve a single
  character identity across translations; only explicitly localizable fields and
  language-specific media require variants.
- Locale-sensitive caching, queries, search and sorting MUST respect the
  applicable language and access scope. Define fallback behavior without
  silently replacing user content.
- Localized data and media MUST participate in history and recovery. CI MUST
  check required dictionary consistency; Storybook SHOULD exercise
  representative locales, long text and missing translations.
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
- Destructive operations MUST validate the target environment and fail closed on
  missing or ambiguous configuration. Test reset/restore MUST NOT target
  production or ordinary development data.
- GitHub Actions is the approved CI baseline and Vercel the deployment
  baseline. Test commands MUST remain locally executable and portable. CI
  configuration orchestrates rather than embeds application logic.
- Mandatory quality gates MUST pass before production deployment. Configure
  actual enforcement; do not assume automatic deployment waits for CI. Preview
  deployment MUST NOT inherit unsafe production data access.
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

### Specification Quality Gates

- Spec Kit specify and clarify workflows MUST perform Coverage and Provenance
  Gates; clarify MUST detect unsupported statements as well as ambiguity.
- Unsupported normative statements MUST be removed or returned for clarification;
  non-material assumptions MUST be labeled rather than silently promoted.
- Acceptance criteria from authoritative sources MUST be represented in
  requirements or scenarios.
- Scenarios SHOULD use Given → When → Then, with an explicit initial state,
  action and observable outcome. Separate independent permission, navigation,
  rendering and mutation outcomes where practical.
- Specifications MUST distinguish approved behavior, assumptions, open
  questions, engineering constraints and out-of-scope items.
- Material conflicts MUST remain unresolved until the owner or authorized source
  clarifies them. Agents MUST NOT mark a conflicting specification complete.

### Development Workflow

- `plan.md`, `research.md`, `data-model.md`, contracts and `tasks.md` MUST derive
  from an approved specification and MUST NOT silently expand product scope.
- Plans MUST identify applicable constitutional principles, risks, contracts,
  test strategy and data/environment implications before implementation.
- New product requirements discovered during planning or implementation MUST
  return to the specification/clarification workflow.
- Engineering decisions and implementation constraints MUST be distinguished
  from product requirements.
- A change is done only when the following applicable conditions are satisfied:
  - Approved specification and traceability gates are satisfied; no unresolved
    material conflict remains.
  - Implementation, contracts, migrations, documentation and mandatory tests
    are consistent and verified.
  - Typecheck, lint, formatting, architecture checks, tests and build pass as
    required by the repository.
  - Relevant UI states, accessibility, localization and Storybook stories are
    complete.
  - Tenant isolation, authorization, data integrity, cache invalidation and
    recovery impact have been addressed and tested where applicable.
  - No known blocking defects, regressions, dead code, debug artifacts or
    temporary security bypasses remain.
  - Significant decisions and migration/recovery implications are documented.
- Merge blockers include failing mandatory checks, unsupported requirements,
  known regressions, undocumented breaking changes, security or architecture
  violations, unresolved material source conflicts and defects that may corrupt
  or misinterpret data. An unavailable mandatory check is a blocker until
  resolved or covered by an explicitly approved exception under Governance. Do
  not report the change as fully verified.

### Engineering Decisions and Documentation

- Feature-specific decisions belong in `spec.md`, `plan.md` or `research.md`
  according to their nature.
- Significant decisions affecting behavior, architecture or future changes
  MUST be recorded before merge.
- ADRs SHOULD document long-lived or cross-module choices: architecture
  boundaries, technical patterns, major dependencies, breaking contracts,
  migrations, security/performance trade-offs and consequential alternatives.
- ADRs SHOULD record context, decision, alternatives, rationale, consequences
  and status. Routine local implementation details do not require ADRs.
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
  clarification, and update the affected artifacts before merge.
- `AGENTS.md` and generated Spec Kit instructions MUST NOT weaken this
  Constitution. Agents MUST NOT amend this Constitution to evade a task
  constraint.

### Repository Development Conventions

#### React and component style

- New project-owned React components MUST use function declarations with
  explicit return statements. Default exports SHOULD be used for page/route
  conventions and single primary feature components; named exports MAY be used
  for UI primitives, compound components and public module APIs where
  consistent with the approved library conventions.
- For project-owned components, destructure props in the function body by
  default. Preserve library and generated component conventions unless an
  intentional change is justified.
- Do not mutate props, React state or shared objects directly. Keep independent
  business rules outside large JSX blocks.

#### Effects policy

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

#### Imports and public exports

- Use the configured project alias for cross-module or deep imports; short local
  relative imports MAY be used. Avoid long parent-directory traversals.
- Modules expose only intentional public contracts. Do not export private
  layout, flow or implementation components for convenience.
- Do not mix server-only and client-only exports through a common barrel.
  Separate entry points (for example `index.server.ts`, `index.client.ts` and
  `index.types.ts`) MAY be used when necessary; no mandatory empty or
  speculative barrels.
- Type-only imports/exports SHOULD be explicit where needed to preserve runtime
  boundaries.

#### Boolean naming

- New boolean identifiers MUST use meaningful predicates `is`, `has`, `can` or
  `should`. Prefer positive names and avoid double negatives.
- For compound subjects, subject-first `is`/`has` names SHOULD follow the
  established convention (`submitButtonIsEnabled`, `orderFormHasErrors`); use
  natural predicate-first names for simple predicates (`isLoading`, `hasItems`).
  `can` and `should` remain predicate-first (`canSubmitOrder`, `shouldRetry`).
- Preserve external APIs and library naming conventions.

#### Formatting and comments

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
  approve amendments or feature-specific exceptions. Agents MAY propose
  amendments but MUST NOT adopt them autonomously.
- Amendments MUST be explicit, reviewed, versioned and dated, with rationale,
  affected sections, templates, checks, `AGENTS.md` and migration/follow-up
  implications recorded in a Sync Impact Report.
- Exceptions MUST identify scope, rationale, risks, compensating controls,
  approver and expiry or review condition. They MUST NOT silently weaken
  traceability, tenant isolation, security or data integrity. A change to a
  fundamental mandatory principle requires a formal amendment, not a local
  workaround.
- MAJOR: removal or incompatible redefinition of a fundamental principle.
  MINOR: new principle or substantive expansion. PATCH: clarification without
  a semantic change.
- The repository SHOULD hold the version-controlled `constitution.md` used by
  Spec Kit, with Notion maintained as its matching reference. If versions
  diverge, stop and reconcile with the owner rather than automatically choose
  or overwrite one copy.
- Ratification and repository installation are separate from preparation of the
  Notion document. Record the ratification date once adopted; do not inherit
  dates or unrelated follow-up items from the source project.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE) | **Last Amended**: 2026-11-30
