export type EvidenceResult = "pass" | "fail" | "not-run" | "blocked";
export type EvidenceScope = "local" | "ephemeral" | "production-inventory" | "dependency-audit";

export type EvidenceRecord = {
  evidenceId: string;
  source: string;
  capturedAt: string;
  scope: EvidenceScope;
  result: EvidenceResult;
  redactedSummary: string;
  artifactReference?: string;
  details?: Record<string, unknown>;
};

function redactString(value: string): string {
  let redacted = value.replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]");
  try {
    const url = new URL(redacted);
    if (url.username || url.password) {
      url.username = "";
      url.password = "";
      redacted = `${url.origin}${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    // Non-URL strings are handled by key-based redaction below.
  }
  return redacted;
}

const sensitiveKey = /authorization|cookie|token|secret|password|api[-_]?key|service[-_]?role/i;

function redactRecord(value: unknown, key?: string): unknown {
  if (key && sensitiveKey.test(key)) return "[REDACTED]";
  if (typeof value === "string") return redactString(value);
  if (Array.isArray(value)) return value.map((entry) => redactRecord(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([entryKey, entry]) => [entryKey, redactRecord(entry, entryKey)]));
  }
  return value;
}

export function createEvidenceRecord(input: EvidenceRecord): EvidenceRecord {
  return redactRecord(input) as EvidenceRecord;
}

export function serializeEvidence(record: EvidenceRecord): string {
  return JSON.stringify(createEvidenceRecord(record), null, 2);
}
