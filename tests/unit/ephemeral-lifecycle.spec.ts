import assert from "node:assert/strict";
import test from "node:test";
import { createEphemeralPlan, executeEphemeralLifecycle } from "@/scripts/ephemeral-test";

test("ephemeral plan has a unique run namespace and safe target decision", () => {
  const plan = createEphemeralPlan({ runId: "run-1", targetFingerprint: "testing-target", fixtureVersion: "wp-003-v1" });
  assert.equal(plan.namespace, "wp003/wp-003-v1/run-1");
  assert.equal(plan.targetGuard.decision, "allow");
  assert.equal(plan.state, "provisioning");
});

test("ephemeral plan blocks when target identity is unavailable", () => {
  const plan = createEphemeralPlan({ runId: "run-2", targetFingerprint: "" , fixtureVersion: "wp-003-v1" });
  assert.equal(plan.state, "blocked");
  assert.equal(plan.targetGuard.decision, "deny");
});

test("ephemeral lifecycle cleans after successful commands", async () => {
  const commands: string[] = [];
  const plan = createEphemeralPlan({ runId: "run-3", targetFingerprint: "testing-target", fixtureVersion: "wp-003-v1" });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    commands.push(`${command} ${args.join(" ")}`);
  });
  assert.equal(result.state, "cleaned");
  assert.equal(result.cleanupResult, "cleaned");
  assert.deepEqual(commands, [
    "supabase start",
    "supabase db reset --local",
    "psql --host 127.0.0.1 --port 54322 --username postgres --dbname postgres --file supabase/fixtures/seed.sql",
    "supabase stop --no-backup",
  ]);
});

test("ephemeral lifecycle reports residual state when cleanup fails", async () => {
  const plan = createEphemeralPlan({ runId: "run-4", targetFingerprint: "testing-target", fixtureVersion: "wp-003-v1" });
  const result = await executeEphemeralLifecycle(plan, async (command) => {
    if (command === "supabase") throw new Error("runner unavailable");
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "residual");
});
