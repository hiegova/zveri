export const errorCodes = {
  malformedRequest: "malformed_request",
  validationFailed: "validation_failed",
  unauthenticated: "unauthenticated",
  forbidden: "forbidden",
  notFound: "not_found",
  conflict: "conflict",
  preconditionFailed: "precondition_failed",
  rateLimited: "rate_limited",
  dependencyUnavailable: "dependency_unavailable",
  configurationInvalid: "configuration_invalid",
  storageIntegrityFailed: "storage_integrity_failed",
  internalError: "internal_error",
} as const;

export type ErrorCode = (typeof errorCodes)[keyof typeof errorCodes];

/**
 * Public HTTP details are deliberately selected by code rather than copied
 * from an exception.  Domain errors may retain a more useful internal detail
 * for server-side callers, but transport responses must remain stable and
 * independent of exception text.
 */
export const errorPublicDetails: Record<ErrorCode, string> = {
  malformed_request: "The request could not be understood.",
  validation_failed: "The request contains invalid values.",
  unauthenticated: "Authentication is required.",
  forbidden: "You do not have permission to perform this operation.",
  not_found: "The requested resource was not found.",
  conflict: "The resource state conflicts with this operation.",
  precondition_failed: "The resource has changed. Refresh and retry.",
  rate_limited: "Too many requests. Try again later.",
  dependency_unavailable: "A required service is unavailable.",
  configuration_invalid: "The service is not configured.",
  storage_integrity_failed: "The stored data could not be verified.",
  internal_error: "The operation could not be completed.",
};

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === "string" && Object.values(errorCodes).includes(value as ErrorCode);
}

export const errorStatuses: Record<ErrorCode, number> = {
  malformed_request: 400,
  validation_failed: 422,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  precondition_failed: 412,
  rate_limited: 429,
  dependency_unavailable: 503,
  configuration_invalid: 503,
  storage_integrity_failed: 503,
  internal_error: 500,
};

