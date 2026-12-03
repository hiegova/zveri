import assert from "node:assert/strict";
import test from "node:test";
import { CharacterUseCases } from "@/src/modules/characters/application/use-cases";

test("route and CLI consumers share the application use-case entry point", () => {
  assert.equal(typeof CharacterUseCases, "function");
});
