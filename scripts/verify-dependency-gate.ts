import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { evaluateDependencyReleaseGate, type DependencyFinding, type DependencySeverity } from "@/src/shared/config/dependency-gate";

type AuditVia = { source?: number; name?: string; dependency?: string; range?: string; severity?: DependencySeverity; url?: string } | string;
type AuditVulnerability = {
  name: string;
  severity: DependencySeverity;
  range?: string;
  via?: AuditVia[];
  nodes?: string[];
  fixAvailable?: boolean | { name?: string; version?: string };
};
type AuditReport = { vulnerabilities?: Record<string, AuditVulnerability>; metadata?: unknown };

function installedVersion(packageLock: Record<string, unknown>, nodePath: string | undefined) {
  const packages = packageLock.packages as Record<string, { version?: string; dev?: boolean }> | undefined;
  const packageEntry = nodePath ? packages?.[nodePath] : undefined;
  return { version: packageEntry?.version ?? "unknown", developmentOnly: packageEntry?.dev === true };
}

export function parseAuditReport(report: AuditReport, scope: "production" | "full", lockfile: Record<string, unknown>): DependencyFinding[] {
  const findings: DependencyFinding[] = [];
  for (const [packageName, vulnerability] of Object.entries(report.vulnerabilities ?? {})) {
    const advisories = (vulnerability.via ?? []).filter((entry): entry is Exclude<AuditVia, string> => typeof entry === "object");
    const entries = advisories.length ? advisories : [{ name: packageName, range: vulnerability.range, severity: vulnerability.severity }];
    for (const advisory of entries) {
      const nodePath = vulnerability.nodes?.[0];
      const advisoryId = advisory.source ? `npm:${advisory.source}` : `npm:${packageName}`;
      const installed = installedVersion(lockfile, nodePath);
      findings.push({
        advisoryId,
        packageName,
        installedVersion: installed.version,
        severity: advisory.severity ?? vulnerability.severity,
        dependencyPath: nodePath ?? packageName,
        affectedRange: advisory.range ?? vulnerability.range ?? "unknown",
        sourceUrl: advisory.url,
        applicationApplicability: scope === "production" ? "production" : installed.developmentOnly ? "development-only" : "reachable-unknown",
        remediation: vulnerability.fixAvailable ? "update" : undefined,
      });
    }
  }
  return findings;
}

function runAudit(args: string[]) {
  const result = spawnSync("npm", ["audit", ...args, "--json"], { encoding: "utf8" });
  try {
    return { exitCode: result.status ?? 1, report: JSON.parse(result.stdout || "{}") as AuditReport };
  } catch {
    return { exitCode: result.status ?? 1, report: {} as AuditReport };
  }
}

export function collectDependencyFindings(lockfilePath = "package-lock.json") {
  const lockfile = JSON.parse(readFileSync(lockfilePath, "utf8")) as Record<string, unknown>;
  const production = runAudit(["--omit=dev"]);
  const full = runAudit([]);
  const findings = [...parseAuditReport(production.report, "production", lockfile), ...parseAuditReport(full.report, "full", lockfile)];
  const unique = new Map(findings.map((finding) => [`${finding.advisoryId}:${finding.packageName}:${finding.applicationApplicability}`, finding]));
  return { findings: [...unique.values()], productionExitCode: production.exitCode, fullExitCode: full.exitCode };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = collectDependencyFindings();
  const gate = evaluateDependencyReleaseGate(result.findings);
  process.stdout.write(`${JSON.stringify({ ...result, gate }, null, 2)}\n`);
  process.exitCode = gate.decision === "blocked" ? 1 : 0;
}
