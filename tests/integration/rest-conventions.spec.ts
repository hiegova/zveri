import assert from "node:assert/strict";
import test from "node:test";
import { CharacterUseCases } from "@/src/modules/characters/application/use-cases";
import type { CharacterRepository, RequestContext } from "@/src/shared/application/ports";
import { decodeCursor, encodeCursor } from "@/src/shared/application/pagination";
import type { Character } from "@/src/shared/types/index.types";

test("cursor preserves the tie-breaker fields", () => {
  const cursor = encodeCursor({ id: "00000000-0000-0000-0000-000000000001", version: 3 });
  assert.deepEqual(decodeCursor(cursor), { id: "00000000-0000-0000-0000-000000000001", version: 3 });
});

test("character listing decodes the cursor before repository access", async () => {
  const character = { id: "00000000-0000-0000-0000-000000000001", version: 3 } as Character;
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

  await new CharacterUseCases(repository).list(context, encodeCursor({ id: character.id, version: 3 }), "2");

  assert.deepEqual(receivedCursor, { kind: "composite", id: character.id, version: 3 });
});

test("character listing keeps a previously issued UUID cursor in legacy mode", async () => {
  const character = { id: "00000000-0000-0000-0000-000000000001", version: 3 } as Character;
  let receivedCursor: unknown;
  const repository: CharacterRepository = {
    async list(query) {
      receivedCursor = query.cursor;
      return { items: [character], nextCursor: character.id };
    },
    async create() { return character; },
    async get() { return character; },
    async update() { return character; },
  };
  const context: RequestContext = {
    requestId: "req-legacy-cursor",
    identity: { subject: "synthetic-subject", workspaceId: "synthetic-workspace" as Character["workspaceId"] },
  };

  const result = await new CharacterUseCases(repository).list(context, character.id, "2");

  assert.deepEqual(receivedCursor, { kind: "legacy", id: character.id });
  assert.equal(result.nextCursor, character.id);
});

test("composite cursor rejects a non-UUID id before repository access", async () => {
  const character = { id: "00000000-0000-0000-0000-000000000001", version: 3 } as Character;
  let repositoryCalled = false;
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
    requestId: "req-invalid-composite-id",
    identity: { subject: "synthetic-subject", workspaceId: "synthetic-workspace" as Character["workspaceId"] },
  };

  let caught: unknown;
  try {
    await new CharacterUseCases(repository).list(context, encodeCursor({ id: "not-a-uuid", version: 0 }), "2");
  } catch (error) {
    caught = error;
  }
  assert.equal(caught && typeof caught === "object" && "code" in caught ? (caught as { code?: unknown }).code : undefined, "validation_failed");
  assert.equal(repositoryCalled, false);
});

test("character listing rejects an invalid cursor before repository access", async () => {
  let repositoryCalled = false;
  const character = { id: "00000000-0000-0000-0000-000000000001", version: 3 } as Character;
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
