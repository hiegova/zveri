import type { ErrorCode } from "./error-codes";

export type FieldError = {
  field?: string;
  code: string;
};

export class DomainError extends Error {
  readonly code: ErrorCode;
  readonly safeDetail: string;
  readonly fieldErrors: readonly FieldError[];

  constructor(
    code: ErrorCode,
    safeDetail: string,
    options: { cause?: unknown; fieldErrors?: readonly FieldError[] } = {},
  ) {
    super(safeDetail, { cause: options.cause });
    this.name = "DomainError";
    this.code = code;
    this.safeDetail = safeDetail;
    this.fieldErrors = options.fieldErrors ?? [];
  }
}

