import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadEnvConfig } from "@next/env";
import { Client } from "pg";
import { createCliComposition } from "@/src/composition/cli";
import { assertTargetGuard } from "@/src/shared/config/target-guard";

loadEnvConfig(process.cwd());

export async function applyMigrations(client: Client, directory = "supabase/migrations") {
  await client.query(`
    create table if not exists public.schema_migrations (
      version text primary key,
      applied_at timestamptz not null default now()
    )
  `);
  const files = (await readdir(directory)).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    const applied = await client.query<{ version: string }>("select version from public.schema_migrations where version = $1", [file]);
    if (applied.rowCount) {
      console.log(`Skipped ${file}`);
      continue;
    }
    await client.query("BEGIN");
    try {
      await client.query(await readFile(join(directory, file), "utf8"));
      await client.query("insert into public.schema_migrations (version) values ($1)", [file]);
      await client.query("COMMIT");
      console.log(`Applied ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
}

async function main() {
  const config = createCliComposition();
  assertTargetGuard({
    operation: "migration",
    requestedEnvironment: config.environment,
    expectedTargetFingerprint: config.expectedTargetFingerprint,
    observedTargetFingerprint: config.target,
  });
  const connectionUrl = new URL(config.postgresUrlNonPooling);
  connectionUrl.searchParams.delete("sslmode");
  connectionUrl.searchParams.delete("uselibpqcompat");
  const client = new Client({
    connectionString: connectionUrl.toString(),
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    if (config.legacyWorkspaceId && config.legacyIdentitySubject) {
      await client.query("select set_config($1, $2, false)", ["zveri.legacy_workspace_id", config.legacyWorkspaceId]);
      await client.query("select set_config($1, $2, false)", ["zveri.legacy_identity_subject", config.legacyIdentitySubject]);
    }
    await applyMigrations(client);
    console.log("Versioned Supabase migrations applied successfully.");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
