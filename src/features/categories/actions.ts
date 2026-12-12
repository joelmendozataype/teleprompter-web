"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/server";
import { logServerError, mapDbError } from "@/lib/db-errors";
import { ok, type Result } from "@/lib/result";
import { failure, validationFailure } from "@/lib/validation";
import { categoryIdSchema, createCategorySchema, renameCategorySchema } from "./schemas";
import { categoryRepository } from "./repository";
import type { Category } from "./types";

function revalidate() {
  revalidatePath("/categorias");
  revalidatePath("/guiones");
}

/** RF-GUI-07: crear categoría (RN-05: nombre único por usuario, lo garantiza un índice único). */
export async function createCategory(input: unknown): Promise<Result<Category>> {
  if (!(await getCurrentUser())) return failure("SESSION_EXPIRED");
  const parsed = createCategorySchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const result = await categoryRepository.create(parsed.data.name);
  if (result.error) {
    logServerError("createCategory", result.error);
    return failure(mapDbError(result.error));
  }
  revalidate();
  return ok(result.data);
}

export async function renameCategory(input: unknown): Promise<Result<null>> {
  if (!(await getCurrentUser())) return failure("SESSION_EXPIRED");
  const parsed = renameCategorySchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const result = await categoryRepository.rename(parsed.data.id, parsed.data.name);
  if (result.error) {
    logServerError("renameCategory", result.error);
    return failure(mapDbError(result.error));
  }
  if (!result.data) return failure("CATEGORY_NOT_FOUND");
  revalidate();
  return ok(null);
}

/** RN-06: sus guiones pasan a "Sin categoría" (ON DELETE SET NULL en la base de datos). */
export async function deleteCategory(input: unknown): Promise<Result<null>> {
  if (!(await getCurrentUser())) return failure("SESSION_EXPIRED");
  const parsed = categoryIdSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const result = await categoryRepository.remove(parsed.data.id);
  if (result.error) {
    logServerError("deleteCategory", result.error);
    return failure(mapDbError(result.error));
  }
  if (!result.data) return failure("CATEGORY_NOT_FOUND");
  revalidate();
  return ok(null);
}
