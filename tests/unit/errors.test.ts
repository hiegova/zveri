import assert from "node:assert/strict";
import test from "node:test";
import { DomainError } from "@/src/shared/errors/domain-error";
import { sanitizeDiagnosticValue } from "@/src/shared/errors/sanitize";
import { toProblemDetails } from "@/src/shared/errors/problem-details";

test("problem details expose stable safe fields", () => {
  const request = new Request("https://example.test/api/v1/characters", { headers: { "x-request-id": "req-test" } });
  const result = toProblemDetails(new DomainError("validation_failed", "Invalid input."), request);
  assert.deepEqual({ status: result.status, code: result.code, requestId: result.requestId }, { status: 422, code: "validation_failed", requestId: "req-test" });
  assert.equal("cause" in result, false);
});

test("diagnostics redact sensitive values", () => {
  const result = sanitizeDiagnosticValue({ token: "secret", nested: { password: "hidden", ok: "visible" } });
  assert.deepEqual(result, { token: "[REDACTED]", nested: { password: "[REDACTED]", ok: "visible" } });
});
