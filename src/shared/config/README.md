# Configuration boundaries

`index.server.ts` и `index.ts` доступны только server/CLI entry points и читают `process.env` через typed parsers. `index.client.ts` экспортирует только allowlisted public values; service-role key, PostgreSQL URL и target identity туда не попадают.

CLI scripts вызывают `getCliConfig()` после `loadEnvConfig()`. Для destructive operations вызывается `assertSafeTarget()` до обращения к базе или storage.
