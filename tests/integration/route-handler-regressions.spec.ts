import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { NextRequest } from "next/server";
import { CharacterUseCases } from "@/src/modules/characters/application/use-cases";
import type { CharacterRepository } from "@/src/shared/application/ports";
import { encodeCursor } from "@/src/shared/application/pagination";
import type { Character } from "@/src/shared/types/index.types";

let authMode: "unauthenticated" | "authenticated" = "unauthenticated";
const syntheticCharacter = {
  id: "00000000-0000-0000-0000-000000000001",
  workspaceId: "00000000-0000-0000-0000-000000000010",
  slug: "synthetic-character",
  name: "Synthetic character",
  summary: "",
  description: "",
  metadata: {},
  status: "active",
  version: 3,
  createdAt: "2026-12-08T00:00:00.000Z",
  updatedAt: "2026-12-08T00:00:00.000Z",
} as Character;
let characterPage: { items: Character[]; nextCursor: string | null } = { items: [], nextCursor: null };
const characterQueries: unknown[] = [];
const characterRepository: CharacterRepository = {
  async list(query) {
    characterQueries.push(query);
    return characterPage;
  },
  async create() { return syntheticCharacter; },
  async get() { return syntheticCharacter; },
  async update() { return syntheticCharacter; },
};

// Route modules import server-only guards that Next.js resolves in the app
// runtime; direct handler tests replace only that guard and the composition
// root, never the application error mapping or response code.
mock.module("server-only", { namedExports: {} });
mock.module("@/src/composition/server", {
  namedExports: {
    createServerComposition: () => ({
      auth: {
        authenticate: async () => authMode === "authenticated"
          ? { subject: "synthetic-subject", workspaceId: syntheticCharacter.workspaceId }
          : null,
      },
      characters: {
        list: (...args: Parameters<CharacterUseCases["list"]>) => new CharacterUseCases(characterRepository).list(...args),
      },
      jobs: {},
      backup: { getCharacterFile: async () => null },
      fileStorage: { get: async () => new Response(null, { status: 404 }) },
    }),
  },
});

const charactersRoutePromise = import("@/app/api/v1/characters/route");
const mediaRoutePromise = import("@/app/api/media/[kind]/route");

test("characters GET handler returns a correlated 401 Problem Details response", async () => {
  authMode = "unauthenticated";
  const charactersRoute = await charactersRoutePromise;
  const response = await charactersRoute.GET(new NextRequest("https://example.test/api/v1/characters", {
    headers: { "x-request-id": "req-route-401" },
  }));

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
  assert.equal(response.headers.get("x-request-id"), "req-route-401");
  assert.deepEqual(await response.json(), {
    type: "https://zveri.example/problems/unauthenticated",
    title: "Authentication required",
    status: 401,
    detail: "Authentication is required.",
    instance: "/api/v1/characters",
    code: "unauthenticated",
    requestId: "req-route-401",
  });
});

test("characters POST handler returns a correlated 403 Problem Details response", async () => {
  authMode = "authenticated";
  const charactersRoute = await charactersRoutePromise;
  const response = await charactersRoute.POST(new NextRequest("https://example.test/api/v1/characters", {
    method: "POST",
    headers: {
      origin: "https://synthetic.invalid",
      "x-request-id": "req-route-403",
    },
    body: "{}",
  }));

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
  assert.equal(response.headers.get("x-request-id"), "req-route-403");
  assert.deepEqual(await response.json(), {
    type: "https://zveri.example/problems/forbidden",
    title: "Access denied",
    status: 403,
    detail: "You do not have permission to perform this operation.",
    instance: "/api/v1/characters",
    code: "forbidden",
    requestId: "req-route-403",
  });
});

