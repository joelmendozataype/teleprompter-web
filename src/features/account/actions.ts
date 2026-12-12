"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { logServerError } from "@/lib/db-errors";
import { messageFor } from "@/lib/errors";
import { toFieldErrors } from "@/lib/validation";
import { deleteAccountSchema } from "@/features/auth/schemas";
import type { AuthFormState } from "@/features/auth/actions";

/**
 * RF-AUT-06: elimina la cuenta y, en cascada, todos sus guiones y categorías.
 * Única operación con la clave secreta; el ID se toma SIEMPRE de la sesión verificada.
 */
export async function deleteAccount(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const parsed = deleteAccountSchema.safeParse({ confirmation: form.get("confirmation") });
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error) };

  const user = await getCurrentUser();
  if (!user) return { status: "error", message: messageFor("SESSION_EXPIRED") };

  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) {
    logServerError("deleteAccount", error);
    return { status: "error", message: messageFor("SERVER_ERROR") };
  }
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/?cuenta=eliminada");
}
