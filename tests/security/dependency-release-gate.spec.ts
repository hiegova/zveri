import assert from "node:assert/strict";
import test from "node:test";
import { evaluateDependencyReleaseGate, type DependencyFinding } from "@/src/shared/config/dependency-gate";
import { evaluateQuotaAction } from "@/src/shared/config/quota-policy";

const finding: DependencyFinding = {
  advisoryId: "GHSA-test",
  packageName: "example-package",
  installedVersion: "1.0.0",
  severity: "high",
  dependencyPath: "example-package > vulnerable-package",
  affectedRange: "<2.0.0",
  applicationApplicability: "production",
  remediation: "update",
};

test("applicable high and critical findings block public deployment", () => {
  assert.equal(evaluateDependencyReleaseGate([finding]).decision, "blocked");
});

test("development-only findings remain recorded but do not block public deployment", () => {
  assert.equal(
    evaluateDependencyReleaseGate([{ ...finding, applicationApplicability: "development-only" }]).decision,
    "review",
  );
});

test("reachable unknown remains blocked and an approved expiring exception is explicit", () => {
  assert.equal(
    evaluateDependencyReleaseGate([{ ...finding, applicationApplicability: "reachable-unknown" }]).decision,
    "blocked",
  );
  assert.equal(
    evaluateDependencyReleaseGate([finding], {
      approver: "owner",
      rationale: "temporary provider patch window",
      compensatingControls: ["deployment remains private"],
      expiresAt: "2027-01-01T00:00:00.000Z",
      now: "2026-12-04T00:00:00.000Z",
    }).decision,
    "excepted",
  );
});

test("cost pressure cannot override the dependency release gate", () => {
  assert.equal(evaluateQuotaAction({ usagePercent: 95 }).action, "block_nonessential");
  assert.equal(evaluateDependencyReleaseGate([finding]).decision, "blocked");
});
