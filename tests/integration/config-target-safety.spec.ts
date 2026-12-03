import assert from "node:assert/strict";
import test from "node:test";
import { assertSafeTarget } from "@/src/shared/config/target-guard";

test("target safety applies to destructive commands", () => {
  for (const operation of ["reset", "seed", "restore"] as const) {
    assert.throws(() => assertSafeTarget("production", "production", operation));
  }
});
