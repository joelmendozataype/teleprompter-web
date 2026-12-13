import { messageFor } from "./errors";
import type { Result } from "./result";

/**
 * Llama a una Server Action desde el cliente sin que un fallo de red llegue a la pantalla
 * de error (RNF-FIA-01): si la petición no llega al servidor, se devuelve el error
 * de conexión como un resultado más y la pantalla conserva lo que el usuario escribió.
 * Las acciones de guiones y categorías no usan redirect(), así que no se oculta ninguna.
 */
export async function callAction<T>(action: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await action();
  } catch {
    return { ok: false, error: "DB_UNAVAILABLE", message: messageFor("DB_UNAVAILABLE") };
  }
}
