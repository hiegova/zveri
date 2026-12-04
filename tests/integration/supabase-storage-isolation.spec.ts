import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const live = process.env.SUPABASE_E2E_ENABLED === "true";

test("live Storage isolation harness is explicit about its prerequisite", { skip: !live }, () => {
  assert.equal(process.env.ZVERI_ENV, "testing");
  assert.ok(process.env.ZVERI_TARGET);
  assert.match(readFileSync("supabase/tests/storage-isolation.sql", "utf8"), /protected_bucket_is_private/);
});
