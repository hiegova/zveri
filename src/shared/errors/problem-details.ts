import { randomUUID } from "node:crypto";
import { DomainError } from "./domain-error";
import { errorCodes, errorStatuses, type ErrorCode } from "./error-codes";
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

export function requestIdFrom(request: Request): string {
  const supplied = request.headers.get("x-request-id")?.trim();
  return supplied && supplied.length <= 128 ? supplied : `req_${randomUUID()}`;
}

export function toProblemDetails(
  error: unknown,
  request: Request,
  requestId = requestIdFrom(request),
): ProblemDetails {
  if (error instanceof DomainError) {
    const status = errorStatuses[error.code];
    return {
      type: `https://zveri.example/problems/${error.code}`,
      title: titles[error.code],
      status,
      detail: error.safeDetail,
      instance: new URL(request.url).pathname,
      code: error.code,
      requestId,
      ...(error.fieldErrors.length > 0 ? { errors: error.fieldErrors } : {}),
    };
  }

  return {
    type: "https://zveri.example/problems/internal-error",
    title: titles[errorCodes.internalError],
    status: errorStatuses[errorCodes.internalError],
    detail: "The operation could not be completed.",
    instance: new URL(request.url).pathname,
    code: errorCodes.internalError,
    requestId,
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
      "X-Request-ID": requestId,
      "Cache-Control": "no-store",
    },
  });
}

export function requestContextHeaders(request: Request) {
  return { requestId: requestIdFrom(request) };
}

