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

function identifier(env: Env, name: string, requiredValue = false): string | undefined {
  const value = env[name]?.trim();
  if (!value) {
    if (requiredValue) {
      throw new DomainError("configuration_invalid", `Missing required configuration: ${name}.`);
    }
    return undefined;
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(value)) {
    throw new DomainError("configuration_invalid", `${name} must be a safe identifier.`);
  }
  return value;
}

function positiveInteger(env: Env, name: string): number | undefined {
  const value = env[name]?.trim();
  if (!value) {
    return undefined;
  }
  if (!/^\d+$/.test(value)) {
    throw new DomainError("configuration_invalid", `${name} must be a positive integer.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new DomainError("configuration_invalid", `${name} must be a positive integer.`);
  }
  return parsed;
}

export function parseEnvironment(env: Env): Environment {
  const value = env.ZVERI_ENV;
  if (value !== "development" && value !== "test" && value !== "testing" && value !== "production" && value !== "preview") {
    throw new DomainError("configuration_invalid", "ZVERI_ENV must be development, test, testing, production or preview.");
  }
  return value;
}

function url(env: Env, name: string): URL {
  const value = required(env, name);
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new DomainError("configuration_invalid", `${name} must use an HTTP or HTTPS URL.`);
    }
    return parsed;
  } catch (error) {
    if (error instanceof DomainError) {
      throw error;
    }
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
  const parsedEnvironment = parseEnvironment(env);
  if (parsedEnvironment === "preview") {
    throw new DomainError("configuration_invalid", "Preview environment is disabled until independent non-production Supabase is verified.");
  }
  return {
    environment: parsedEnvironment,
    supabaseUrl: url(env, "SUPABASE_URL"),
    serviceRoleKey: required(env, "SUPABASE_SERVICE_ROLE_KEY") as Secret,
    storageBucket: identifier(env, "SUPABASE_STORAGE_BUCKET", true) as string,
    supabaseProjectRef: identifier(env, "SUPABASE_PROJECT_REF"),
    supabaseRegion: identifier(env, "SUPABASE_REGION"),
    supabaseAuthRef: identifier(env, "SUPABASE_AUTH_REF"),
    registrationPolicy: registrationPolicy(env),
    domainLimits: {
      maxUploadBytes: positiveInteger(env, "ZVERI_MAX_UPLOAD_BYTES"),
      maxPageSize: positiveInteger(env, "ZVERI_MAX_PAGE_SIZE"),
    },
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
    expectedTargetFingerprint: env.ZVERI_EXPECTED_TARGET?.trim() as TargetIdentity | undefined,
    legacyWorkspaceId,
    legacyIdentitySubject,
  };
}

export function parsePublicConfig(env: Env): PublicConfig {
  return { appUrl: env.NEXT_PUBLIC_APP_URL?.trim() || undefined };
}

