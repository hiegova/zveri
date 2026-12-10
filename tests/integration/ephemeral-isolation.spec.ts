import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import test from "node:test";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
import { createEphemeralPlan } from "@/scripts/ephemeral-test";

const live = process.env.SUPABASE_E2E_ENABLED === "true";
const execFileAsync = promisify(execFile);

test("ephemeral CLI blocks before operations when ZVERI_ENV is absent", async () => {
  const inheritedEnvironment = { ...process.env };
  delete inheritedEnvironment.ZVERI_ENV;
  await assert.rejects(
    execFileAsync("npm", ["run", "ephemeral:plan", "--", "--execute"], {
      env: { ...inheritedEnvironment, ZVERI_TARGET: "synthetic-testing-target", ZVERI_EXPECTED_TARGET: undefined },
    }),
    (error: Error & { stdout?: string; stderr?: string }) => {
      const output = `${error.stdout ?? ""}\n${error.stderr ?? ""}`;
      assert.match(output, /"reasonCode":\s*"target_required"/);
      assert.doesNotMatch(output, /supabase start|docker exec/);
      return true;
    },
  );
});

test("ephemeral integration harness requires an explicitly enabled testing target", { skip: !live }, () => {
  const plan = createEphemeralPlan({
    runId: process.env.GITHUB_RUN_ID ?? "local",
    targetFingerprint: process.env.ZVERI_TARGET ?? "",
    expectedTargetFingerprint: process.env.ZVERI_EXPECTED_TARGET ?? "",
    environment: process.env.ZVERI_ENV,
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.targetGuard.decision, "allow");
  assert.match(readFileSync("supabase/fixtures/seed.sql", "utf8"), /WP-003 Workspace A/);
});
