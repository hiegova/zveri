import assert from "node:assert/strict";
import test from "node:test";
import { requireRequestContext } from "@/src/shared/application/request-context";

test("missing auth context is rejected before repository access", async () => {
  await assert.rejects(() => requireRequestContext(new Request("https://example.test/api/v1/characters"), { authenticate: async () => null }), /Authentication is required/);
});
