import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { decodeCharacterCursor } from "@/src/shared/application/pagination";
import type { Character } from "@/src/shared/types/index.types";

mock.module("server-only", { namedExports: {} });
const repositoryModule = import("@/infrastructure/postgres/characters");

const workspaceId = "00000000-0000-0000-0000-000000000010" as Character["workspaceId"];

function row(id: string, version: number) {
  return {
    id,
    workspace_id: workspaceId,
    slug: `slug-${id}`,
    name: id,
    summary: "",
    description: "",
    metadata: {},
    status: "active" as const,
    version,
    created_at: "2026-12-08T00:00:00.000Z",
    updated_at: "2026-12-08T00:00:00.000Z",
  };
}

test("PostgreSQL adapter walks every stable version/id page, including ties", async () => {
  const syntheticRows = [
    row("00000000-0000-0000-0000-000000000005", 2),
    row("00000000-0000-0000-0000-000000000004", 2),
    row("00000000-0000-0000-0000-000000000003", 2),
    row("00000000-0000-0000-0000-000000000002", 1),
    row("00000000-0000-0000-0000-000000000001", 1),
  ];
  const requests: URL[] = [];
  const originalFetch = globalThis.fetch;
  const originalEnvironment = process.env.ZVERI_ENV;
  const originalSupabaseUrl = process.env.SUPABASE_URL;
  const originalServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const originalStorageBucket = process.env.SUPABASE_STORAGE_BUCKET;

  process.env.ZVERI_ENV = "testing";
  process.env.SUPABASE_URL = "https://synthetic.supabase.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "synthetic-test-key";
  process.env.SUPABASE_STORAGE_BUCKET = "synthetic-bucket";
  // The fetch replacement is scoped to this test and restored in finally; it never reaches a target.
  globalThis.fetch = async (input) => {
    const requestUrl = new URL(String(input));
    requests.push(requestUrl);
    const limit = Number(requestUrl.searchParams.get("limit"));
    const or = requestUrl.searchParams.get("or");
    const match = or?.match(/^\(version\.lt\.(\d+),and\(version\.eq\.(\d+),id\.lt\.([^\)]+)\)\)$/);
    const filteredRows = match
      ? syntheticRows.filter((item) => item.version < Number(match[1]) || (item.version === Number(match[2]) && item.id < match[3]))
      : syntheticRows;
    return Response.json(filteredRows.slice(0, limit));
  };

  try {
    const { PostgrestCharacterRepository } = await repositoryModule;
    const repository = new PostgrestCharacterRepository();
    const pageIds: string[] = [];
    let cursor: ReturnType<typeof decodeCharacterCursor>;

    do {
      const page = await repository.list({ workspaceId, cursor, limit: 2 });
      pageIds.push(...page.items.map((item) => item.id));
      cursor = decodeCharacterCursor(page.nextCursor);
    } while (cursor);

    assert.deepEqual(pageIds, syntheticRows.map((item) => item.id));
    assert.equal(requests.length, 3);
    assert.equal(requests[0]?.searchParams.get("order"), "version.desc,id.desc");
    assert.equal(requests[1]?.searchParams.get("or"), "(version.lt.2,and(version.eq.2,id.lt.00000000-0000-0000-0000-000000000004))");
    assert.equal(requests[2]?.searchParams.get("or"), "(version.lt.1,and(version.eq.1,id.lt.00000000-0000-0000-0000-000000000002))");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnvironment === undefined) delete process.env.ZVERI_ENV;
    else process.env.ZVERI_ENV = originalEnvironment;
    if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalSupabaseUrl;
    if (originalServiceRoleKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceRoleKey;
    if (originalStorageBucket === undefined) delete process.env.SUPABASE_STORAGE_BUCKET;
    else process.env.SUPABASE_STORAGE_BUCKET = originalStorageBucket;
  }
});

