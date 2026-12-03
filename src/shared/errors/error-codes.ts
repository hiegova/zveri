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

