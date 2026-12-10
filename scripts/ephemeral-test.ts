import { randomBytes } from "node:crypto";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { evaluateTargetGuard } from "@/src/shared/config/target-guard";

const FIXTURE_VERSION = "wp-003-v1";
const STORAGE_BUCKET = "character-poc";
const STORAGE_FILE_SIZE_LIMIT = 50 * 1024 * 1024;
const SUPABASE_CLI_PACKAGE = process.env.SUPABASE_CLI_PACKAGE?.trim() || "supabase@3.5.0";
const SUPABASE_EXCLUDES = ["studio", "mailpit", "vector", "logflare", "edge-runtime"];
const RESERVED_PORTS = new Set<number>();

const PREPARE_BUCKET_SQL = `
do $$
declare
  existing_public boolean;
begin
  select public
    into existing_public
    from storage.buckets
   where id = '${STORAGE_BUCKET}';

  if existing_public is true then
    raise exception 'Existing ${STORAGE_BUCKET} bucket is public; stop without changing it';
  end if;

  insert into storage.buckets (id, name, public, file_size_limit)
  values ('${STORAGE_BUCKET}', '${STORAGE_BUCKET}', false, ${STORAGE_FILE_SIZE_LIMIT})
  on conflict (id) do nothing;

  if not exists (
    select 1
      from storage.buckets
     where id = '${STORAGE_BUCKET}'
       and name = '${STORAGE_BUCKET}'
       and public = false
       and file_size_limit = ${STORAGE_FILE_SIZE_LIMIT}
  ) then
    raise exception 'Existing ${STORAGE_BUCKET} bucket is not the expected private 50 MiB bucket';
  end if;
end $$;
`;

export type EphemeralPlan = {
  runId: string;
  targetFingerprint: string;
  expectedTargetFingerprint: string;
  fixtureVersion: string;
  namespace: string;
  targetGuard: ReturnType<typeof evaluateTargetGuard>;
  state: "provisioning" | "blocked";
};

export type EphemeralTarget = {
  root: string;
  configPath?: string;
  projectId: string;
  apiPort: number;
  dbPort: number;
};

type CommandOptions = { quiet?: boolean };
type CommandResult = { stdout: string; stderr: string };
type CommandRunner = (
  command: string,
  args: string[],
  options?: CommandOptions,
) => Promise<CommandResult | void>;
type HttpRequester = (input: string, init?: RequestInit) => Promise<Response>;

export type EphemeralExecutionResult = Omit<EphemeralPlan, "state"> & {
  state: "blocked" | "ready" | "cleaned" | "residual" | "failed";
  cleanupResult: "not-attempted" | "cleaned" | "residual";
  targetProjectId?: string;
  smokeResult?: "passed";
  error?: string;
};

export function createEphemeralPlan(input: {
  runId: string;
  targetFingerprint: string;
  expectedTargetFingerprint?: string;
  environment?: string;
  fixtureVersion: string;
}): EphemeralPlan {
  const expectedTargetFingerprint = input.expectedTargetFingerprint?.trim() ?? process.env.ZVERI_EXPECTED_TARGET?.trim() ?? "";
  const targetFingerprint = input.targetFingerprint.trim();
  const requestedEnvironment = input.environment?.trim() ?? process.env.ZVERI_ENV?.trim() ?? "testing";
  const targetGuard = requestedEnvironment === "testing" && expectedTargetFingerprint
    ? evaluateTargetGuard({
        operation: "seed",
        requestedEnvironment: "testing",
        expectedTargetFingerprint,
        observedTargetFingerprint: targetFingerprint,
      })
    : evaluateTargetGuard({
        operation: "seed",
        requestedEnvironment: "testing",
        observedTargetFingerprint: "",
      });

  return {
    runId: input.runId,
    targetFingerprint,
    expectedTargetFingerprint,
    fixtureVersion: input.fixtureVersion,
    namespace: `wp003/${input.fixtureVersion}/${input.runId}`,
    targetGuard,
    state: targetGuard.decision === "allow" ? "provisioning" : "blocked",
  };
}

function safeProjectId(runId: string): string {
  const readable = runId.replace(/[^a-zA-Z0-9_-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 20) || "run";
  return `zv27-${readable}-${randomBytes(6).toString("hex")}`.slice(0, 63);
}

async function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : undefined;
      server.close((error) => {
        if (error || !port || RESERVED_PORTS.has(port)) {
          reject(error ?? new Error("Could not allocate a free local port."));
          return;
        }
        RESERVED_PORTS.add(port);
        resolve(port);
      });
    });
  });
}

function releasePorts(target: EphemeralTarget) {
  RESERVED_PORTS.delete(target.apiPort);
  RESERVED_PORTS.delete(target.dbPort);
}

