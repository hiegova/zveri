const sensitiveKeyPattern = /(token|secret|password|authorization|apikey|private.?key|content)/i;

export function sanitizeDiagnosticValue(value: unknown): unknown {
  if (typeof value === "string") {
    return value.length > 512 ? `${value.slice(0, 512)}…` : value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 20).map(sanitizeDiagnosticValue);
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(record).map(([key, item]) => [
        key,
        sensitiveKeyPattern.test(key) ? "[REDACTED]" : sanitizeDiagnosticValue(item),
      ]),
    );
  }

  return value;
}

