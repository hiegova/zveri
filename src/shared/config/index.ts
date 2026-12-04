import "server-only";

import { parseCliConfig, parsePublicConfig, parseServerConfig } from "./schema";

export { parseCliConfig, parsePublicConfig, parseServerConfig } from "./schema";
export type {
  CliConfig,
  DomainLimits,
  PublicConfig,
  RegistrationPolicy,
  Secret,
  ServerConfig,
  TargetIdentity,
} from "./contracts";

export function getServerConfig() {
  return parseServerConfig(process.env);
}

export function getCliConfig() {
  return parseCliConfig(process.env);
}

export function getPublicConfig() {
  return parsePublicConfig(process.env);
}

