export type DependencySeverity = "low" | "moderate" | "high" | "critical";
export type DependencyApplicability = "production" | "development-only" | "reachable-unknown" | "not-applicable";

export type DependencyFinding = {
  advisoryId: string;
  packageName: string;
  installedVersion: string;
  severity: DependencySeverity;
  dependencyPath: string;
  affectedRange: string;
  sourceUrl?: string;
  applicationApplicability: DependencyApplicability;
  remediation?: "update" | "remove" | "isolate" | "exception";
};

export type DependencyException = {
  approver: string;
  rationale: string;
  compensatingControls: string[];
  expiresAt: string;
  now?: string;
};

export type DependencyReleaseDecision = "clear" | "review" | "blocked" | "excepted";

export type DependencyGateResult = {
  decision: DependencyReleaseDecision;
  blockingFindings: DependencyFinding[];
};

function isBlocking(finding: DependencyFinding) {
  return (
    (finding.severity === "critical" || finding.severity === "high") &&
    (finding.applicationApplicability === "production" || finding.applicationApplicability === "reachable-unknown")
  );
}

export function evaluateDependencyReleaseGate(
  findings: DependencyFinding[],
  exception?: DependencyException,
): DependencyGateResult {
  const blockingFindings = findings.filter(isBlocking);
  if (blockingFindings.length === 0) {
    return {
      decision: findings.some((finding) => finding.applicationApplicability === "development-only") ? "review" : "clear",
      blockingFindings,
    };
  }

  if (exception) {
    const expiresAt = new Date(exception.expiresAt).getTime();
    const now = new Date(exception.now ?? new Date().toISOString()).getTime();
    const complete = Boolean(exception.approver.trim() && exception.rationale.trim() && exception.compensatingControls.length && Number.isFinite(expiresAt));
    if (complete && expiresAt > now) {
      return { decision: "excepted", blockingFindings };
    }
  }

  return { decision: "blocked", blockingFindings };
}
