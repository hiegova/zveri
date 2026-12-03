# Architecture verification

Command: `npm run check:architecture`

Result on 2026-12-02: PASS. The check rejects framework imports from `domain`/`application` files and shared imports from `app`. Negative fixtures document prohibited edges; fixtures are not imported into production.