function configureTemporarySupabase(source: string, projectId: string, apiPort: number, dbPort: number): string {
  let config = source.replace(/^project_id\s*=\s*"[^"]*"/m, `project_id = "${projectId}"`);
  config = config.replace(/(\[api\][\s\S]*?\nport\s*=\s*)\d+/m, `$1${apiPort}`);
  config = config.replace(/(\[db\]\s*\nport\s*=\s*)\d+/m, `$1${dbPort}`);

  if (!config.includes("[db.migrations]")) {
    const dbSection = new RegExp(`(\\[db\\]\\s*\\nport\\s*=\\s*${dbPort}\\s*\\n)`);
    if (!dbSection.test(config)) {
      throw new Error("The Supabase config does not contain the expected database port.");
    }
    config = config.replace(dbSection, `$1\n[db.migrations]\nenabled = false\n`);
  } else {
    config = config.replace(/(\[db\.migrations\][\s\S]*?\nenabled\s*=\s*)true/m, "$1false");
  }

  if (!/\[db\.seed\][\s\S]*?\nenabled\s*=\s*(true|false)/m.test(config)) {
    throw new Error("The Supabase config does not contain the expected seed section.");
  }
  config = config.replace(/(\[db\.seed\][\s\S]*?\nenabled\s*=\s*)true/m, "$1false");
  return config;
}

async function createEphemeralTarget(plan: EphemeralPlan, baseDirectory = process.cwd()): Promise<EphemeralTarget> {
  const root = await mkdtemp(join(tmpdir(), "zv27-wp003-"));
  const projectId = safeProjectId(plan.runId);
  let apiPort: number | undefined;
  let dbPort: number | undefined;

  try {
    apiPort = await findFreePort();
    dbPort = await findFreePort();
    const configPath = join(root, "supabase", "config.toml");
    await cp(join(baseDirectory, "supabase"), join(root, "supabase"), { recursive: true });
    const sourceConfig = await readFile(configPath, "utf8");
    await writeFile(configPath, configureTemporarySupabase(sourceConfig, projectId, apiPort, dbPort));
    return { root, configPath, projectId, apiPort, dbPort };
  } catch (error) {
    if (apiPort && dbPort) {
      releasePorts({ root, projectId, apiPort, dbPort });
    } else if (apiPort) {
      RESERVED_PORTS.delete(apiPort);
    }
    await rm(root, { recursive: true, force: true });
    throw error;
  }
}

async function enableMigrationsAndSeed(target: EphemeralTarget) {
  if (!target.configPath) {
    return;
  }
  let config = await readFile(target.configPath, "utf8");
  config = config.replace(/(\[db\.migrations\][\s\S]*?\nenabled\s*=\s*)false/m, "$1true");
  config = config.replace(/(\[db\.seed\][\s\S]*?\nenabled\s*=\s*)false/m, "$1true");
  await writeFile(target.configPath, config);
}

function sanitizeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/(SERVICE_ROLE_KEY|ANON_KEY|SECRET_KEY|JWT_SECRET)=[^\s\n]+/g, "$1=[redacted]").slice(0, 1024);
}

function parseStatusEnv(output: string): Record<string, string> {
  const values: Record<string, string> = {};
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)="(.*)"$/);
    if (match) {
      values[match[1]] = match[2].replace(/\\"/g, '"');
    }
  }
  return values;
}

