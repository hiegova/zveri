import { sanitizeDiagnosticMetadata } from "@/src/shared/errors/sanitize";

export function diagnosticContext(input: { requestId: string; operation: string; details?: unknown }) {
  return sanitizeDiagnosticMetadata({
    requestId: input.requestId,
    operation: input.operation,
    details: input.details,
  });
}
