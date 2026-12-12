import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/env";

/**
 * Cliente administrador (clave secreta). SOLO se usa para eliminar la cuenta (RF-AUT-06, ADR-02).
 * `server-only` hace fallar la compilación si se importa desde el cliente (RNF-SEG-05).
 */
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Falta la variable de entorno SUPABASE_SECRET_KEY (solo servidor).");
  }
  return createClient(supabaseUrl(), secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
