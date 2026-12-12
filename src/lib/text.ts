/**
 * Cuenta caracteres como puntos de código Unicode, igual que char_length() de PostgreSQL.
 * Así las validaciones de la aplicación coinciden con las restricciones CHECK (diseño de datos §2.1).
 */
export function countChars(value: string): number {
  return [...value].length;
}

/** Normaliza texto pegado o importado: quita BOM, unifica saltos de línea a \n. */
export function normalizeText(value: string): string {
  return value.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
}

/** Cuenta palabras aproximadas (solo informativo en el editor). */
export function countWords(value: string): number {
  const trimmed = value.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/u).length;
}

/** Comprueba que `next` sea una ruta interna segura (evita redirecciones abiertas). */
export function safeInternalPath(next: string | null | undefined, fallback = "/guiones"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
