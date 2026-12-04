import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assertStableObjectKey } from "@/src/shared/config/storage";

test("Storage adapter rejects URL-like object identifiers", () => {
  assert.throws(() => assertStableObjectKey("https://example.invalid/signed?token=secret"), /stable path/);
  assert.equal(assertStableObjectKey("workspace-a/image.png"), "workspace-a/image.png");
});

test("bucket verification does not auto-provision a duplicate bucket", () => {
  const source = readFileSync("lib/supabase-rest.ts", "utf8");
  const bucketFunction = source.slice(source.indexOf("export async function ensureStorageBucket"), source.indexOf("export async function uploadStorageObject"));
  assert.equal(bucketFunction.includes('method: "POST"'), false);
  assert.equal(bucketFunction.includes("/storage/v1/bucket/${encodeURIComponent(config.storageBucket)}"), true);
});
