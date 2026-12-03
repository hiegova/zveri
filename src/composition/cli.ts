import { getCliConfig } from "@/src/shared/config";
import type { CliConfig } from "@/src/shared/config/contracts";

export function createCliComposition(): CliConfig {
  return getCliConfig();
}
