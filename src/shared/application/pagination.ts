import { DomainError } from "@/src/shared/errors/domain-error";

export type CursorPayload = { id: string; version: number };

export function encodeCursor(payload: CursorPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function decodeCursor(value: string | null): CursorPayload | undefined {
  if (!value) return undefined;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (!parsed || typeof parsed !== "object") throw new Error("cursor");
    const record = parsed as Record<string, unknown>;
    if (
      typeof record.id !== "string" ||
      record.id.length === 0 ||
      typeof record.version !== "number" ||
      !Number.isSafeInteger(record.version) ||
      record.version < 0
    ) {
      throw new Error("cursor");
    }
    return { id: record.id, version: record.version };
  } catch (error) {
    throw new DomainError("validation_failed", "cursor is invalid.", { cause: error, fieldErrors: [{ field: "cursor", code: "invalid" }] });
  }
}

