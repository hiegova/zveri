import assert from "node:assert/strict";
import test from "node:test";
import { messageForErrorCode } from "@/src/modules/diagnostics/presentation/error-message";

test("UI maps stable error codes without depending on domain prose", () => {
  assert.equal(messageForErrorCode("precondition_failed"), "Данные устарели. Обновите страницу.");
});
