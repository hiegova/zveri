import assert from "node:assert/strict";
import test from "node:test";
import { legacyMediaNotFoundResponse } from "@/app/api/media/legacy-response";
import { requireRequestContext } from "@/src/shared/application/request-context";
import { enforceMutationSecurity } from "@/src/shared/application/request-security";
import { problemResponse } from "@/src/shared/errors/problem-details";

async function problemFrom(operation: () => Promise<unknown>, request: Request): Promise<Response> {
  let caught: unknown;
  try {
    await operation();
  } catch (error) {
    caught = error;
  }
  assert.ok(caught);
  return problemResponse(caught, request);
}

test("unauthenticated REST failures keep HTTP and Problem Details correlation", async () => {
  const request = new Request("https://example.test/api/v1/characters", {
    headers: { "x-request-id": "req-auth-401" },
  });
  const response = await problemFrom(
    () => requireRequestContext(request, { authenticate: async () => null }),
    request,
  );

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
  assert.equal(response.headers.get("x-request-id"), "req-auth-401");
  assert.deepEqual(await response.json(), {
    type: "https://zveri.example/problems/unauthenticated",
    title: "Authentication required",
    status: 401,
    detail: "Authentication is required.",
    instance: "/api/v1/characters",
    code: "unauthenticated",
    requestId: "req-auth-401",
  });
});

test("forbidden REST failures keep HTTP and Problem Details correlation", async () => {
  const request = new Request("https://example.test/api/v1/characters", {
    headers: {
      origin: "https://synthetic.invalid",
      "x-request-id": "req-forbidden-403",
    },
  });
  const response = await problemFrom(
    async () => enforceMutationSecurity(request, { allowedOrigins: ["https://example.test"] }),
    request,
  );

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
  assert.equal(response.headers.get("x-request-id"), "req-forbidden-403");
  assert.deepEqual(await response.json(), {
    type: "https://zveri.example/problems/forbidden",
    title: "Access denied",
    status: 403,
    detail: "You do not have permission to perform this operation.",
    instance: "/api/v1/characters",
    code: "forbidden",
    requestId: "req-forbidden-403",
  });
});

test("legacy media 404 preserves its safe JSON contract and request ID", async () => {
  const response = legacyMediaNotFoundResponse("req-media-404", "Unsupported media kind.");

  assert.equal(response.status, 404);
  assert.equal(response.headers.get("content-type"), "application/json");
  assert.equal(response.headers.get("x-request-id"), "req-media-404");
  assert.deepEqual(await response.json(), { error: "Unsupported media kind." });
});
