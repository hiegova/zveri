import assert from "node:assert/strict";
import test from "node:test";
import { parseCliConfig, parseServerConfig } from "@/src/shared/config/schema";
import { assertSafeTarget } from "@/src/shared/config/target-guard";

const base = {
  ZVERI_ENV: "test",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "secret",
  SUPABASE_STORAGE_BUCKET: "character-poc",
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
  assert.equal(config.storageBucket, "character-poc");
});

test("server config parses non-secret provider identity and domain setting points", () => {
  const config = parseServerConfig({
    ZVERI_ENV: "development",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "secret",
    SUPABASE_STORAGE_BUCKET: "character-poc",
    SUPABASE_PROJECT_REF: "project-ref",
    SUPABASE_REGION: "eu-central-1",
    SUPABASE_AUTH_REF: "auth-ref",
    ZVERI_MAX_UPLOAD_BYTES: "1048576",
    ZVERI_MAX_PAGE_SIZE: "100",
  });
  assert.deepEqual(config.domainLimits, { maxUploadBytes: 1048576, maxPageSize: 100 });
  assert.deepEqual(
    {
      project: config.supabaseProjectRef,
      region: config.supabaseRegion,
      auth: config.supabaseAuthRef,
    },
    { project: "project-ref", region: "eu-central-1", auth: "auth-ref" },
  );
});

test("unsafe provider identifiers and invalid domain limits fail closed", () => {
  assert.throws(
    () => parseServerConfig({ ...base, SUPABASE_STORAGE_BUCKET: "bucket/path" }),
    /safe identifier/,
  );
  assert.throws(
    () => parseServerConfig({ ...base, ZVERI_MAX_PAGE_SIZE: "not-a-number" }),
    /positive integer/,
  );
});

test("production destructive operations are rejected", () => {
  assert.throws(() => assertSafeTarget("production", "prod", "restore"), /not allowed/);
  assert.doesNotThrow(() => assertSafeTarget("production", "prod", "migration"));
});
