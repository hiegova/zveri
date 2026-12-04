# Synthetic fixtures for Ephemeral Testing

Эти fixtures предназначены только для local Supabase CLI/Docker и disposable CI targets. Они не содержат production credentials, реальные пользовательские данные или реальные media files.

`manifest.json` задаёт стабильную версию fixture и два изолированных Workspaces. `seed.sql` применяет только synthetic rows и проверяет target guard на уровне вызывающего runner.

Перед `reset`, `seed` или destructive migration runner MUST получить явный target fingerprint и сравнить его с expected fingerprint. При отсутствии Supabase CLI fixture check фиксируется как `not-run`, а не как успешный результат.
