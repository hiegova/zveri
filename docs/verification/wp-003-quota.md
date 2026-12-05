# WP-003 Quota and cost verification

## Approved policy

| Usage | Action |
|---:|---|
| `<70%` | no quota action |
| `>=70%` | warning |
| `>=85%` | owner review |
| `>=95%` | block non-essential spend/actions |

Paid overage не включается автоматически. Mandatory security, isolation, recovery и dependency checks продолжаются при любом threshold.

Dry-run decision matrix: `69.99` → no action; `70` → warning; `85` → owner review; `95` and `100+` → block non-essential actions. `scripts/verify-environment.ts --usage-percent` evaluates this matrix without enabling paid resources. Owner, measurement window и residual limitations должны быть добавлены оператором при provider usage review; текущие live usage values не запрашивались.

| Provider/resource | Owner | Measurement window | Observed usage | Result |
|---|---|---|---:|---|
| Vercel/Supabase/GitHub Actions | project owner | not-run | not-run | `not-run` |

## Public plan baseline (not account inventory)

Публичные условия проверены 2026-12-04. Они не подтверждают выбранный plan или фактическое usage конкретного аккаунта.

| Provider | Public baseline | Relevant limits/cost controls | Account-specific state |
|---|---|---|---|
| Vercel | Hobby `$0/mo`; Pro `$20/mo` | Hobby is for personal/non-commercial use and is capped; public plan data lists 4 active CPU-hours/month, 1M function invocations/month and 100 GB fast data transfer. Pro includes `$20` usage credit. | **not available**: Vercel CLI is not installed and no authorized Vercel session was available |
| Supabase | Free `$0/mo`; Pro from `$25/mo` | Free: 2 active projects, 500 MB database/project, 5 GB egress, 1 GB file storage, 50k MAU and pause after 1 week inactivity; Free Storage max file upload is 50 MB. Pro: 8 GB disk/project, 250 GB egress, 100 GB file storage and daily backups with 7-day retention. | **not available**: Supabase CLI requires `supabase login`/`SUPABASE_ACCESS_TOKEN`; no authorized session was available |
| GitHub Actions | Plan-dependent included compute usage | GitHub Free public documentation lists 500 MB artifact storage, `$12` included compute usage/month and 10 GB cache/repository; additional usage may be billed according to account/payment settings. | **not available**: no GitHub billing/account connector in the current session |

Sources: [Vercel pricing](https://vercel.com/pricing), [Vercel Hobby limits](https://vercel.com/docs/plans/hobby), [Supabase pricing](https://supabase.com/pricing), [Supabase billing](https://supabase.com/docs/guides/platform/billing-on-supabase), [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

## Provider source ledger

| Provider | Source | Checked | Status |
|---|---|---|---|
| Vercel | https://vercel.com/pricing, https://vercel.com/docs/plans/hobby, https://vercel.com/docs/limits | 2026-12-04 | public baseline captured; live account usage not-run; CLI/session unavailable |
| Supabase | https://supabase.com/pricing, https://supabase.com/docs/guides/platform/billing-on-supabase, https://supabase.com/docs/guides/storage/serving/bandwidth, https://supabase.com/docs/guides/platform/database-size | 2026-12-04 | public baseline captured; live account usage not-run; access token/session unavailable |
| GitHub Actions | https://docs.github.com/en/billing/concepts/product-billing/github-actions | 2026-12-04 | public baseline captured; live account usage not-run; account connector unavailable |

Коммерческая эксплуатация не утверждена; Vercel Hobby не используется как разрешение на commercial launch.
