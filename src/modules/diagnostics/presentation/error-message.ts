import type { ErrorCode } from "@/src/shared/errors/error-codes";

const messages: Record<ErrorCode, string> = {
  malformed_request: "Проверьте формат запроса.",
  validation_failed: "Проверьте введённые данные.",
  unauthenticated: "Войдите в систему.",
  forbidden: "Недостаточно прав для этой операции.",
  not_found: "Объект не найден.",
  conflict: "Операция конфликтует с текущим состоянием.",
  precondition_failed: "Данные устарели. Обновите страницу.",
  rate_limited: "Слишком много запросов. Повторите позже.",
  dependency_unavailable: "Сервис временно недоступен.",
  configuration_invalid: "Сервис не настроен.",
  storage_integrity_failed: "Не удалось подтвердить целостность данных.",
  internal_error: "Не удалось выполнить операцию.",
};

export function messageForErrorCode(code: ErrorCode) {
  return messages[code];
}
