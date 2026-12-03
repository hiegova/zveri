# Migration verification

Versioned migration files and replay-aware runner are present. Static SQL review confirms Workspace ownership columns, unique assignment constraints, composite ownership FKs, RLS enablement and fail-closed legacy mapping. Real disposable PostgreSQL/RLS execution: `NOT RUN` in this environment because no isolated target credentials were provided.
