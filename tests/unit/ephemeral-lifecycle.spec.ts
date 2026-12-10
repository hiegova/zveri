import assert from "node:assert/strict";
import test from "node:test";
import { createEphemeralPlan, executeEphemeralLifecycle } from "@/scripts/ephemeral-test";

test("ephemeral plan has a unique run namespace and safe target decision", () => {
  const plan = createEphemeralPlan({
    runId: "run-1",
    targetFingerprint: "testing-target",
    expectedTargetFingerprint: "testing-target",
    environment: "testing",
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
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.state, "blocked");
  assert.equal(plan.targetGuard.reasonCode, "target_mismatch");
});

test("ephemeral plan allows an explicit testing target without an optional expected fingerprint", () => {
  const plan = createEphemeralPlan({
    runId: "run-optional-expected",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.targetGuard.decision, "allow");
  assert.equal(plan.state, "provisioning");
});

test("ephemeral plan blocks before side effects when testing environment is not explicit", () => {
  const plan = createEphemeralPlan({
    runId: "run-missing-environment",
    targetFingerprint: "synthetic-testing-target",
    environment: "",
    fixtureVersion: "wp-003-v1",
  });
  assert.equal(plan.targetGuard.reasonCode, "target_required");
  assert.equal(plan.state, "blocked");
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

test("ephemeral executor rechecks admission before honoring a forged provisioning state", async () => {
  const deniedPlan = createEphemeralPlan({
    runId: "run-forged-plan",
    targetFingerprint: "synthetic-development-target",
    expectedTargetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const commands: string[] = [];
  const result = await executeEphemeralLifecycle(
    { ...deniedPlan, state: "provisioning" },
    async (command) => {
      commands.push(command);
    },
    {
      target: { root: "/tmp/wp003-forged", projectId: "wp003-forged", apiPort: 54321, dbPort: 54322 },
      skipSmoke: true,
    },
  );
  assert.equal(result.state, "blocked");
  assert.equal(result.targetGuard.reasonCode, "target_mismatch");
  assert.deepEqual(commands, []);
});

test("ephemeral lifecycle cleans after successful commands", async () => {
  const commands: string[] = [];
  const plan = createEphemeralPlan({
    runId: "run-3",
    targetFingerprint: "testing-target",
    expectedTargetFingerprint: "testing-target",
    environment: "testing",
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
    environment: "testing",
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

test("ephemeral lifecycle cleans its partial stack before one bounded port-collision retry", async () => {
  const commands: string[] = [];
  let starts = 0;
  const plan = createEphemeralPlan({
    runId: "run-port-retry",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    commands.push(`${command} ${args.join(" ")}`);
    if (command === "supabase" && args[0] === "start" && starts++ === 0) {
      throw new Error("supabase exited with 1: port is already allocated");
    }
  }, { skipSmoke: true });

  assert.equal(result.state, "cleaned");
  assert.equal(result.cleanupResult, "cleaned");
  assert.equal(result.collisionRetryCount, 1);
  const startIndexes = commands.map((command, index) => command.startsWith("supabase start ") ? index : -1).filter((index) => index >= 0);
  const stopIndexes = commands.map((command, index) => command.startsWith("supabase stop ") ? index : -1).filter((index) => index >= 0);
  assert.equal(startIndexes.length, 2);
  assert.equal(stopIndexes.length, 2);
  assert.ok(stopIndexes[0] < startIndexes[1]);
  const firstProject = commands[startIndexes[0]]?.match(/--workdir ([^ ]+)/)?.[1];
  const secondProject = commands[startIndexes[1]]?.match(/--workdir ([^ ]+)/)?.[1];
  assert.notEqual(firstProject, secondProject);
});

test("ephemeral lifecycle cleans after a partial bootstrap failure", async () => {
  const commands: string[] = [];
  const plan = createEphemeralPlan({
    runId: "run-partial-bootstrap",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    commands.push(`${command} ${args.join(" ")}`);
    if (command === "docker") throw new Error("synthetic preflight failure");
  }, { skipSmoke: true });

  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "cleaned");
  assert.ok(commands.findIndex((command) => command.startsWith("supabase stop ")) > commands.findIndex((command) => command.startsWith("docker exec ")));
});

test("ephemeral smoke rejects an API address outside its owned local port", async () => {
  const commands: string[] = [];
  let requests = 0;
  const plan = createEphemeralPlan({
    runId: "run-smoke-address",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    commands.push(`${command} ${args.join(" ")}`);
    if (command === "supabase" && args[0] === "status") {
      return { stdout: 'API_URL="http://127.0.0.1:59999"\nSERVICE_ROLE_KEY="synthetic"\n', stderr: "" };
    }
  }, {
    target: { root: "/tmp/wp003-smoke-address", projectId: "wp003-smoke-address", apiPort: 54321, dbPort: 54322 },
    request: async () => {
      requests += 1;
      throw new Error("request should not run for an unverified address");
    },
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "cleaned");
  assert.match(result.error ?? "", /verified local address and port/);
  assert.equal(requests, 0);
  assert.ok(commands.at(-1)?.startsWith("supabase stop "));
});

test("ephemeral smoke redacts credentials from request errors", async () => {
  const secret = "synthetic-service-key";
  const plan = createEphemeralPlan({
    runId: "run-smoke-redaction",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    if (command === "supabase" && args[0] === "status") {
      return { stdout: `API_URL="http://127.0.0.1:54321"\nSERVICE_ROLE_KEY="${secret}"\n`, stderr: "" };
    }
  }, {
    target: { root: "/tmp/wp003-smoke-redaction", projectId: "wp003-smoke-redaction", apiPort: 54321, dbPort: 54322 },
    request: async () => {
      throw new Error(`synthetic request failed with ${secret}`);
    },
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "cleaned");
  assert.doesNotMatch(result.error ?? "", new RegExp(secret));
  assert.match(result.error ?? "", /\[redacted\]/);
});

test("ephemeral smoke cancellation aborts the request and cannot become success", async () => {
  const commands: string[] = [];
  const plan = createEphemeralPlan({
    runId: "run-smoke-cancel",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    commands.push(`${command} ${args.join(" ")}`);
    if (command === "supabase" && args[0] === "status") {
      return { stdout: 'API_URL="http://127.0.0.1:54321"\nSERVICE_ROLE_KEY="synthetic"\n', stderr: "" };
    }
  }, {
    target: { root: "/tmp/wp003-smoke-cancel", projectId: "wp003-smoke-cancel", apiPort: 54321, dbPort: 54322 },
    request: async (_input, init) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason ?? new Error("aborted")), { once: true });
      setImmediate(() => process.emit("SIGTERM"));
    }),
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "cleaned");
  assert.equal(result.smokeResult, undefined);
  assert.match(result.error ?? "", /interrupted by SIGTERM/);
  assert.ok(commands.at(-1)?.startsWith("supabase stop "));
});

test("ephemeral smoke times out a request and reports residual rather than success", async () => {
  const plan = createEphemeralPlan({
    runId: "run-smoke-timeout",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    if (command === "supabase" && args[0] === "status") {
      return { stdout: 'API_URL="http://127.0.0.1:54321"\nSERVICE_ROLE_KEY="synthetic"\n', stderr: "" };
    }
  }, {
    target: { root: "/tmp/wp003-smoke-timeout", projectId: "wp003-smoke-timeout", apiPort: 54321, dbPort: 54322 },
    request: async (_input, init) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason ?? new Error("aborted")), { once: true });
    }),
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "cleaned");
  assert.equal(result.smokeResult, undefined);
  assert.match(result.error ?? "", /timed out after 5000ms/);
});

test("ephemeral lifecycle does not report success when cancellation arrives during cleanup", async () => {
  const plan = createEphemeralPlan({
    runId: "run-cleanup-cancel",
    targetFingerprint: "synthetic-testing-target",
    environment: "testing",
    fixtureVersion: "wp-003-v1",
  });
  const result = await executeEphemeralLifecycle(plan, async (command, args) => {
    if (command === "supabase" && args[0] === "stop") {
      process.emit("SIGINT");
    }
  }, {
    target: { root: "/tmp/wp003-cleanup-cancel", projectId: "wp003-cleanup-cancel", apiPort: 54321, dbPort: 54322 },
    skipSmoke: true,
  });
  assert.equal(result.state, "residual");
  assert.equal(result.cleanupResult, "cleaned");
  assert.match(result.error ?? "", /interrupted by SIGINT/);
});
