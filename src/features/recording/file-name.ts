/**
 * Nombre del archivo descargado (RF-GRA-08): `<titulo-del-guion>_<AAAA-MM-DD_HH-mm>.<ext>`.
 * Título: sin tildes, en minúsculas, con «-» y como máximo 60 caracteres (diseño §6.4).
 */

export const SLUG_MAX = 60;

export function slugify(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita tildes y diéresis
    .toLowerCase()
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
  return slug || "grabacion";
}

/** Fecha y hora local: AAAA-MM-DD_HH-mm */
export function formatStamp(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}` +
    `_${p(date.getHours())}-${p(date.getMinutes())}`
  );
}

export function buildFileName(title: string, date: Date, extension: "mp4" | "webm"): string {
  return `${slugify(title)}_${formatStamp(date)}.${extension}`;
}
