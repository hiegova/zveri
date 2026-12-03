import { DomainError } from "@/src/shared/errors/domain-error";

function cookieValue(cookie: string, name: string) {
  return cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

export function enforceMutationSecurity(request: Request, options: { requireIdempotencyKey?: boolean; allowedOrigins?: readonly string[] } = {}) {
  const origin = request.headers.get("origin");
  if (origin && !(options.allowedOrigins ?? []).includes(origin)) {
    throw new DomainError("forbidden", "Cross-origin mutation is not allowed.");
  }

  const cookie = request.headers.get("cookie");
  if (cookie && cookieValue(cookie, "csrf_token") !== request.headers.get("x-csrf-token")) {
    throw new DomainError("forbidden", "CSRF validation failed.");
  }

  if (options.requireIdempotencyKey && !request.headers.get("idempotency-key")?.trim()) {
    throw new DomainError("validation_failed", "Idempotency-Key is required for this mutation.", { fieldErrors: [{ field: "Idempotency-Key", code: "required" }] });
  }
}
