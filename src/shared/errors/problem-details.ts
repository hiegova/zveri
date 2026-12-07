import { randomUUID } from "node:crypto";
import { DomainError } from "./domain-error";
import {
  errorCodes,
  errorPublicDetails,
  errorStatuses,
  isErrorCode,
  type ErrorCode,
} from "./error-codes";
import type { ProblemDetails } from "./contracts";

const titles: Record<ErrorCode, string> = {
  malformed_request: "Malformed request",
  validation_failed: "Request validation failed",
  unauthenticated: "Authentication required",
  forbidden: "Access denied",
  not_found: "Resource not found",
  conflict: "Resource conflict",
  precondition_failed: "Precondition failed",
  rate_limited: "Rate limit exceeded",
  dependency_unavailable: "Dependency unavailable",
  configuration_invalid: "Configuration unavailable",
  storage_integrity_failed: "Storage integrity failure",
  internal_error: "Internal server error",
};

// OpenAPI declares X-Request-ID as a string; accept trimmed printable values
// up to the existing bound and generate a safe correlation value otherwise.
const requestIdPattern = /^[\x20-\x7E]{1,128}$/;
const publicFieldNames = new Set([
  "slug",
  "name",
  "summary",
  "description",
  "metadata",
  "limit",
  "cursor",
  "Idempotency-Key",
]);
const publicFieldErrorCodes = new Set(["required", "type", "range", "invalid"]);
const fieldErrorCodePattern = /^[a-z][a-z0-9_.-]{0,63}$/;

export function requestIdFrom(request: Request): string {
  const supplied = request.headers.get("x-request-id")?.trim();
  return supplied && requestIdPattern.test(supplied) ? supplied : `req_${randomUUID()}`;
}

function safeRequestId(request: Request, requestId: string): string {
  return requestIdPattern.test(requestId) ? requestId : requestIdFrom(request);
}

function publicFieldErrors(fieldErrors: readonly unknown[]): readonly { field?: string; code: string }[] {
  return fieldErrors.slice(0, 20).flatMap((fieldError) => {
    if (!fieldError || typeof fieldError !== "object") return [];

    const candidate = fieldError as { field?: unknown; code?: unknown };
    if (typeof candidate.code !== "string" || !fieldErrorCodePattern.test(candidate.code)) return [];
    if (!publicFieldErrorCodes.has(candidate.code)) return [];

    const field = typeof candidate.field === "string" && publicFieldNames.has(candidate.field)
      ? candidate.field
      : undefined;
    return [field ? { field, code: candidate.code } : { code: candidate.code }];
  });
}

function requestPath(request: Request): string | undefined {
  try {
    const pathname = new URL(request.url).pathname;
    return pathname.length <= 2048 ? pathname : pathname.slice(0, 2048);
  } catch {
    return undefined;
  }
}

export function toProblemDetails(
  error: unknown,
  request: Request,
  requestId = requestIdFrom(request),
): ProblemDetails {
  const safeRequest = safeRequestId(request, requestId);
  if (error instanceof DomainError && isErrorCode(error.code)) {
    const status = errorStatuses[error.code];
    const instance = requestPath(request);
    const errors = publicFieldErrors(error.fieldErrors);
    return {
      type: `https://zveri.example/problems/${error.code}`,
      title: titles[error.code],
      status,
      detail: errorPublicDetails[error.code],
      ...(instance ? { instance } : {}),
      code: error.code,
      requestId: safeRequest,
      ...(errors.length > 0 ? { errors } : {}),
    };
  }

  const instance = requestPath(request);
  return {
    type: "https://zveri.example/problems/internal-error",
    title: titles[errorCodes.internalError],
    status: errorStatuses[errorCodes.internalError],
    detail: errorPublicDetails[errorCodes.internalError],
    ...(instance ? { instance } : {}),
    code: errorCodes.internalError,
    requestId: safeRequest,
  };
}

export function problemResponse(
  error: unknown,
  request: Request,
  requestId = requestIdFrom(request),
): Response {
  const problem = toProblemDetails(error, request, requestId);
  return Response.json(problem, {
    status: problem.status,
    headers: {
      "Content-Type": "application/problem+json",
      "X-Request-ID": problem.requestId,
      "Cache-Control": "no-store",
    },
  });
}

export function requestContextHeaders(request: Request) {
  return { requestId: requestIdFrom(request) };
}

