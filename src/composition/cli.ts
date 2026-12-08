import { parseCliConfig } from "@/src/shared/config/schema";
import type { CliConfig } from "@/src/shared/config/contracts";

export function createCliComposition(): CliConfig {
  return parseCliConfig(process.env);
}
