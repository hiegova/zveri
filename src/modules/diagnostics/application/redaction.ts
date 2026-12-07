import { sanitizeDiagnosticMetadata } from "@/src/shared/errors/sanitize";

export { sanitizeDiagnosticDetails, sanitizeDiagnosticMetadata } from "@/src/shared/errors/sanitize";

/** Application diagnostics only expose the reviewed metadata contract. */
export function sanitizeDiagnosticValue(value: unknown): Record<string, unknown> {
  return sanitizeDiagnosticMetadata(value);
}
