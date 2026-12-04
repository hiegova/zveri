import type { DomainLimits } from "./contracts";

export type { DomainLimits } from "./contracts";

export type DomainLimitsPort = {
  getLimits(): Promise<DomainLimits>;
};