test("characters GET handler keeps a legacy UUID continuation and response format", async () => {
  authMode = "authenticated";
  characterQueries.length = 0;
  characterPage = { items: [syntheticCharacter], nextCursor: syntheticCharacter.id };
  const charactersRoute = await charactersRoutePromise;
  const response = await charactersRoute.GET(new NextRequest(`https://example.test/api/v1/characters?cursor=${syntheticCharacter.id}&limit=1`, {
    headers: { "x-request-id": "req-route-legacy" },
  }));

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/json");
  assert.deepEqual(await response.json(), {
    data: [syntheticCharacter],
    pagination: { nextCursor: syntheticCharacter.id },
  });
  assert.deepEqual(characterQueries[0], {
    workspaceId: syntheticCharacter.workspaceId,
    cursor: { kind: "legacy", id: syntheticCharacter.id },
    limit: 1,
  });
});

test("characters GET handler rejects a composite cursor with an invalid UUID", async () => {
  authMode = "authenticated";
  characterQueries.length = 0;
  const charactersRoute = await charactersRoutePromise;
  const cursor = encodeCursor({ id: "not-a-uuid", version: 0 });
  const response = await charactersRoute.GET(new NextRequest(`https://example.test/api/v1/characters?cursor=${cursor}`, {
    headers: { "x-request-id": "req-route-invalid-cursor" },
  }));

  assert.equal(response.status, 422);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
  assert.equal(response.headers.get("x-request-id"), "req-route-invalid-cursor");
  assert.deepEqual((await response.json()).errors, [{ field: "cursor", code: "invalid" }]);
  assert.equal(characterQueries.length, 0);
});

test("characters GET handler rejects a composite cursor with an invalid version", async () => {
  authMode = "authenticated";
  characterQueries.length = 0;
  const charactersRoute = await charactersRoutePromise;
  const cursor = encodeCursor({ id: syntheticCharacter.id, version: -1 });
  const response = await charactersRoute.GET(new NextRequest(`https://example.test/api/v1/characters?cursor=${cursor}`, {
    headers: { "x-request-id": "req-route-invalid-version" },
  }));

  assert.equal(response.status, 422);
  assert.equal(response.headers.get("x-request-id"), "req-route-invalid-version");
  assert.deepEqual((await response.json()).errors, [{ field: "cursor", code: "invalid" }]);
  assert.equal(characterQueries.length, 0);
});

test("characters GET handler preserves empty, last, equal-version, and exact-limit pages", async () => {
  authMode = "authenticated";
  const charactersRoute = await charactersRoutePromise;
  const equalVersionCharacters = [
    syntheticCharacter,
    { ...syntheticCharacter, id: "00000000-0000-0000-0000-000000000002", slug: "synthetic-character-2" },
  ] as Character[];
  const cases = [
    { name: "empty", items: [], nextCursor: null },
    { name: "last", items: [syntheticCharacter], nextCursor: null },
    { name: "equal-version", items: equalVersionCharacters, nextCursor: encodeCursor({ id: equalVersionCharacters[1].id, version: 3 }) },
    { name: "exact-limit", items: equalVersionCharacters, nextCursor: null },
  ];

  for (const page of cases) {
    characterPage = { items: page.items, nextCursor: page.nextCursor };
    const response = await charactersRoute.GET(new NextRequest(`https://example.test/api/v1/characters?limit=${page.items.length || 1}`, {
      headers: { "x-request-id": `req-route-${page.name}` },
    }));
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(body.data, page.items);
    assert.equal(body.pagination.nextCursor, page.nextCursor);
  }
});

test("legacy media GET handler preserves the correlated JSON 404 response", async () => {
  const mediaRoute = await mediaRoutePromise;
  const response = await mediaRoute.GET(
    new Request("https://example.test/api/media/image", { headers: { "x-request-id": "req-route-media-404" } }),
    { params: Promise.resolve({ kind: "image" }) },
  );

  assert.equal(response.status, 404);
  assert.equal(response.headers.get("content-type"), "application/json");
  assert.equal(response.headers.get("x-request-id"), "req-route-media-404");
  assert.deepEqual(await response.json(), { error: "Media file not found." });
});
