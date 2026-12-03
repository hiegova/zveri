import assert from "node:assert/strict";
import test from "node:test";
import { parseServerConfig } from "@/src/shared/config/schema";

test("invalid environment and URL fail with configuration errors", () => {
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "staging", SUPABASE_URL: "not-url", SUPABASE_SERVICE_ROLE_KEY: "key" }), /ZVERI_ENV/);
  assert.throws(() => parseServerConfig({ ZVERI_ENV: "test", SUPABASE_URL: "not-url", SUPABASE_SERVICE_ROLE_KEY: "key" }), /valid URL/);
});
