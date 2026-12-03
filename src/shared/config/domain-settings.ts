export type DomainLimits = {
  maxUploadBytes?: number;
  maxPageSize?: number;
};

export type DomainLimitsPort = {
  getLimits(): Promise<DomainLimits>;
};

