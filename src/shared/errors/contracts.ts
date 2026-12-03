import type { ErrorCode } from "./error-codes";
import type { FieldError } from "./domain-error";

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  code: ErrorCode;
  requestId: string;
  errors?: readonly FieldError[];
};

