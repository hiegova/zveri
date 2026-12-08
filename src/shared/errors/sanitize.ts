import { isErrorCode } from "./error-codes";

const sensitiveKeyPattern = /(token|secret|password|authorization|cookie|api[-_]?key|private.?key|content)/i;
const requestIdPattern = /^[\x20-\x7E]{1,128}$/;
const metadataIdentifierPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const maxDiagnosticDepth = 4;
const maxDiagnosticKeys = 32;
const maxDiagnosticArrayItems = 20;

const diagnosticMetadataKeys = new Set([
  "requestId",
  "operation",
  "code",
  "status",
  "component",
  "dependency",
  "outcome",
  "retryable",
  "durationMs",
  "details",
]);
const diagnosticDetailKeys = new Set([
  "code",
  "status",
  "component",
  "dependency",
  "outcome",
  "retryable",
  "durationMs",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function boundedString(value: string): string {
  return value.length > 512 ? `${value.slice(0, 512)}…` : value;
}

export function sanitizeDiagnosticValue(
  value: unknown,
  seen = new WeakSet<object>(),
  depth = 0,
): unknown {
  if (typeof value === "string") return boundedString(value);

  if (Array.isArray(value)) {
    if (depth >= maxDiagnosticDepth) return "[TRUNCATED]";
    if (seen.has(value)) return "[REDACTED]";
    seen.add(value);
    return value.slice(0, maxDiagnosticArrayItems).map((item) => sanitizeDiagnosticValue(item, seen, depth + 1));
  }

  if (isRecord(value)) {
    if (depth >= maxDiagnosticDepth) return "[TRUNCATED]";
    if (seen.has(value)) return "[REDACTED]";
    seen.add(value);
    return Object.fromEntries(
      Object.entries(value).slice(0, maxDiagnosticKeys).map(([key, item]) => [
        key,
        sensitiveKeyPattern.test(key) ? "[REDACTED]" : sanitizeDiagnosticValue(item, seen, depth + 1),
      ]),
    );
  }

  return value;
}

function sanitizeAllowlistedRecord(
  value: unknown,
  allowedKeys: ReadonlySet<string>,
): Record<string, unknown> {
  if (!isRecord(value)) return {};

  const result: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value).slice(0, maxDiagnosticKeys)) {
    if (sensitiveKeyPattern.test(key)) {
      result[key] = "[REDACTED]";
      continue;
    }
    if (!allowedKeys.has(key)) continue;

    const safeItem = sanitizeDiagnosticMetadataField(key, item);
    if (safeItem !== undefined) result[key] = safeItem;
  }
  return result;
}

function sanitizeDiagnosticMetadataField(key: string, value: unknown): unknown {
  switch (key) {
    case "requestId":
      return typeof value === "string" && requestIdPattern.test(value) ? value : undefined;
    case "operation":
    case "component":
    case "dependency":
    case "outcome":
      return typeof value === "string" && metadataIdentifierPattern.test(value) ? value : undefined;
    case "code":
      return isErrorCode(value) ? value : undefined;
    case "status":
      return typeof value === "number" && Number.isInteger(value) && value >= 100 && value <= 599 ? value : undefined;
    case "retryable":
      return typeof value === "boolean" ? value : undefined;
    case "durationMs":
      return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 86_400_000 ? value : undefined;
    case "details":
      return sanitizeDiagnosticDetails(value);
    default:
      return undefined;
  }
}

/**
 * Keep only the metadata that the diagnostics contract has reviewed as safe.
 * Arbitrary objects are not made safe by recursively matching key names: they
 * are omitted at this boundary, while known secret-shaped fields remain as a
 * redacted marker for operational visibility.
 */
export function sanitizeDiagnosticMetadata(value: unknown): Record<string, unknown> {
  return sanitizeAllowlistedRecord(value, diagnosticMetadataKeys);
}

export function sanitizeDiagnosticDetails(value: unknown): Record<string, unknown> {
  return sanitizeAllowlistedRecord(value, diagnosticDetailKeys);
}

