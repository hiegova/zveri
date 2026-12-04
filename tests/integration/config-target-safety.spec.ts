import assert from "node:assert/strict";
import test from "node:test";
import { assertSafeTarget } from "@/src/shared/config/target-guard";
import { parseServerConfig } from "@/src/shared/config/schema";

test("target safety applies to destructive commands", () => {
  for (const operation of ["reset", "seed", "restore"] as const) {
    assert.throws(() => assertSafeTarget("production", "production", operation));
  }
});

test("Preview configuration is rejected before a fallback can be selected", () => {
  assert.throws(
    () => parseServerConfig({ ZVERI_ENV: "preview", SUPABASE_URL: "https://preview.example.invalid", SUPABASE_SERVICE_ROLE_KEY: "not-used", SUPABASE_STORAGE_BUCKET: "character-poc" }),
    /Preview environment is disabled/,
  );
});
