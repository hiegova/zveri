import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("REST contract includes character collection and optimistic update", async () => {
  const contract = await readFile("specs/001-application-foundation/contracts/openapi.yaml", "utf8");
  assert.match(contract, /\/api\/v1\/characters:/);
  assert.match(contract, /If-Match/);
  assert.match(contract, /\/api\/v1\/jobs:/);
  assert.match(contract, /'202':/);
  assert.match(contract, /application\/problem\+json/);
});
