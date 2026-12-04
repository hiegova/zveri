# WP-003 Evidence Record

Каждая operational claim должна содержать `source`, `capturedAt`, `scope`, `result`, redacted summary и bounded artifact reference. `not-run` и `blocked` не преобразуются в `pass`.

Пример безопасной записи:

```json
{
  "evidenceId": "environment-testing-seed",
  "source": "scripts/verify-environment.ts",
  "capturedAt": "2026-12-04T00:00:00.000Z",
  "scope": "local",
  "result": "blocked",
  "redactedSummary": "target guard denied: target_required"
}
```
