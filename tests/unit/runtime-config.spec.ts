import assert from "node:assert/strict";
import test from "node:test";
import { parseServerConfig } from "@/src/shared/config/schema";

test("invalid environment and URL fail with configuration errors", () => {
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "staging", SUPABASE_URL: "not-url", SUPABASE_SERVICE_ROLE_KEY: "key", SUPABASE_STORAGE_BUCKET: "character-poc" }), /ZVERI_ENV/);
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "test", SUPABASE_URL: "not-url", SUPABASE_SERVICE_ROLE_KEY: "key", SUPABASE_STORAGE_BUCKET: "character-poc" }), /valid URL/);
});

test("Preview configuration fails closed until an independent target exists", () => {
  assert.throws(
    () => parseServerConfig({ ZVERI_ENV: "preview", SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "key", SUPABASE_STORAGE_BUCKET: "character-poc" }),
    /Preview environment is disabled/,
  );
});
