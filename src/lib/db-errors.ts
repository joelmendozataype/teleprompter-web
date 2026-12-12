import type { ErrorCode } from "./errors";

/** Traduce errores de PostgREST/PostgreSQL a códigos de dominio (no expone detalles técnicos). */
export function mapDbError(error: { code?: string; message?: string } | null): ErrorCode {
  switch (error?.code) {
    case "23505":
      return "DUPLICATE_NAME";
    case "23503":
      return "CATEGORY_NOT_FOUND";
    case "PGRST116":
      return "NOT_FOUND";
    case "23514":
    case "22001":
      return "VALIDATION";
    case "42501":
    case "PGRST301":
      return "SESSION_EXPIRED";
    default:
      return "DB_UNAVAILABLE";
  }
}

/** Registra en el servidor sin datos sensibles (A-13). */
export function logServerError(
  context: string,
  error: { code?: string; message?: string } | unknown,
) {
  const e = error as { code?: string; message?: string } | undefined;
  console.error(`[${context}]`, e?.code ?? "sin-código", e?.message ?? "error desconocido");
}
