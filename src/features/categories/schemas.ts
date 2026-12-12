import { z } from "zod";
import { countChars } from "@/lib/text";

/** RN-05 */
export const CATEGORY_NAME_MAX = 50;

export const categoryNameSchema = z
  .string({ error: "El nombre es obligatorio." })
  .trim()
  .refine((v) => countChars(v) >= 1, { error: "El nombre es obligatorio." })
  .refine((v) => countChars(v) <= CATEGORY_NAME_MAX, {
    error: `El nombre no puede superar ${CATEGORY_NAME_MAX} caracteres.`,
  });

export const createCategorySchema = z.object({ name: categoryNameSchema });
export const renameCategorySchema = z.object({
  id: z.uuid({ error: "Identificador no válido." }),
  name: categoryNameSchema,
});
export const categoryIdSchema = z.object({ id: z.uuid({ error: "Identificador no válido." }) });
