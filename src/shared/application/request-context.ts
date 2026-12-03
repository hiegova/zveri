import { requestIdFrom } from "@/src/shared/errors/problem-details";
import { DomainError } from "@/src/shared/errors/domain-error";
import type { AuthPort, RequestContext } from "./ports";

export async function requireRequestContext(
  request: Request,
  auth: AuthPort,
): Promise<RequestContext> {
  const identity = await auth.authenticate(request);
  if (!identity) {
    throw new DomainError("unauthenticated", "Authentication is required.");
  }
  return { requestId: requestIdFrom(request), identity };
}

