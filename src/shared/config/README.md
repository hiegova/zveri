# Configuration boundaries

`index.server.ts` и `index.ts` доступны только server/CLI entry points и читают `process.env` через typed parsers. `index.client.ts` экспортирует только allowlisted public values; service-role key, PostgreSQL URL и target identity туда не попадают.

CLI scripts вызывают `getCliConfig()` после `loadEnvConfig()`. Для destructive operations вызывается `assertSafeTarget()` до обращения к базе или storage.

Канонические имена, target identity и namespace rules описаны в `docs/verification/wp-002-runtime-config.md`. Auth Provider, tenant membership и RLS не входят в этот configuration contract.
