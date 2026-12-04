import assert from "node:assert/strict";
import test from "node:test";
import { evaluateQuotaAction } from "@/src/shared/config/quota-policy";

test("quota policy applies warning, review and block thresholds", () => {
  assert.equal(evaluateQuotaAction({ usagePercent: 69.99 }).action, "none");
  assert.equal(evaluateQuotaAction({ usagePercent: 70 }).action, "warning");
  assert.equal(evaluateQuotaAction({ usagePercent: 85 }).action, "owner_review");
  assert.equal(evaluateQuotaAction({ usagePercent: 95 }).action, "block_nonessential");
  assert.equal(evaluateQuotaAction({ usagePercent: 120 }).action, "block_nonessential");
});

test("quota policy never enables paid overage or disables security checks", () => {
  const result = evaluateQuotaAction({ usagePercent: 95 });
  assert.equal(result.paidOverageEnabled, false);
  assert.equal(result.securityChecksRequired, true);
});

test("quota policy rejects invalid usage values", () => {
  assert.throws(() => evaluateQuotaAction({ usagePercent: -1 }), /0 or greater/);
  assert.throws(() => evaluateQuotaAction({ usagePercent: Number.NaN }), /0 or greater/);
});
