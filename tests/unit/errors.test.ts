import assert from "node:assert/strict";
import test from "node:test";
import { DomainError } from "@/src/shared/errors/domain-error";
import { sanitizeDiagnosticValue } from "@/src/shared/errors/sanitize";
import { problemResponse, toProblemDetails } from "@/src/shared/errors/problem-details";

test("problem details expose stable safe fields", () => {
  const request = new Request("https://example.test/api/v1/characters", { headers: { "x-request-id": "req-test" } });
  const result = toProblemDetails(new DomainError("validation_failed", "private user content"), request);
  assert.deepEqual({ status: result.status, code: result.code, requestId: result.requestId }, { status: 422, code: "validation_failed", requestId: "req-test" });
  assert.equal(result.detail, "The request contains invalid values.");
  assert.equal(result.detail.includes("private"), false);
  assert.equal("cause" in result, false);
});

test("request correlation accepts only safe bounded identifiers", () => {
  const compatibleRequest = new Request("https://example.test/api/v1/characters", {
    headers: { "x-request-id": "client trace 1" },
  });
  const result = toProblemDetails(new Error("private user content"), compatibleRequest);
  assert.equal(result.requestId, "client trace 1");
  assert.equal(JSON.stringify(result).includes("private user content"), false);

  const invalidRequest = new Request("https://example.test/api/v1/characters", {
    headers: { "x-request-id": "x".repeat(129) },
  });
  const invalidResult = toProblemDetails(new Error("private user content"), invalidRequest);
  assert.match(invalidResult.requestId, /^req_[0-9a-f-]{36}$/);

  const response = problemResponse(new Error("private user content"), compatibleRequest, "unsafe\nrequest id");
  assert.equal(response.status, 500);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
  assert.equal(response.headers.get("x-request-id"), "client trace 1");
});

test("field metadata is restricted to the public validation registry", () => {
  const request = new Request("https://example.test/api/v1/characters");
  const result = toProblemDetails(new DomainError("validation_failed", "ignored", {
    fieldErrors: [
      { field: "slug", code: "required" },
      { field: "privateNotes", code: "secret-value" },
      { code: "invalid" },
    ],
  }), request);
  assert.deepEqual(result.errors, [{ field: "slug", code: "required" }, { code: "invalid" }]);
});

test("diagnostics redact sensitive values", () => {
  const result = sanitizeDiagnosticValue({ token: "secret", nested: { password: "hidden", ok: "visible" } });
  assert.deepEqual(result, { token: "[REDACTED]", nested: { password: "[REDACTED]", ok: "visible" } });
});
