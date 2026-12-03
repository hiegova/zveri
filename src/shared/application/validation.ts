import { DomainError } from "@/src/shared/errors/domain-error";
import type { CharacterCreateInput, CharacterPatchInput, JsonValue } from "@/src/shared/types/index.types";

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new DomainError("validation_failed", "Request body must be an object.");
  }
  return value as Record<string, unknown>;
}

export async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch (error) {
    throw new DomainError("malformed_request", "Request body must contain valid JSON.", { cause: error });
  }
}

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    throw new DomainError("validation_failed", `Field ${field} must be a string.`, { fieldErrors: [{ field, code: "type" }] });
  }
  return value;
}

export function parseCharacterCreate(value: unknown): CharacterCreateInput {
  const body = record(value);
  const slug = body.slug;
  if (typeof slug !== "string" || slug.trim() === "") {
    throw new DomainError("validation_failed", "Field slug is required.", { fieldErrors: [{ field: "slug", code: "required" }] });
  }
  const metadata = body.metadata;
  if (metadata !== undefined && (typeof metadata !== "object" || metadata === null || Array.isArray(metadata))) {
    throw new DomainError("validation_failed", "Field metadata must be a JSON object.", { fieldErrors: [{ field: "metadata", code: "type" }] });
  }
  return {
    slug: slug.trim(),
    name: optionalString(body.name, "name"),
    summary: optionalString(body.summary, "summary"),
    description: optionalString(body.description, "description"),
    metadata: metadata as JsonValue | undefined,
  };
}

export function parseCharacterPatch(value: unknown): CharacterPatchInput {
  const body = record(value);
  const keys = ["name", "summary", "description", "metadata"];
  if (!keys.some((key) => key in body)) {
    throw new DomainError("validation_failed", "Patch body must contain at least one supported field.");
  }
  const metadata = body.metadata;
  if (metadata !== undefined && (typeof metadata !== "object" || metadata === null || Array.isArray(metadata))) {
    throw new DomainError("validation_failed", "Field metadata must be a JSON object.", { fieldErrors: [{ field: "metadata", code: "type" }] });
  }
  return {
    name: optionalString(body.name, "name"),
    summary: optionalString(body.summary, "summary"),
    description: optionalString(body.description, "description"),
    metadata: metadata as JsonValue | undefined,
  };
}

export function parseLimit(value: string | null): number {
  if (value === null || value === "") return 25;
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new DomainError("validation_failed", "limit must be an integer from 1 to 100.", { fieldErrors: [{ field: "limit", code: "range" }] });
  }
  return limit;
}