test("legacy UUID continuation keeps the previous order and plain cursor to the end", async () => {
  const syntheticRows = [
    row("00000000-0000-0000-0000-000000000005", 0),
    row("00000000-0000-0000-0000-000000000004", 2),
    row("00000000-0000-0000-0000-000000000003", 1),
    row("00000000-0000-0000-0000-000000000002", 3),
    row("00000000-0000-0000-0000-000000000001", 4),
  ];
  const requests: URL[] = [];
  const originalFetch = globalThis.fetch;
  const originalEnvironment = process.env.ZVERI_ENV;
  const originalSupabaseUrl = process.env.SUPABASE_URL;
  const originalServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const originalStorageBucket = process.env.SUPABASE_STORAGE_BUCKET;

  process.env.ZVERI_ENV = "testing";
  process.env.SUPABASE_URL = "https://synthetic.supabase.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "synthetic-test-key";
  process.env.SUPABASE_STORAGE_BUCKET = "synthetic-bucket";
  globalThis.fetch = async (input) => {
    const requestUrl = new URL(String(input));
    requests.push(requestUrl);
    const limit = Number(requestUrl.searchParams.get("limit"));
    const legacyId = requestUrl.searchParams.get("id")?.match(/^lt\.(.+)$/)?.[1];
    const filteredRows = legacyId ? syntheticRows.filter((item) => item.id < legacyId) : syntheticRows;
    return Response.json(filteredRows.slice(0, limit));
  };

  try {
    const { PostgrestCharacterRepository } = await repositoryModule;
    const repository = new PostgrestCharacterRepository();
    const pageIds: string[] = [];
    let cursor = "00000000-0000-0000-0000-000000000006";

    do {
      const page = await repository.list({ workspaceId, cursor: { kind: "legacy", id: cursor }, limit: 2 });
      pageIds.push(...page.items.map((item) => item.id));
      assert.equal(page.nextCursor === null || /^[0-9a-f-]{36}$/i.test(page.nextCursor), true);
      cursor = page.nextCursor ?? "";
    } while (cursor);

    assert.deepEqual(pageIds, syntheticRows.map((item) => item.id));
    assert.equal(requests.length, 3);
    assert.equal(requests.every((requestUrl) => requestUrl.searchParams.get("order") === "created_at.desc,id.desc"), true);
    assert.equal(requests[1]?.searchParams.get("id"), "lt.00000000-0000-0000-0000-000000000004");
    assert.equal(requests[2]?.searchParams.get("id"), "lt.00000000-0000-0000-0000-000000000002");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnvironment === undefined) delete process.env.ZVERI_ENV;
    else process.env.ZVERI_ENV = originalEnvironment;
    if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalSupabaseUrl;
    if (originalServiceRoleKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceRoleKey;
    if (originalStorageBucket === undefined) delete process.env.SUPABASE_STORAGE_BUCKET;
    else process.env.SUPABASE_STORAGE_BUCKET = originalStorageBucket;
  }
});

test("PostgreSQL adapter emits the agreed cursor format only when another page exists", async () => {
  const originalFetch = globalThis.fetch;
  const originalEnvironment = process.env.ZVERI_ENV;
  const originalSupabaseUrl = process.env.SUPABASE_URL;
  const originalServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const originalStorageBucket = process.env.SUPABASE_STORAGE_BUCKET;

  process.env.ZVERI_ENV = "testing";
  process.env.SUPABASE_URL = "https://synthetic.supabase.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "synthetic-test-key";
  process.env.SUPABASE_STORAGE_BUCKET = "synthetic-bucket";
  globalThis.fetch = async () => Response.json([
    row("00000000-0000-0000-0000-000000000002", 0),
    row("00000000-0000-0000-0000-000000000001", 0),
    row("00000000-0000-0000-0000-000000000000", 0),
  ]);

  try {
    const { PostgrestCharacterRepository } = await repositoryModule;
    const result = await new PostgrestCharacterRepository().list({ workspaceId, limit: 2 });
    assert.equal(result.items.length, 2);
    assert.deepEqual(decodeCharacterCursor(result.nextCursor), {
      kind: "composite",
      id: "00000000-0000-0000-0000-000000000001",
      version: 0,
    });
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnvironment === undefined) delete process.env.ZVERI_ENV;
    else process.env.ZVERI_ENV = originalEnvironment;
    if (originalSupabaseUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalSupabaseUrl;
    if (originalServiceRoleKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceRoleKey;
    if (originalStorageBucket === undefined) delete process.env.SUPABASE_STORAGE_BUCKET;
    else process.env.SUPABASE_STORAGE_BUCKET = originalStorageBucket;
  }
});
