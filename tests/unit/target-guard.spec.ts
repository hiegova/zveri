import assert from "node:assert/strict";
import test from "node:test";
import { evaluateTargetGuard } from "@/src/shared/config/target-guard";

test("target guard denies missing and unavailable targets", () => {
  assert.equal(
    evaluateTargetGuard({
      operation: "seed",
      requestedEnvironment: "testing",
      expectedTargetFingerprint: "test-target",
      observedTargetFingerprint: "",
    }).decision,
    "deny",
  );
  assert.equal(
    evaluateTargetGuard({
      operation: "seed",
      requestedEnvironment: "testing",
      expectedTargetFingerprint: "test-target",
      observedTargetFingerprint: "unavailable",
    }).reasonCode,
    "target_unavailable",
  );
});

test("target guard denies mismatched, Preview and destructive Production targets", () => {
  assert.equal(
    evaluateTargetGuard({
      operation: "reset",
      requestedEnvironment: "testing",
      expectedTargetFingerprint: "test-target",
      observedTargetFingerprint: "production-target",
    }).reasonCode,
    "target_mismatch",
  );
  assert.equal(
    evaluateTargetGuard({
      operation: "seed",
      requestedEnvironment: "preview",
      expectedTargetFingerprint: "preview-target",
      observedTargetFingerprint: "preview-target",
    }).reasonCode,
    "preview_disabled",
  );
  assert.equal(
    evaluateTargetGuard({
      operation: "restore",
      requestedEnvironment: "production",
      expectedTargetFingerprint: "production-target",
      observedTargetFingerprint: "production-target",
    }).reasonCode,
    "production_destructive_operation",
  );
});

test("matching non-production target is allowed", () => {
  assert.deepEqual(
    evaluateTargetGuard({
      operation: "seed",
      requestedEnvironment: "testing",
      expectedTargetFingerprint: "test-target",
      observedTargetFingerprint: "test-target",
    }).decision,
    "allow",
  );
});
