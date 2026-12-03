export type { PublicConfig } from "./contracts";

export function readPublicConfig(env: { NEXT_PUBLIC_APP_URL?: string }): { appUrl?: string } {
  return { appUrl: env.NEXT_PUBLIC_APP_URL?.trim() || undefined };
}
