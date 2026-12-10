import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { loadEnvConfig } from "@next/env";
import { createCliComposition } from "@/src/composition/cli";
import { assertTargetGuard } from "@/src/shared/config/target-guard";
import { createCliBackupComposition } from "@/src/composition/backup-cli";
import type { BackupPackage } from "@/lib/types";
import { DomainError } from "@/src/shared/errors/domain-error";

loadEnvConfig(process.cwd());

const backupUseCases = createCliBackupComposition();

type Command = "full" | "verify" | "restore" | "list";

function usage(): never {
  console.error(`Usage:
  npm run backup -- full --destination gdrive:zveri
  npm run backup -- verify --source gdrive:zveri/<backup>.json
  npm run backup -- restore --source gdrive:zveri/<backup>.json
  npm run backup -- list --destination gdrive:zveri`);
  process.exit(2);
}

function parseArgs(argv: string[]) {
  const command = argv[0] as Command | undefined;
  const values = new Map<string, string>();

  for (let index = 1; index < argv.length; index += 1) {
    const key = argv[index];
    const value = argv[index + 1];

    if (!key?.startsWith("--") || !value || value.startsWith("--")) {
      usage();
    }

    values.set(key.slice(2), value);
    index += 1;
  }

  if (!command || !["full", "verify", "restore", "list"].includes(command)) {
    usage();
  }

  return { command, values };
}

function required(values: Map<string, string>, name: string) {
  const value = values.get(name);

  if (!value) {
    console.error(`Missing --${name}.`);
    usage();
  }

  return value;
}

function remoteJoin(destination: string, name: string) {
  return `${destination.replace(/\/+$/, "")}/${name}`;
}

function remoteParent(source: string) {
  const slashIndex = source.lastIndexOf("/");
  return slashIndex > source.indexOf(":")
    ? source.slice(0, slashIndex)
    : source;
}

function runRclone(args: string[]) {
  return new Promise<void>((resolvePromise, reject) => {
    const child = spawn(
      "rclone",
      [
        ...args,
        "--timeout",
        "30s",
        "--contimeout",
        "10s",
        "--retries",
        "2",
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        if (stdout.trim()) {
          process.stdout.write(stdout);
        }
        resolvePromise();
        return;
      }

      reject(
        new Error(
          `rclone ${args[0]} failed with exit code ${code}: ${stderr || stdout}`,
        ),
      );
    });
  });
}

async function readRemotePackage(source: string) {
  const tempDirectory = await mkdtemp(join(tmpdir(), "zveri-backup-"));
  const localPath = join(tempDirectory, basename(source));

  await runRclone([
    "copy",
    remoteParent(source),
    tempDirectory,
    "--include",
    basename(source),
  ]);

  try {
    const backup = JSON.parse(await readFile(localPath, "utf8")) as BackupPackage;
    backupUseCases.verify(backup);
    return { backup, tempDirectory };
  } catch (error) {
    await rm(tempDirectory, { recursive: true, force: true });
    throw error;
  }
}

async function runFull(destination: string, output?: string) {
  const backup = await backupUseCases.create();
  const filename = `character-backup-${backup.character.slug}-${backup.exportedAt
    .slice(0, 19)
    .replaceAll(":", "-")}.json`;
  const localPath = resolve(output ?? join(".backups", filename));

  await mkdir(dirname(localPath), { recursive: true });
  await writeFile(localPath, JSON.stringify(backup, null, 2));

  const remotePath = remoteJoin(destination, filename);
  await runRclone(["copyto", localPath, remotePath]);
  await runRclone(["check", localPath, destination, "--one-way"]);

  console.log(
    JSON.stringify(
      {
        command: "full",
        localPath,
        remotePath,
        verified: true,
        character: backup.character.slug,
        databaseRows: {
          characters: 1,
          characterFiles: backup.files.length,
          revisions: backup.revisions.length,
          auditLogEvents: backup.auditEvents.length,
        },
        binaryFiles: backup.binaryFiles.map((file) => ({
          kind: file.kind,
          sizeBytes: file.sizeBytes,
          checksumSha256: file.checksumSha256,
        })),
      },
      null,
      2,
    ),
  );
}

async function runVerify(source: string) {
  const { backup, tempDirectory } = await readRemotePackage(source);

  try {
    await runRclone([
      "check",
      join(tempDirectory, basename(source)),
      remoteParent(source),
      "--one-way",
    ]);
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }

  console.log(
    JSON.stringify(
      {
        command: "verify",
        source,
        verified: true,
        character: backup.character.slug,
        binaryFiles: backup.binaryFiles.map((file) => ({
          kind: file.kind,
          sizeBytes: file.sizeBytes,
          checksumSha256: file.checksumSha256,
        })),
      },
      null,
      2,
    ),
  );
}

async function runRestore(source: string) {
  const { backup, tempDirectory } = await readRemotePackage(source);

  try {
    await backupUseCases.restore(backup);
    await backupUseCases.verifyRestored(backup);
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }

  console.log(
    JSON.stringify(
      {
        command: "restore",
        source,
        restored: true,
        character: backup.character.slug,
        databaseRows: {
          characters: 1,
          characterFiles: backup.files.length,
          revisions: backup.revisions.length,
          auditLogEvents: backup.auditEvents.length,
        },
        binaryFiles: backup.binaryFiles.map((file) => ({
          kind: file.kind,
          sizeBytes: file.sizeBytes,
          checksumSha256: file.checksumSha256,
        })),
      },
      null,
      2,
    ),
  );
}

async function main() {
  const { command, values } = parseArgs(process.argv.slice(2));
  const config = createCliComposition();

  if (command === "full") {
    await runFull(required(values, "destination"), values.get("output"));
    return;
  }

  if (command === "verify") {
    await runVerify(required(values, "source"));
    return;
  }

  if (command === "restore") {
    assertTargetGuard({
      operation: "restore",
      requestedEnvironment: config.environment,
      expectedTargetFingerprint: config.expectedTargetFingerprint,
      observedTargetFingerprint: config.target,
    });
    await runRestore(required(values, "source"));
    return;
  }

  await runRclone(["lsf", required(values, "destination"), "--files-only"]);
}

main().catch((error) => {
  console.error(error instanceof DomainError ? error.safeDetail : "Backup operation failed.");
  process.exitCode = 1;
});
