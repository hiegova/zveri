import { createEvidenceRecord, serializeEvidence, type EvidenceScope } from "@/src/shared/config/evidence";
import { evaluateQuotaAction } from "@/src/shared/config/quota-policy";
import { evaluateTargetGuard, type DestructiveOperation } from "@/src/shared/config/target-guard";
import { parseEnvironment } from "@/src/shared/config/schema";
import { DomainError } from "@/src/shared/errors/domain-error";
import type { Environment } from "@/src/shared/types/index.types";

type Inventory = {
  provider: "supabase";
  projectReference?: string;
  region?: string;
  storageBucket?: string;
  authReference?: string;
  configurationSource: "process-environment";
  verificationStatus: "not-run";
};

export type EnvironmentVerification = {
  targetGuard: ReturnType<typeof evaluateTargetGuard>;
  inventory: Inventory;
  evidence: ReturnType<typeof createEvidenceRecord>;
};

export function resolveEnvironment(
  explicitEnvironment: string | undefined,
  env: Record<string, string | undefined> = process.env,
): Environment {
  return parseEnvironment({ ZVERI_ENV: explicitEnvironment ?? env.ZVERI_ENV });
}

function safeIdentifier(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && /^[a-zA-Z0-9._-]+$/.test(trimmed) ? trimmed : undefined;
}

export function collectInventory(env: Record<string, string | undefined>): Inventory {
  return {
    provider: "supabase",
    projectReference: safeIdentifier(env.SUPABASE_PROJECT_REF),
    region: safeIdentifier(env.SUPABASE_REGION),
    storageBucket: safeIdentifier(env.SUPABASE_STORAGE_BUCKET),
    authReference: safeIdentifier(env.SUPABASE_AUTH_REF),
    configurationSource: "process-environment",
    verificationStatus: "not-run",
  };
}

export function verifyEnvironment(input: {
  environment: Environment;
  operation: DestructiveOperation;
  target?: string;
  expectedTarget?: string;
  quotaUsagePercent?: number;
  scope?: EvidenceScope;
  env?: Record<string, string | undefined>;
}): EnvironmentVerification {
  const targetGuard = evaluateTargetGuard({
    operation: input.operation,
    requestedEnvironment: input.environment,
    expectedTargetFingerprint: input.expectedTarget,
    observedTargetFingerprint: input.target,
  });
  const inventory = collectInventory(input.env ?? process.env);
  const quota = input.quotaUsagePercent === undefined ? undefined : evaluateQuotaAction({ usagePercent: input.quotaUsagePercent });
  const evidence = createEvidenceRecord({
    evidenceId: `environment-${input.environment}-${input.operation}`,
    source: "scripts/verify-environment.ts",
    capturedAt: targetGuard.checkedAt,
    scope: input.scope ?? "local",
    result: targetGuard.decision === "allow" ? "pass" : "blocked",
    redactedSummary: `target guard ${targetGuard.decision}: ${targetGuard.reasonCode}; provider inventory not executed`,
    details: { targetGuard, inventory, quota },
  });
  return { targetGuard, inventory, evidence };
}

function option(name: string) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const environment = resolveEnvironment(option("environment"));
    const operation = (option("operation") ?? "migration") as DestructiveOperation;
    const result = verifyEnvironment({
      environment,
      operation,
      target: option("target") ?? process.env.ZVERI_TARGET,
      expectedTarget: option("expected-target") ?? process.env.ZVERI_EXPECTED_TARGET,
      quotaUsagePercent: option("usage-percent") === undefined ? undefined : Number(option("usage-percent")),
    });
    process.stdout.write(`${serializeEvidence(result.evidence)}\n`);
    process.exitCode = result.targetGuard.decision === "allow" ? 0 : 1;
  } catch (error) {
    process.stderr.write(`${error instanceof DomainError ? error.safeDetail : "Environment verification failed."}\n`);
    process.exitCode = 1;
  }
}
