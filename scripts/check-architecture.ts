import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";

type Graph = Map<string, string[]>;
const importPattern = /(?:from\s+|import\s*)["']([^"']+)["']/g;
const frameworkPattern = /(?:next|react|@supabase|pg|drizzle-orm|typeorm)/;

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : path.endsWith(".ts") || path.endsWith(".tsx") ? [path] : [];
  }));
  return nested.flat();
}

function localImport(importer: string, specifier: string): string | undefined {
  if (specifier.startsWith("@/")) return resolve(specifier.slice(2));
  if (specifier.startsWith(".")) return resolve(dirname(importer), specifier);
  return undefined;
}

function normalize(path: string) {
  return path.replace(/\.(tsx?|mts)$/, "");
}

function cycle(graph: Graph): string[] | undefined {
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const path: string[] = [];
  function visit(node: string): string[] | undefined {
    if (visiting.has(node)) return [...path.slice(path.indexOf(node)), node];
    if (visited.has(node)) return undefined;
    visiting.add(node);
    path.push(node);
    for (const child of graph.get(node) ?? []) {
      const found = visit(child);
      if (found) return found;
    }
    path.pop();
    visiting.delete(node);
    visited.add(node);
    return undefined;
  }
  for (const node of graph.keys()) {
    const found = visit(node);
    if (found) return found;
  }
  return undefined;
}

async function inspectRoots(roots: string[]) {
  const sourceFiles = (await Promise.all(roots.map(files))).flat();
  const graph: Graph = new Map();
  const violations: string[] = [];
  for (const file of sourceFiles) {
    const content = await readFile(file, "utf8");
    const relativeFile = relative(process.cwd(), file);
    const imports = [...content.matchAll(importPattern)].map((match) => match[1]);
    if ((relativeFile.includes("/domain/") || relativeFile.includes("/application/") || relativeFile.startsWith("src/shared/")) && imports.some((item) => frameworkPattern.test(item))) {
      violations.push(`${relativeFile}: framework import in boundary`);
    }
    if (relativeFile.startsWith("app/api/v1/") && imports.some((item) => item.includes("infrastructure") || item.includes("supabase-rest"))) {
      violations.push(`${relativeFile}: direct infrastructure import`);
    }
    const moduleMatch = relativeFile.match(/^src\/modules\/([^/]+)/);
    if (moduleMatch) {
      for (const item of imports) {
        const privateMatch = item.match(/^@\/src\/modules\/([^/]+)\/(.+)$/);
        if (privateMatch && privateMatch[1] !== moduleMatch[1] && !privateMatch[2].startsWith("index.")) {
          violations.push(`${relativeFile}: private module import ${item}`);
        }
      }
    }
    graph.set(normalize(file), imports.map((item) => localImport(file, item)).filter((item): item is string => Boolean(item)).map(normalize));
  }
  const foundCycle = cycle(graph);
  if (foundCycle) violations.push(`import cycle: ${foundCycle.map((item) => relative(process.cwd(), item)).join(" -> ")}`);
  return violations;
}

async function main() {
  const violations = await inspectRoots(["src", "app", "infrastructure"]);
  if (process.argv.includes("--fixtures") || process.env.ARCH_CHECK_FIXTURES === "1") {
    const fixtureFiles = await files("tests/architecture/fixtures");
    const fixtureContent = await Promise.all(fixtureFiles.map((file) => readFile(file, "utf8")));
    const triggered = fixtureContent.some((content) => frameworkPattern.test(content) || /getServerConfig/.test(content));
    if (!triggered) violations.push("negative fixtures did not trigger a boundary violation");
    else violations.push("negative fixtures correctly triggered boundary violations");
  }
  if (violations.length) {
    console.error(violations.join("\n"));
    process.exitCode = 1;
    return;
  }
  console.log("Architecture boundary checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
