import assert from "node:assert/strict";
import test from "node:test";
import { readPublicConfig } from "@/src/shared/config/index.client";

test("public config allowlist excludes server secrets", () => {
  const publicConfig = readPublicConfig({ NEXT_PUBLIC_APP_URL: "https://example.test" });
  assert.deepEqual(Object.keys(publicConfig), ["appUrl"]);
  assert.equal("serviceRoleKey" in publicConfig, false);
});
