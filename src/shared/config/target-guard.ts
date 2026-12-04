import { DomainError } from "@/src/shared/errors/domain-error";
import type { Environment } from "@/src/shared/types/index.types";

export type DestructiveOperation = "reset" | "seed" | "restore" | "migration" | "destructive-migration";

export type TargetGuardInput = {
  operation: DestructiveOperation;
  requestedEnvironment: Environment;
  expectedTargetFingerprint?: string;
  observedTargetFingerprint?: string;
};

export type TargetGuardResult = {
  decision: "allow" | "deny";
  reasonCode:
    | "allowed"
    | "target_required"
    | "target_unavailable"
    | "target_mismatch"
    | "preview_disabled"
    | "production_destructive_operation";
  checkedAt: string;
};

function normalized(value: string | undefined) {
  return value?.trim() ?? "";
}

export function evaluateTargetGuard(input: TargetGuardInput): TargetGuardResult {
  const observed = normalized(input.observedTargetFingerprint);
  const expected = normalized(input.expectedTargetFingerprint);
  const checkedAt = new Date().toISOString();

  if (input.requestedEnvironment === "preview") {
    return { decision: "deny", reasonCode: "preview_disabled", checkedAt };
  }
  if (!observed) {
    return { decision: "deny", reasonCode: "target_required", checkedAt };
  }
  if (observed === "unavailable") {
    return { decision: "deny", reasonCode: "target_unavailable", checkedAt };
  }
  if (expected && observed !== expected) {
    return { decision: "deny", reasonCode: "target_mismatch", checkedAt };
  }
  if (input.requestedEnvironment === "production" && ["reset", "seed", "restore", "destructive-migration"].includes(input.operation)) {
    return { decision: "deny", reasonCode: "production_destructive_operation", checkedAt };
  }
  return { decision: "allow", reasonCode: "allowed", checkedAt };
}

export function assertSafeTarget(
  environment: Environment,
  target: string,
  operation: DestructiveOperation,
): void {
  const result = evaluateTargetGuard({
    operation,
    requestedEnvironment: environment,
    observedTargetFingerprint: target,
  });
  if (result.decision === "deny") {
    const code = result.reasonCode === "production_destructive_operation" ? "forbidden" : "configuration_invalid";
    const detail = result.reasonCode === "production_destructive_operation" ? "not allowed on production by default" : result.reasonCode;
    throw new DomainError(code, `Target guard denied ${operation}: ${detail}.`);
  }
}

export function assertTargetGuard(input: TargetGuardInput): TargetGuardResult {
  const result = evaluateTargetGuard(input);
  if (result.decision === "deny") {
    const code = result.reasonCode === "production_destructive_operation" ? "forbidden" : "configuration_invalid";
    const detail = result.reasonCode === "production_destructive_operation" ? "not allowed on production by default" : result.reasonCode;
    throw new DomainError(code, `Target guard denied ${input.operation}: ${detail}.`);
  }
  return result;
}