async function runSmokeChecks(statusOutput: string, request: HttpRequester = fetch): Promise<void> {
  const status = parseStatusEnv(statusOutput);
  const apiUrl = status.API_URL?.replace(/\/$/, "");
  const serviceRoleKey = status.SERVICE_ROLE_KEY;
  if (!apiUrl || !serviceRoleKey) {
    throw new Error("Supabase status did not provide a local API URL and service role key for smoke checks.");
  }

  const headers = { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` };
  const workspaces = await request(`${apiUrl}/rest/v1/workspaces?select=id,name&order=id`, { headers });
  if (!workspaces.ok) {
    throw new Error(`Local REST smoke failed with HTTP ${workspaces.status}.`);
  }
  const rows = (await workspaces.json()) as unknown;
  if (!Array.isArray(rows)) {
    throw new Error("Local REST smoke did not return synthetic Workspaces.");
  }
  const workspaceNames = new Set(rows.map((row) => (row as { name?: unknown }).name));
  if (!workspaceNames.has("WP-003 Workspace A") || !workspaceNames.has("WP-003 Workspace B")) {
    throw new Error("Local REST smoke did not find both synthetic Workspaces.");
  }

  const bucket = await request(`${apiUrl}/storage/v1/bucket/${STORAGE_BUCKET}`, { headers });
  if (!bucket.ok) {
    throw new Error(`Local Storage smoke failed with HTTP ${bucket.status}.`);
  }
  const metadata = (await bucket.json()) as { id?: unknown; public?: unknown; file_size_limit?: unknown };
  if (metadata.id !== STORAGE_BUCKET || metadata.public !== false || metadata.file_size_limit !== STORAGE_FILE_SIZE_LIMIT) {
    throw new Error("Local Storage smoke did not find the expected private character-poc bucket.");
  }
}

function spawnCommand(command: string, args: string[], options: CommandOptions = {}): Promise<CommandResult> {
  const executable = command === "supabase" ? "npx" : command;
  const executableArgs = command === "supabase" ? ["--yes", SUPABASE_CLI_PACKAGE, ...args] : args;

  return new Promise((resolve, reject) => {
    const child = spawn(executable, executableArgs, { env: process.env, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let settled = false;
    const onSignal = (signal: NodeJS.Signals) => {
      child.kill("SIGTERM");
      if (!settled) {
        settled = true;
        finish(() => reject(new Error(`Ephemeral lifecycle interrupted by ${signal}.`)));
      }
    };
    const finish = (callback: () => void) => {
      process.removeListener("SIGINT", onSignal);
      process.removeListener("SIGTERM", onSignal);
      callback();
    };

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    process.once("SIGINT", onSignal);
    process.once("SIGTERM", onSignal);
    child.on("error", (error) => {
      if (!settled) {
        settled = true;
        finish(() => reject(error));
      }
    });
    child.on("close", (code) => {
      if (settled) {
        return;
      }
      settled = true;
      finish(() => {
        if (code === 0) {
          if (!options.quiet && stdout) process.stdout.write(stdout);
          resolve({ stdout, stderr });
          return;
        }
        reject(new Error(`${command} exited with ${code}: ${stderr.trim().slice(0, 1024)}`));
      });
    });
  });
}

async function stopTarget(target: EphemeralTarget, runCommand: CommandRunner) {
  await runCommand(
    "supabase",
    ["stop", "--project-id", target.projectId, "--no-backup", "--workdir", target.root, "--output-format", "json"],
    { quiet: true },
  );
}

export async function executeEphemeralLifecycle(
  plan: EphemeralPlan,
  runCommand: CommandRunner = spawnCommand,
  options: { target?: EphemeralTarget; request?: HttpRequester; skipSmoke?: boolean } = {},
): Promise<EphemeralExecutionResult> {
  if (plan.state === "blocked") {
    return { ...plan, state: "blocked", cleanupResult: "not-attempted" };
  }

  let target: EphemeralTarget | undefined = options.target;
  let primaryError: string | undefined;
  let smokeResult: "passed" | undefined;
  try {
    target ??= await createEphemeralTarget(plan);
    await runCommand(
      "supabase",
      ["start", "--workdir", target.root, "--exclude", SUPABASE_EXCLUDES.join(","), "--output-format", "json"],
      { quiet: true },
    );
    await runCommand(
      "docker",
      [
        "exec",
        `supabase_db_${target.projectId}`,
        "psql",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        "postgres",
        "-d",
        "postgres",
        "-c",
        PREPARE_BUCKET_SQL,
      ],
      { quiet: true },
    );
    await enableMigrationsAndSeed(target);
    await runCommand(
      "supabase",
      ["db", "push", "--include-seed", "--workdir", target.root, "--output-format", "json"],
      { quiet: true },
    );

    if (!options.skipSmoke) {
      const status = await runCommand("supabase", ["status", "--workdir", target.root, "--output", "env"], { quiet: true });
      await runSmokeChecks(status && "stdout" in status ? status.stdout : "", options.request);
      smokeResult = "passed";
    }
  } catch (error) {
    primaryError = sanitizeError(error);
  }

  if (!target) {
    return { ...plan, state: "failed", cleanupResult: "not-attempted", error: primaryError };
  }

  let cleanupError: string | undefined;
  try {
    await stopTarget(target, runCommand);
  } catch (error) {
    cleanupError = sanitizeError(error);
  }

  if (!cleanupError && !options.target) {
    try {
      await rm(target.root, { recursive: true, force: true });
    } catch (error) {
      cleanupError = sanitizeError(error);
    }
  }
  releasePorts(target);

  if (primaryError) {
    return {
      ...plan,
      state: "residual",
      cleanupResult: cleanupError ? "residual" : "cleaned",
      targetProjectId: target.projectId,
      error: cleanupError ? `${primaryError}; cleanup: ${cleanupError}` : primaryError,
    };
  }
  if (cleanupError) {
    return { ...plan, state: "residual", cleanupResult: "residual", targetProjectId: target.projectId, error: cleanupError };
  }
  return { ...plan, state: "cleaned", cleanupResult: "cleaned", targetProjectId: target.projectId, smokeResult };
}

function runCommandForCli(command: string, args: string[], options?: CommandOptions) {
  return spawnCommand(command, args, options);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const runId = process.env.GITHUB_RUN_ID ?? `local-${Date.now()}`;
  const targetFingerprint = process.env.ZVERI_TARGET ?? "";
  const plan = createEphemeralPlan({
    runId,
    targetFingerprint,
    expectedTargetFingerprint: process.env.ZVERI_EXPECTED_TARGET,
    environment: process.env.ZVERI_ENV,
    fixtureVersion: FIXTURE_VERSION,
  });
  if (process.argv.includes("--execute")) {
    executeEphemeralLifecycle(plan, runCommandForCli).then((result) => {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      process.exitCode = result.state === "cleaned" ? 0 : 1;
    });
  } else {
    process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
    process.exitCode = plan.state === "provisioning" ? 0 : 1;
  }
}
