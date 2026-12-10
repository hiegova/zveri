import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createEphemeralPlan } from "@/scripts/ephemeral-test";

const live = process.env.SUPABASE_E2E_ENABLED === "true";

test("ephemeral integration harness requires an explicitly enabled testing target", { skip: !live }, () => {
  const plan = createEphemeralPlan({
    runId: process.env.GITHUB_RUN_ID ?? "local",
    targetFingerprint: process.env.ZVERI_TARGET ?? "",
    expectedTargetFingerprint: process.env.ZVERI_EXPECTED_TARGET ?? "",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.targetGuard.decision, "allow");
  assert.match(readFileSync("supabase/fixtures/seed.sql", "utf8"), /WP-003 Workspace A/);
});
