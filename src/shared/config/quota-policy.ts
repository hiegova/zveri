export const QUOTA_THRESHOLDS = {
  warning: 70,
  ownerReview: 85,
  blockNonessential: 95,
} as const;

export type QuotaAction = "none" | "warning" | "owner_review" | "block_nonessential";

export type QuotaPolicyInput = {
  usagePercent: number;
};

export type QuotaPolicyResult = {
  usagePercent: number;
  action: QuotaAction;
  paidOverageEnabled: false;
  securityChecksRequired: true;
};

export function evaluateQuotaAction(input: QuotaPolicyInput): QuotaPolicyResult {
  if (!Number.isFinite(input.usagePercent) || input.usagePercent < 0) {
    throw new RangeError("usagePercent must be 0 or greater.");
  }

  const action: QuotaAction =
    input.usagePercent >= QUOTA_THRESHOLDS.blockNonessential
      ? "block_nonessential"
      : input.usagePercent >= QUOTA_THRESHOLDS.ownerReview
        ? "owner_review"
        : input.usagePercent >= QUOTA_THRESHOLDS.warning
          ? "warning"
          : "none";

  return {
    usagePercent: input.usagePercent,
    action,
    paidOverageEnabled: false,
    securityChecksRequired: true,
  };
}
