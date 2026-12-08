import { sanitizeDiagnosticMetadata } from "@/src/shared/errors/sanitize";

export function redactDiagnostics(value: unknown): unknown {
  return sanitizeDiagnosticMetadata(value);
}
