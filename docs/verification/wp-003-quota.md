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

## Provider source ledger

| Provider | Source | Checked | Status |
|---|---|---|---|
| Vercel | https://vercel.com/docs/plans/hobby, https://vercel.com/docs/limits | 2026-12-04 | source captured; live account usage not-run |
| Supabase | https://supabase.com/docs/guides/platform/billing-on-supabase, https://supabase.com/docs/guides/storage/serving/bandwidth, https://supabase.com/docs/guides/platform/database-size | 2026-12-04 | source captured; live account usage not-run |
| GitHub Actions | https://docs.github.com/en/billing/concepts/product-billing/github-actions | 2026-12-04 | source captured; live account usage not-run |

Коммерческая эксплуатация не утверждена; Vercel Hobby не используется как разрешение на commercial launch.
