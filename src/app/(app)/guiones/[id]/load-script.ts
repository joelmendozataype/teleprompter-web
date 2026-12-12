import "server-only";
import { notFound } from "next/navigation";
import { scriptRepository } from "@/features/scripts/repository";
import { logServerError } from "@/lib/db-errors";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Carga un guion propio. "No existe" y "es de otro usuario" dan el mismo 404 (RLS). */
export async function loadScriptOr404(id: string) {
  if (!UUID.test(id)) notFound();
  const result = await scriptRepository.getById(id);
  if (result.error) {
    logServerError("loadScript", result.error);
    throw new Error("DB_UNAVAILABLE");
  }
  if (!result.data) notFound();
  return result.data;
}
