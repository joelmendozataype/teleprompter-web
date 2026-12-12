import { z } from "zod";
import { countChars } from "@/lib/text";

/** RN-02 */
export const TITLE_MAX = 150;
/** RN-03 */
export const CONTENT_MAX = 150_000;

export const titleSchema = z
  .string({ error: "El título es obligatorio." })
  .trim()
  .refine((v) => countChars(v) >= 1, { error: "El título es obligatorio." })
  .refine((v) => countChars(v) <= TITLE_MAX, {
    error: `El título no puede superar ${TITLE_MAX} caracteres.`,
  });

export const contentSchema = z
  .string({ error: "El contenido es obligatorio." })
  .refine((v) => v.trim() !== "", { error: "El contenido no puede estar vacío." })
  .refine((v) => countChars(v) <= CONTENT_MAX, {
    error: `El contenido no puede superar ${CONTENT_MAX.toLocaleString("es-PE")} caracteres.`,
  });

const uuid = z.uuid({ error: "Identificador no válido." });

export const scriptInputSchema = z.object({
  id: uuid.optional(),
  title: titleSchema,
  content: contentSchema,
  categoryId: uuid.nullable().optional(),
});

export type ScriptInput = z.infer<typeof scriptInputSchema>;

export const scriptIdSchema = z.object({ id: uuid });
