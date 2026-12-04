import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("checked configuration and workflow artifacts contain no secret assignments", () => {
  const paths = [
    ".env.example",
    ".github/workflows/wp-003-security-gate.yml",
    ".github/workflows/wp-003-ephemeral.yml",
    "docs/verification/wp-003-secrets.md",
  ];
  const text = paths.map((path) => readFileSync(path, "utf8")).join("\n");
  assert.equal(/SUPABASE_SERVICE_ROLE_KEY\s*=\s*(?!replace-with-local-only-secret)/.test(text), false);
  assert.equal(/POSTGRES_URL_NON_POOLING\s*=\s*postgres(?!ql:\/\/postgres:postgres@127\.0\.0\.1)/.test(text), false);
  assert.equal(/client_secret\s*[:=]\s*[^<\s]/i.test(text), false);
});
