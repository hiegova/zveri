import assert from "node:assert/strict";
import test from "node:test";
import { parseCliConfig, parseServerConfig } from "@/src/shared/config/schema";
import { assertSafeTarget } from "@/src/shared/config/target-guard";

const base = {
  ZVERI_ENV: "test",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "secret",
  ZVERI_TARGET: "test-db",
  POSTGRES_URL_NON_POOLING: "postgres://example",
};

test("server config fails closed when a secret is absent", () => {
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "test", SUPABASE_URL: base.SUPABASE_URL }), /SUPABASE_SERVICE_ROLE_KEY/);
});

test("CLI config parses typed environment and target", () => {
  const config = parseCliConfig(base);
  assert.equal(config.environment, "test");
  assert.equal(config.target, "test-db");
});

test("production destructive operations are rejected", () => {
  assert.throws(() => assertSafeTarget("production", "prod", "restore"), /not allowed/);
  assert.doesNotThrow(() => assertSafeTarget("production", "prod", "migration"));
});
