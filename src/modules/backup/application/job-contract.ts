import type { JsonValue, WorkspaceId } from "@/src/shared/types/index.types";
import { DomainError } from "@/src/shared/errors/domain-error";

export type JobStatus = "queued" | "running" | "succeeded" | "failed";
export type Job = { id: string; workspaceId: WorkspaceId; type: string; status: JobStatus; result: JsonValue | null };
export type JobRequest = { type: "backup.export" | "backup.restore"; payload: JsonValue };

export function parseJobRequest(value: unknown): JobRequest {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new DomainError("validation_failed", "Job body must be an object.");
  const record = value as Record<string, unknown>;
  if (record.type !== "backup.export" && record.type !== "backup.restore") throw new DomainError("validation_failed", "Unsupported job type.");
  return { type: record.type, payload: (record.payload ?? {}) as JsonValue };
}
