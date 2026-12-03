import assert from "node:assert/strict";
import test from "node:test";
import { decodeCursor, encodeCursor } from "@/src/shared/application/pagination";

test("cursor preserves the tie-breaker fields", () => {
  const cursor = encodeCursor({ id: "character-1", version: 3 });
  assert.deepEqual(decodeCursor(cursor), { id: "character-1", version: 3 });
});
