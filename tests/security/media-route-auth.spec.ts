import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("media route has an explicit server-side auth boundary before privileged download", () => {
  const source = readFileSync("app/api/media/[kind]/route.ts", "utf8");
  assert.ok(source.indexOf("await requireRequestContext") < source.indexOf("const storageResponse"));
  assert.match(source, /createServerComposition/);
  assert.match(source, /problemResponse/);
  assert.match(source, /legacyMediaNotFoundResponse/);
  assert.doesNotMatch(source, /Response\.json\(\{ error: .*kind/);
});
