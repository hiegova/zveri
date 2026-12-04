import type { Environment } from "@/src/shared/types/index.types";

export type Secret = string & { readonly __brand: "Secret" };
export type TargetIdentity = string & { readonly __brand: "TargetIdentity" };

export type RegistrationPolicy = "closed" | "invitation" | "open";

export type DomainLimits = {
  maxUploadBytes?: number;
  maxPageSize?: number;
};

export type ServerConfig = {
  environment: Environment;
  supabaseUrl: URL;
  serviceRoleKey: Secret;
  storageBucket: string;
  supabaseProjectRef?: string;
  supabaseRegion?: string;
  supabaseAuthRef?: string;
  registrationPolicy: RegistrationPolicy;
  domainLimits: DomainLimits;
};

export type CliConfig = ServerConfig & {
  target: TargetIdentity;
  postgresUrlNonPooling: Secret;
  expectedTargetFingerprint?: TargetIdentity;
  legacyWorkspaceId?: string;
  legacyIdentitySubject?: string;
};

export type PublicConfig = {
  appUrl?: string;
};

