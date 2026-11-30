import { readFile } from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { Client } from "pg";

loadEnvConfig(process.cwd());

const connectionString = process.env.POSTGRES_URL_NON_POOLING;

if (!connectionString) {
  throw new Error("POSTGRES_URL_NON_POOLING is missing.");
}

const connectionUrl = new URL(connectionString);
connectionUrl.searchParams.delete("sslmode");
connectionUrl.searchParams.delete("uselibpqcompat");

async function main() {
  const client = new Client({
    connectionString: connectionUrl.toString(),
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query(await readFile("supabase/schema.sql", "utf8"));
    console.log("Supabase PoC schema applied successfully.");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
