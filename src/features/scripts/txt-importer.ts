import { normalizeText } from "@/lib/text";
import { contentSchema } from "./schemas";

/** RN-08: 1 MB máximo. */
export const TXT_MAX_BYTES = 1_048_576;

export type ImportResult =
  { ok: true; title: string; content: string } | { ok: false; message: string };

type FileLike = { name: string; size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> };

/**
 * Lee un archivo .txt UTF-8 (RF-GUI-10, diseño detallado §6.5).
 * Valida extensión y tamaño ANTES de leer; decodifica en modo estricto para detectar no-UTF-8.
 */
export async function importTxtFile(file: FileLike): Promise<ImportResult> {
  const isTxt = /\.txt$/i.test(file.name);
  if (!isTxt) return { ok: false, message: "Solo se pueden importar archivos .txt." };
  if (file.size > TXT_MAX_BYTES)
    return { ok: false, message: "El archivo supera el máximo de 1 MB." };

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    return {
      ok: false,
      message:
        "El archivo no está codificado en UTF-8. Guárdalo como «UTF-8» e inténtalo de nuevo.",
    };
  }

  const content = normalizeText(text);
  const parsed = contentSchema.safeParse(content);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Contenido no válido." };
  }
  const title =
    file.name
      .replace(/\.txt$/i, "")
      .trim()
      .slice(0, 150) || "Guion importado";
  return { ok: true, title, content };
}
