const sensitiveKeys = /authorization|cookie|token|secret|password|api[-_]?key|service[-_]?role/i;

export function redactDiagnostics(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactDiagnostics);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key, sensitiveKeys.test(key) ? "[REDACTED]" : redactDiagnostics(entry)]),
  );
}
