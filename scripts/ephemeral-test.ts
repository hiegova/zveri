import { evaluateTargetGuard } from "@/src/shared/config/target-guard";
import { spawn } from "node:child_process";

export type EphemeralPlan = {
  runId: string;
  targetFingerprint: string;
  fixtureVersion: string;
  namespace: string;
  targetGuard: ReturnType<typeof evaluateTargetGuard>;
  state: "provisioning" | "blocked";
};

export type EphemeralExecutionResult = Omit<EphemeralPlan, "state"> & {
  state: "blocked" | "ready" | "cleaned" | "residual" | "failed";
  cleanupResult: "not-attempted" | "cleaned" | "residual";
  error?: string;
};

export function createEphemeralPlan(input: { runId: string; targetFingerprint: string; fixtureVersion: string }): EphemeralPlan {
  const namespace = `wp003/${input.fixtureVersion}/${input.runId}`;
  const targetGuard = evaluateTargetGuard({
    operation: "seed",
    requestedEnvironment: "testing",
    expectedTargetFingerprint: input.targetFingerprint,
    observedTargetFingerprint: input.targetFingerprint,
  });
  return {
    runId: input.runId,
    targetFingerprint: input.targetFingerprint,
    fixtureVersion: input.fixtureVersion,
    namespace,
    targetGuard,
    state: targetGuard.decision === "allow" ? "provisioning" : "blocked",
  };
}

export async function executeEphemeralLifecycle(
  plan: EphemeralPlan,
  runCommand: (command: string, args: string[]) => Promise<void>,
): Promise<EphemeralExecutionResult> {
  if (plan.state === "blocked") {
    return { ...plan, state: "blocked", cleanupResult: "not-attempted" };
  }

  try {
    await runCommand("supabase", ["start"]);
    await runCommand("supabase", ["db", "reset", "--local"]);
    await runCommand("psql", ["--host", "127.0.0.1", "--port", "54322", "--username", "postgres", "--dbname", "postgres", "--file", "supabase/fixtures/seed.sql"]);
    await runCommand("supabase", ["stop", "--no-backup"]);
    return { ...plan, state: "cleaned", cleanupResult: "cleaned" };
  } catch (error) {
    try {
      await runCommand("supabase", ["stop", "--no-backup"]);
      return { ...plan, state: "residual", cleanupResult: "cleaned", error: error instanceof Error ? error.message : "ephemeral command failed" };
    } catch (cleanupError) {
      return {
        ...plan,
        state: "residual",
        cleanupResult: "residual",
        error: cleanupError instanceof Error ? cleanupError.message : "ephemeral cleanup failed",
      };
    }
  }
}

function runCommand(command: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", env: process.env });
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const runId = process.env.GITHUB_RUN_ID ?? `local-${Date.now()}`;
  const targetFingerprint = process.env.ZVERI_TARGET ?? "";
  const plan = createEphemeralPlan({ runId, targetFingerprint, fixtureVersion: "wp-003-v1" });
  if (process.argv.includes("--execute")) {
    executeEphemeralLifecycle(plan, runCommand).then((result) => {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      process.exitCode = result.state === "cleaned" ? 0 : 1;
    });
  } else {
    process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
    process.exitCode = plan.state === "provisioning" ? 0 : 1;
  }
}
