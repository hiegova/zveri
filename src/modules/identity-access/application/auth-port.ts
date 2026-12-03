import type { AuthPort } from "@/src/shared/application/ports";

/** Fail-closed placeholder until the identity provider adapter is configured. */
export const unauthenticatedAuth: AuthPort = {
  async authenticate() {
    return null;
  },
};
