import type { Environment } from "@/src/shared/types/index.types";

export type Secret = string & { readonly __brand: "Secret" };
export type TargetIdentity = string & { readonly __brand: "TargetIdentity" };

export type RegistrationPolicy = "closed" | "invitation" | "open";

export type ServerConfig = {
  environment: Environment;
  supabaseUrl: URL;
  serviceRoleKey: Secret;
  registrationPolicy: RegistrationPolicy;
};

export type CliConfig = ServerConfig & {
  target: TargetIdentity;
  postgresUrlNonPooling: Secret;
  legacyWorkspaceId?: string;
  legacyIdentitySubject?: string;
};

export type PublicConfig = {
  appUrl?: string;
};

