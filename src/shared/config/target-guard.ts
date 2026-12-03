import { DomainError } from "@/src/shared/errors/domain-error";
import type { Environment } from "@/src/shared/types/index.types";

export type DestructiveOperation = "reset" | "seed" | "restore" | "migration";

export function assertSafeTarget(
  environment: Environment,
  target: string,
  operation: DestructiveOperation,
): void {
  if (!target.trim()) {
    throw new DomainError("configuration_invalid", `Target is required for ${operation}.`);
  }

  if (environment === "production" && operation !== "migration") {
    throw new DomainError("forbidden", `Operation ${operation} is not allowed on production by default.`);
  }
}

