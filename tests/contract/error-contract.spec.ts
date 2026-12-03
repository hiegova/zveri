import assert from "node:assert/strict";
import test from "node:test";
import { DomainError } from "@/src/shared/errors/domain-error";
import { toProblemDetails } from "@/src/shared/errors/problem-details";

test("problem details expose RFC-style fields and no raw cause", () => {
  const request = new Request("https://example.test/api/v1/characters");
  const problem = toProblemDetails(new DomainError("not_found", "Character was not found."), request, "req-contract");
  assert.deepEqual(Object.keys(problem).sort(), ["code", "detail", "instance", "requestId", "status", "title", "type"]);
  assert.equal(problem.status, 404);
});
