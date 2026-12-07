import assert from "node:assert/strict";
import test from "node:test";
import { diagnosticContext } from "@/src/modules/diagnostics/application/diagnostic-context";
import { sanitizeDiagnosticValue } from "@/src/modules/diagnostics/application/redaction";
import { redactDiagnostics } from "@/src/modules/diagnostics/redaction";

test("structured diagnostic context redacts credentials", () => {
  assert.deepEqual(diagnosticContext({ requestId: "req-1", operation: "test", details: { authorization: "Bearer token" } }), {
    requestId: "req-1",
    operation: "test",
    details: { authorization: "[REDACTED]" },
  });
});

test("diagnostics keep reviewed metadata and drop arbitrary private fields", () => {
  assert.deepEqual(redactDiagnostics({
    requestId: "req-1",
    operation: "character.read",
    code: "not_found",
    status: 404,
    details: {
      dependency: "database",
      durationMs: 12,
      privateNotes: "synthetic private content",
      path: "/synthetic/private/path",
      token: "synthetic-token",
    },
    workspaceId: "synthetic-workspace-id",
  }), {
    requestId: "req-1",
    operation: "character.read",
    code: "not_found",
    status: 404,
    details: {
      dependency: "database",
      durationMs: 12,
      token: "[REDACTED]",
    },
  });
});

test("diagnostic metadata validates values as well as field names", () => {
  assert.deepEqual(sanitizeDiagnosticValue({
    requestId: "req-1",
    operation: "character.read",
    dependency: "/synthetic/private/path",
    status: "500",
    code: "synthetic-code",
  }), {
    requestId: "req-1",
    operation: "character.read",
  });
});
