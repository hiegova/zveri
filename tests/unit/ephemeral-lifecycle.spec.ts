import assert from "node:assert/strict";
import test from "node:test";
import { createEphemeralPlan, executeEphemeralLifecycle } from "@/scripts/ephemeral-test";

test("ephemeral plan has a unique run namespace and safe target decision", () => {
  const plan = createEphemeralPlan({
    runId: "run-1",
    targetFingerprint: "testing-target",
    expectedTargetFingerprint: "testing-target",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.namespace, "wp003/wp-003-v1/run-1");
  assert.equal(plan.targetGuard.decision, "allow");
  assert.equal(plan.state, "provisioning");
});

test("ephemeral plan blocks when target identity is unavailable", () => {
  const plan = createEphemeralPlan({ runId: "run-2", targetFingerprint: "", fixtureVersion: "wp-003-v1" });
  assert.equal(plan.state, "blocked");
  assert.equal(plan.targetGuard.decision, "deny");
});

test("ephemeral plan blocks when observed target differs from the expected target", () => {
  const plan = createEphemeralPlan({
    runId: "run-mismatch",
    targetFingerprint: "development-target",
    expectedTargetFingerprint: "testing-target",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.state, "blocked");
  assert.equal(plan.targetGuard.reasonCode, "target_mismatch");
});

test("ephemeral plan blocks non-testing environments", () => {
  const plan = createEphemeralPlan({
    runId: "run-development",
    targetFingerprint: "development-target",
    expectedTargetFingerprint: "development-target",
    environment: "development",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.state, "blocked");
  assert.equal(plan.targetGuard.decision, "deny");
});

test("ephemeral lifecycle cleans after successful commands", async () => {
  const commands: string[] = [];
  const plan = createEphemeralPlan({
    runId: "run-3",
    targetFingerprint: "testing-target",
    expectedTargetFingerprint: "testing-target",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    commands.push(`${command} ${args.join(" ")}`);
  }, {
    target: { root: "/tmp/wp003-run-3", projectId: "wp003-run-3", apiPort: 54321, dbPort: 54322 },
    skipSmoke: true,
  });
  assert.equal(result.state, "cleaned");
  assert.equal(result.cleanupResult, "cleaned");
  assert.match(commands[0] ?? "", /^supabase start .*--exclude studio,mailpit,vector,logflare,edge-runtime/);
  assert.match(commands[1] ?? "", /^docker exec supabase_db_wp003-run-3 psql /);
  assert.match(commands[1] ?? "", /character-poc/);
  assert.match(commands[2] ?? "", /^supabase db push --include-seed/);
  assert.match(commands[3] ?? "", /^supabase stop --project-id wp003-run-3 --no-backup/);
});

test("ephemeral lifecycle reports residual state when cleanup fails", async () => {
  const plan = createEphemeralPlan({
    runId: "run-4",
    targetFingerprint: "testing-target",
    expectedTargetFingerprint: "testing-target",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command) => {
    if (command === "supabase") throw new Error("runner unavailable");
  }, {
    target: { root: "/tmp/wp003-run-4", projectId: "wp003-run-4", apiPort: 54323, dbPort: 54324 },
    skipSmoke: true,
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "residual");
});
