import assert from "node:assert/strict";
import test from "node:test";
import { enforceMutationSecurity } from "@/src/shared/application/request-security";

test("critical mutations require idempotency and approved origin", () => {
  assert.throws(() => enforceMutationSecurity(new Request("https://example.test", { headers: { origin: "https://evil.test" } }), { requireIdempotencyKey: true, allowedOrigins: ["https://example.test"] }), /Cross-origin/);
  assert.throws(() => enforceMutationSecurity(new Request("https://example.test", { headers: { origin: "https://example.test" } }), { requireIdempotencyKey: true, allowedOrigins: ["https://example.test"] }), /Idempotency-Key/);
  assert.doesNotThrow(() => enforceMutationSecurity(new Request("https://example.test", { headers: { origin: "https://example.test", "idempotency-key": "key-1" } }), { requireIdempotencyKey: true, allowedOrigins: ["https://example.test"] }));
});

test("cookie-authenticated mutation requires matching CSRF token", () => {
  assert.throws(() => enforceMutationSecurity(new Request("https://example.test", { headers: { cookie: "csrf_token=abc", "idempotency-key": "key-1" } }), { requireIdempotencyKey: true, allowedOrigins: ["https://example.test"] }), /CSRF/);
  assert.doesNotThrow(() => enforceMutationSecurity(new Request("https://example.test", { headers: { cookie: "csrf_token=abc", "x-csrf-token": "abc", "idempotency-key": "key-1" } }), { requireIdempotencyKey: true, allowedOrigins: ["https://example.test"] }));
});
