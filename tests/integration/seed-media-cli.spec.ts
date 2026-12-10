import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import test from "node:test";

const execFileAsync = promisify(execFile);

test("media seed CLI denies a mismatched target before reading files or using the network", async () => {
  const missingFiles = ["/tmp/zv17-synthetic-audio-not-read", "/tmp/zv17-synthetic-image-not-read"];
  const environment: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: "test",
    ZVERI_ENV: "testing",
    ZVERI_TARGET: "synthetic-observed-target",
    ZVERI_EXPECTED_TARGET: "synthetic-expected-target",
    SUPABASE_URL: "http://127.0.0.1:54321",
    SUPABASE_SERVICE_ROLE_KEY: "synthetic-server-only-key",
    SUPABASE_STORAGE_BUCKET: "synthetic-bucket",
    POSTGRES_URL_NON_POOLING: "postgres://synthetic@127.0.0.1/synthetic",
  };

  await assert.rejects(
    execFileAsync("npm", ["run", "media:seed", "--", ...missingFiles], {
      cwd: process.cwd(),
      env: environment,
      maxBuffer: 1024 * 1024,
    }),
    (error: unknown) => {
      const failure = error as { stdout?: string; stderr?: string };
      const output = `${failure.stdout ?? ""}\n${failure.stderr ?? ""}`;
      assert.match(output, /Target guard denied seed: target_mismatch/);
      assert.doesNotMatch(output, /ENOENT|fetch failed|ECONNREFUSED/);
      return true;
    },
  );
});
