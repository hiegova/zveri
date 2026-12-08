import assert from "node:assert/strict";
import test from "node:test";
import { CharacterUseCases } from "@/src/modules/characters/application/use-cases";
import type { CharacterRepository, RequestContext } from "@/src/shared/application/ports";
import { decodeCursor, encodeCursor } from "@/src/shared/application/pagination";
import type { Character } from "@/src/shared/types/index.types";

test("cursor preserves the tie-breaker fields", () => {
  const cursor = encodeCursor({ id: "character-1", version: 3 });
  assert.deepEqual(decodeCursor(cursor), { id: "character-1", version: 3 });
});

test("character listing decodes the cursor before repository access", async () => {
  const character = { id: "character-1", version: 3 } as Character;
  let receivedCursor: unknown;
  const repository: CharacterRepository = {
    async list(query) {
      receivedCursor = query.cursor;
      return { items: [character], nextCursor: null };
    },
    async create() { return character; },
    async get() { return character; },
    async update() { return character; },
  };
  const context: RequestContext = {
    requestId: "req-cursor",
    identity: { subject: "synthetic-subject", workspaceId: "synthetic-workspace" as Character["workspaceId"] },
  };

  await new CharacterUseCases(repository).list(context, encodeCursor({ id: "character-1", version: 3 }), "2");

  assert.deepEqual(receivedCursor, { id: "character-1", version: 3 });
});

test("character listing rejects an invalid cursor before repository access", async () => {
  let repositoryCalled = false;
  const character = { id: "character-1", version: 3 } as Character;
  const repository: CharacterRepository = {
    async list() {
      repositoryCalled = true;
      return { items: [character], nextCursor: null };
    },
    async create() { return character; },
    async get() { return character; },
    async update() { return character; },
  };
  const context: RequestContext = {
    requestId: "req-invalid-cursor",
    identity: { subject: "synthetic-subject", workspaceId: "synthetic-workspace" as Character["workspaceId"] },
  };

  let caught: unknown;
  try {
    await new CharacterUseCases(repository).list(context, "not-a-cursor", "2");
  } catch (error) {
    caught = error;
  }
  assert.equal(caught && typeof caught === "object" && "code" in caught ? (caught as { code?: unknown }).code : undefined, "validation_failed");
  assert.equal(repositoryCalled, false);
});
