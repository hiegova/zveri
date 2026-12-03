import { DomainError } from "@/src/shared/errors/domain-error";
import type { Environment } from "@/src/shared/types/index.types";
import type {
  CliConfig,
  PublicConfig,
  RegistrationPolicy,
  Secret,
  ServerConfig,
  TargetIdentity,
} from "./contracts";

type Env = Record<string, string | undefined>;

function required(env: Env, name: string): string {
  const value = env[name]?.trim();
  if (!value) {
    throw new DomainError("configuration_invalid", `Missing required configuration: ${name}.`);
  }
  return value;
}

function environment(env: Env): Environment {
  const value = env.ZVERI_ENV;
  if (value !== "development" && value !== "test" && value !== "production") {
    throw new DomainError("configuration_invalid", "ZVERI_ENV must be development, test or production.");
  }
  return value;
}

function url(env: Env, name: string): URL {
  const value = required(env, name);
  try {
    return new URL(value);
  } catch (error) {
    throw new DomainError("configuration_invalid", `${name} must be a valid URL.`, { cause: error });
  }
}

function registrationPolicy(env: Env): RegistrationPolicy {
  const value = env.REGISTRATION_POLICY?.trim() || "closed";
  if (value !== "closed" && value !== "invitation" && value !== "open") {
    throw new DomainError("configuration_invalid", "REGISTRATION_POLICY is invalid.");
  }
  return value;
}

export function parseServerConfig(env: Env): ServerConfig {
  return {
    environment: environment(env),
    supabaseUrl: url(env, "SUPABASE_URL"),
    serviceRoleKey: required(env, "SUPABASE_SERVICE_ROLE_KEY") as Secret,
    registrationPolicy: registrationPolicy(env),
  };
}

export function parseCliConfig(env: Env): CliConfig {
  const server = parseServerConfig(env);
  const legacyWorkspaceId = env.ZVERI_LEGACY_WORKSPACE_ID?.trim() || undefined;
  const legacyIdentitySubject = env.ZVERI_LEGACY_IDENTITY_SUBJECT?.trim() || undefined;
  if ((legacyWorkspaceId && !legacyIdentitySubject) || (!legacyWorkspaceId && legacyIdentitySubject)) {
    throw new DomainError("configuration_invalid", "Legacy Workspace mapping requires both identity values.");
  }
  return {
    ...server,
    target: required(env, "ZVERI_TARGET") as TargetIdentity,
    postgresUrlNonPooling: required(env, "POSTGRES_URL_NON_POOLING") as Secret,
    legacyWorkspaceId,
    legacyIdentitySubject,
  };
}

export function parsePublicConfig(env: Env): PublicConfig {
  return { appUrl: env.NEXT_PUBLIC_APP_URL?.trim() || undefined };
}

