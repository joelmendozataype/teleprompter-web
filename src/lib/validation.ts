import { z } from "zod";
import { messageFor, type ErrorCode } from "./errors";
import type { FieldErrors, Result } from "./result";

/** Convierte errores de Zod a errores por campo (primer mensaje de cada campo). */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}

export function validationFailure<T>(error: z.ZodError): Result<T> {
  return {
    ok: false,
    error: "VALIDATION",
    message: messageFor("VALIDATION"),
    fieldErrors: toFieldErrors(error),
  };
}

export function failure<T>(code: ErrorCode): Result<T> {
  return { ok: false, error: code, message: messageFor(code) };
}
