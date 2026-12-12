"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/server";
import { logServerError, mapDbError } from "@/lib/db-errors";
import { ok, type Result } from "@/lib/result";
import { failure, validationFailure } from "@/lib/validation";
import { scriptIdSchema, scriptInputSchema } from "./schemas";
import { scriptRepository } from "./repository";
import type { Script } from "./types";

/** Crea o actualiza un guion (RF-GUI-01, 02, 04, 08). Valida en el servidor (RNF-SEG-03). */
export async function saveScript(input: unknown): Promise<Result<Script>> {
  const user = await getCurrentUser();
  if (!user) return failure("SESSION_EXPIRED");

  const parsed = scriptInputSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const { id, title, content, categoryId } = parsed.data;
  const values = { title, content, categoryId: categoryId ?? null };
  const result = id
    ? await scriptRepository.update(id, values)
    : await scriptRepository.create(values);

  if (result.error) {
    logServerError("saveScript", result.error);
    return failure(mapDbError(result.error));
  }
  revalidatePath("/guiones");
  return ok(result.data);
}

/** Elimina un guion propio (RF-GUI-03, RN-07). */
export async function deleteScript(input: unknown): Promise<Result<null>> {
  const user = await getCurrentUser();
  if (!user) return failure("SESSION_EXPIRED");

  const parsed = scriptIdSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const result = await scriptRepository.remove(parsed.data.id);
  if (result.error) {
    logServerError("deleteScript", result.error);
    return failure(mapDbError(result.error));
  }
  if (!result.data) return failure("NOT_FOUND");
  revalidatePath("/guiones");
  return ok(null);
}
