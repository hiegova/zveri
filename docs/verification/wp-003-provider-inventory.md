# WP-003 Provider Inventory

**Дата:** 2026-12-04  
**Mode:** read-only; no production, billing, credential or data mutation.

## Access result

| Provider | Attempt | Result |
|---|---|---|
| Supabase | `npx --yes supabase projects list` | blocked: CLI reports `AccessTokenRequiredError`; no `SUPABASE_ACCESS_TOKEN` in shell |
| Vercel | `vercel whoami`, `vercel projects ls` | blocked: Vercel CLI is not installed; no authorized Vercel browser session in Orca |
| GitHub Actions | billing/account API or session | not available in the current MCP/browser session |
| Public plan sources | official pricing/billing pages | pass as public baseline only; not account-specific inventory |

No secret values were printed or persisted. Orca contained only the local repository tab; no Vercel or Supabase authenticated tab was available.

## Repository-side provider configuration

| Area | Observed configuration | Architecture assessment |
|---|---|---|
| Local Supabase CLI | `supabase/config.toml`, `project_id = "zveri"`, API `54321`, DB `54322`, seed enabled, storage enabled | aligned with local-only ephemeral strategy; not a cloud project identity |
| Local fixtures | `supabase/fixtures/seed.sql`, fixture version `wp-003-v1` | synthetic/bounded; no production data claim |
| Local Storage constraint | `file_size_limit = "50MiB"` | matches the public Supabase Free max-file baseline; provider account setting remains unverified |
| Bucket | application contract requires private `character-poc` | live bucket privacy/identity not verified without Supabase access |
| Vercel project config | no `vercel.json` or `.vercel` project metadata found | Marketplace linkage and project identity remain unverified |
| Runtime env contract | `.env.example` contains canonical ZV-22 names | contract is prepared; `.env.local` contains legacy/local names and was not modified |
| Deployment workflows | ephemeral workflow is disabled unless `SUPABASE_EPHEMERAL_ENABLED` and `SUPABASE_EPHEMERAL_EXECUTE` are explicitly set | no cloud target is created automatically |

## Account-specific fields still unknown

- Vercel team/project identity and Marketplace integration source.
- Vercel plan, current build/runtime/deployment usage and spend controls.
- Supabase organization/project reference, region, plan, database/storage/egress usage, pause state and billing controls.
- Live Storage bucket existence, `public=false`, size/type restrictions and Auth linkage.
- Actual Vercel/GitHub Actions environment variables and rotation state. Only names were inspected locally; values were not read.

## Access required to complete inventory

Provide one of the following, without sending secret values in chat:

1. A temporary/read-only Supabase access token through the approved secret mechanism, or an authorized Supabase browser session; and
2. An authorized Vercel browser session or read-only Vercel token with team/project scope; and
3. Read-only GitHub repository billing/Actions usage access, if current GitHub quota usage is required.

After access is available, the inventory can record project references, regions, plans, usage, bucket privacy and environment-variable presence as redacted metadata only.

## Exact owner capture checklist (no tokens)

The owner may provide screenshots or redacted field notes from the following sections. Screenshots must show the relevant account/project/team context and timestamp, but must redact tokens, passwords, JWTs, connection strings, secret values, email addresses where not needed, and billing payment details.

### Supabase Dashboard

| Cabinet section | Required evidence | Redaction rule |
|---|---|---|
| Organization / Account → Billing or Subscription | organization name/ID (opaque), plan, billing status, spend/usage controls, pause policy | redact payment method, invoices, tax and personal billing data |
| Organization → Projects | project name, project ref (opaque), region, status, plan/compute tier | do not expose connection strings or access tokens |
| Project Settings → General | project ref, region, database host identity and project status | redact database password and URLs containing credentials |
| Project Settings → Database | database size/usage, compute/add-on state, connection pooling mode if shown | redact passwords, pooler credentials and full connection strings |
| Storage → Buckets | bucket `character-poc`, `public=false`, file-size limit, MIME/type restrictions if shown | redact object names or user data if any; no object download |
| Project Settings → API | presence of URL, publishable/anon key slot and service/secret key slot; never the values | capture labels/status only; fully redact key values |
| Authentication → Providers / Configuration | configured Auth provider/linkage and enabled state | do not capture client secrets or signing keys; provider decision remains WP-004 |

### Vercel Dashboard

| Cabinet section | Required evidence | Redaction rule |
|---|---|---|
| Team / Account Settings → Billing | team plan, billing status, spend limit/overage setting | redact payment method, invoices and personal billing data |
| Team / Account Settings → Usage | current period build, function/runtime, bandwidth/egress and spend usage | redact unrelated projects and personal identifiers |
| Project → Settings → General | team/project identity, project ID, production branch, framework/build configuration source | do not expose deployment tokens |
| Project → Settings → Integrations | Supabase Marketplace integration, connected resource identity, connection status | redact credentials and unrelated integrations |
| Project → Settings → Environment Variables | variable names and environment scope (Development/Preview/Production); confirm required names exist | values must remain fully hidden; no token creation or rotation |
| Project → Deployments / Settings → Domains | production domain and deployment target mapping, if needed for architecture comparison | redact unrelated domains and preview URLs if sensitive |

### GitHub

| Cabinet section | Required evidence | Redaction rule |
|---|---|---|
| Repository → Settings → Environments | environment names, protection rules, required reviewers, deployment branch restrictions | do not reveal environment secret values |
| Repository → Settings → Secrets and variables → Actions | names and scope of repository/environment variables and secrets; confirm required slots exist | capture names/status only; never values |
| Repository → Actions → Usage / Billing and plans → Actions | included minutes, current usage, artifact/cache usage and retention controls | redact unrelated repositories and payment details |
| Repository → Actions → Workflows | enabled/disabled state of WP-003 workflows and recent run result/commit | no secret-bearing logs or artifacts |
| Organization → Settings → Billing and plans (if organization-owned) | plan, Actions allowance, overage/approval controls | redact payment and personal data |

The owner should send the screenshots through the approved private channel or provide the redacted field values. Permanent access tokens are not required for this inventory and should not be created for this step.
