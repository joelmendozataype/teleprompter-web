import type { ErrorCode } from "./errors";

/** Errores por campo de un formulario (clave = nombre del campo). */
export type FieldErrors = Partial<Record<string, string>>;

/**
 * Resultado tipado que devuelven las Server Actions (ADR-03).
 * Nunca se lanzan excepciones hacia el cliente.
 */
export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorCode; message: string; fieldErrors?: FieldErrors };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}
