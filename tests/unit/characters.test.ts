import assert from "node:assert/strict";
import test from "node:test";
import { CharacterUseCases } from "@/src/modules/characters/application/use-cases";
import type { CharacterRepository, RequestContext } from "@/src/shared/application/ports";
import type { Character } from "@/src/shared/types/index.types";

const character = {
  id: "00000000-0000-0000-0000-000000000001",
  workspaceId: "00000000-0000-0000-0000-000000000010",
  slug: "alpha",
  name: "Alpha",
  summary: "",
  description: "",
  metadata: {},
  status: "active",
  version: 0,
  createdAt: "2026-12-02T00:00:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
} as Character;

const context: RequestContext = { requestId: "req-test", identity: { subject: "user-1", workspaceId: character.workspaceId } };

test("character use cases always pass the authenticated workspace", async () => {
  const calls: string[] = [];
  const repository: CharacterRepository = {
    async list(query) { calls.push(query.workspaceId); return { items: [character], nextCursor: null }; },
    async create(workspaceId) { calls.push(workspaceId); return character; },
    async get(workspaceId) { calls.push(workspaceId); return character; },
    async update(workspaceId) { calls.push(workspaceId); return character; },
  };
  const useCases = new CharacterUseCases(repository);
  await useCases.get(context, character.id);
  await useCases.create(context, { slug: "new" });
  assert.deepEqual(calls, [character.workspaceId, character.workspaceId]);
});
