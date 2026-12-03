import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("REST contract keeps all public paths under /api/v1", async () => {
  const openapi = await readFile("specs/001-application-foundation/contracts/openapi.yaml", "utf8");
  const paths = [...openapi.matchAll(/^  (\/[^:]+):$/gm)].map((match) => match[1]);
  assert.ok(paths.length > 0);
  assert.ok(paths.every((path) => path.startsWith("/api/v1/")));
});
