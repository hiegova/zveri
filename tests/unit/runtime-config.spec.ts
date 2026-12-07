import assert from "node:assert/strict";
import test from "node:test";
import { resolveEnvironment } from "@/scripts/verify-environment";
import { parseEnvironment, parseServerConfig } from "@/src/shared/config/schema";

test("environment is explicit and invalid values fail closed", () => {
  assert.throws(() => parseEnvironment({}), /ZVERI_ENV/);
  assert.throws(() => parseEnvironment({ ZVERI_ENV: "staging" }), /ZVERI_ENV/);
  assert.throws(() => resolveEnvironment(undefined, {}), /ZVERI_ENV/);
  assert.equal(resolveEnvironment("development", {}), "development");
});

test("invalid environment and URL fail with configuration errors", () => {
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "staging", SUPABASE_URL: "not-url", SUPABASE_SERVICE_ROLE_KEY: "key", SUPABASE_STORAGE_BUCKET: "character-poc" }), /ZVERI_ENV/);
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "test", SUPABASE_URL: "not-url", SUPABASE_SERVICE_ROLE_KEY: "key", SUPABASE_STORAGE_BUCKET: "character-poc" }), /valid URL/);
  assert.throws(
    () => parseServerConfig({ ZVERI_ENV: "test", SUPABASE_URL: "postgresql://synthetic.invalid/db", SUPABASE_SERVICE_ROLE_KEY: "synthetic-key", SUPABASE_STORAGE_BUCKET: "character-poc" }),
    /HTTP or HTTPS/,
  );
});

test("Supabase URL accepts local HTTP and remote HTTPS endpoints", () => {
  assert.equal(
    parseServerConfig({ ZVERI_ENV: "development", SUPABASE_URL: "http://127.0.0.1:54321", SUPABASE_SERVICE_ROLE_KEY: "synthetic-key", SUPABASE_STORAGE_BUCKET: "character-poc" }).supabaseUrl.protocol,
    "http:",
  );
  assert.equal(
    parseServerConfig({ ZVERI_ENV: "test", SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "synthetic-key", SUPABASE_STORAGE_BUCKET: "character-poc" }).supabaseUrl.protocol,
    "https:",
  );
});

test("Preview configuration fails closed until an independent target exists", () => {
  assert.throws(
    () => parseServerConfig({ ZVERI_ENV: "preview", SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "key", SUPABASE_STORAGE_BUCKET: "character-poc" }),
    /Preview environment is disabled/,
  );
});
