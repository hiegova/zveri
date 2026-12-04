import assert from "node:assert/strict";
import test from "node:test";
import { createEvidenceRecord, serializeEvidence } from "@/src/shared/config/evidence";

test("evidence records are bounded and redact secret-bearing strings", () => {
  const record = createEvidenceRecord({
    evidenceId: "env-1",
    source: "verify-environment",
    capturedAt: "2026-12-04T00:00:00.000Z",
    scope: "local",
    result: "pass",
    redactedSummary: "verified",
    artifactReference: "https://user:password@example.supabase.co/path",
    details: { authorization: "Bearer secret-token", target: "local" },
  });

  const serialized = serializeEvidence(record);
  assert.equal(serialized.includes("password"), false);
  assert.equal(serialized.includes("secret-token"), false);
  assert.equal(serialized.includes("[REDACTED]"), true);
});
