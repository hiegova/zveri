import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { NextRequest } from "next/server";

let authMode: "unauthenticated" | "authenticated" = "unauthenticated";

// Route modules import server-only guards that Next.js resolves in the app
// runtime; direct handler tests replace only that guard and the composition
// root, never the application error mapping or response code.
mock.module("server-only", { namedExports: {} });
mock.module("@/src/composition/server", {
  namedExports: {
    createServerComposition: () => ({
      auth: {
        authenticate: async () => authMode === "authenticated"
          ? { subject: "synthetic-subject", workspaceId: "synthetic-workspace" }
          : null,
      },
      characters: {},
      jobs: {},
      backup: {},
    }),
  },
});
mock.module("@/lib/backup", {
  namedExports: { getCharacterFile: async () => null },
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
