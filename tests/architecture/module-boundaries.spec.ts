import assert from "node:assert/strict";
import test from "node:test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

test("module architecture gate passes", async () => {
  const result = await execFileAsync("npx", ["tsx", "scripts/check-architecture.ts"]);
  assert.match(result.stdout, /passed/);
});

test("negative architecture fixtures are executable", async () => {
  await assert.rejects(execFileAsync("npx", ["tsx", "scripts/check-architecture.ts"], { env: { ...process.env, ARCH_CHECK_FIXTURES: "1" } }));
});
