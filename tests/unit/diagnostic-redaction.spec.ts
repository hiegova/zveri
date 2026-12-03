import assert from "node:assert/strict";
import test from "node:test";
import { diagnosticContext } from "@/src/modules/diagnostics/application/diagnostic-context";

test("structured diagnostic context redacts credentials", () => {
  assert.deepEqual(diagnosticContext({ requestId: "req-1", operation: "test", details: { authorization: "Bearer token" } }), {
    requestId: "req-1",
    operation: "test",
    details: { authorization: "[REDACTED]" },
  });
});
