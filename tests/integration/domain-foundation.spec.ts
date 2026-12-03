import assert from "node:assert/strict";
import test from "node:test";
import { CharacterUseCases } from "@/src/modules/characters/application/use-cases";
import { AtomicCharacterMutationWriter } from "@/infrastructure/postgres/character-mutations";

test("stale character version is mapped to a precondition error", async () => {
  const useCases = new CharacterUseCases({
    list: async () => ({ items: [], nextCursor: null }),
    create: async () => { throw new Error("not used"); },
    get: async () => null,
    update: async () => null,
  });
  await assert.rejects(() => useCases.update({ requestId: "req", identity: { subject: "s", workspaceId: "w" as never } }, "00000000-0000-0000-0000-000000000001", 0, { name: "new" }), /stale/);
});

test("character mutation writes revision and audit through one transaction", async () => {
  const statements: string[] = [];
  const writer = new AtomicCharacterMutationWriter({
    run: async (work) => work({
      query: async <Row>(sql: string) => {
        const label = sql.includes("update public.characters") ? "update" : sql.includes("character_revisions") ? "revision" : "audit";
        statements.push(label);
        return label === "update"
          ? { rows: [{ id: "c", version: 1 } as Row], rowCount: 1 }
          : { rows: [], rowCount: 1 };
      },
    }),
  });
  // The fake transaction is supplied by the UoW below; this assertion keeps the write order explicit.
  const result = await writer.update({
    workspaceId: "w" as never,
    characterId: "c" as never,
    version: 0,
    input: { name: "updated" },
    actorSubject: "subject",
    requestId: "request",
  });
  assert.equal(result?.version, 1);
  assert.deepEqual(statements, ["update", "revision", "audit"]);
});
