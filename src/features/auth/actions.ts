"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";
import { logServerError } from "@/lib/db-errors";
import { messageFor } from "@/lib/errors";
import { safeInternalPath } from "@/lib/text";
import { toFieldErrors } from "@/lib/validation";
import type { FieldErrors } from "@/lib/result";
import { mapAuthError } from "./auth-errors";
import {
  resetRequestSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
  emailSchema,
} from "./schemas";

/** Estado de los formularios de autenticación (useActionState). */
export type AuthFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: FieldErrors;
  email?: string;
};

const fd = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : undefined;
};

function errorState(code: Parameters<typeof messageFor>[0], email?: string): AuthFormState {
  return { status: "error", message: messageFor(code), email };
}

/** RF-AUT-01: registro con confirmación de correo. */
export async function signUp(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    email: fd(form, "email"),
    password: fd(form, "password"),
    passwordConfirm: fd(form, "passwordConfirm"),
    acceptPrivacy: form.get("acceptPrivacy") === "on",
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), email: fd(form, "email") };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${siteUrl()}/auth/confirm?next=/guiones` },
  });
  if (error) {
    logServerError("signUp", error);
    return errorState(mapAuthError(error), parsed.data.email);
  }
  // Con confirmación activa, Supabase devuelve un usuario sin identidades si el correo ya existe.
  if (data.user && data.user.identities?.length === 0) {
    return errorState("EMAIL_TAKEN", parsed.data.email);
  }
  return { status: "success", email: parsed.data.email };
}

/** Reenvía el correo de confirmación (P-02). */
export async function resendConfirmation(
  _prev: AuthFormState,
  form: FormData,
): Promise<AuthFormState> {
  const parsed = emailSchema.safeParse(fd(form, "email"));
  if (!parsed.success) return errorState("VALIDATION");
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data,
    options: { emailRedirectTo: `${siteUrl()}/auth/confirm?next=/guiones` },
  });
  if (error) {
    logServerError("resendConfirmation", error);
    return errorState(mapAuthError(error), parsed.data);
  }
  return { status: "success", email: parsed.data, message: "Te enviamos un nuevo correo." };
}

/** RF-AUT-02: inicio de sesión (mensaje genérico ante credenciales inválidas). */
export async function signIn(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: fd(form, "email"),
    password: fd(form, "password"),
    next: fd(form, "next"),
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), email: fd(form, "email") };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    const code = mapAuthError(error);
    if (code === "AUTH_UNAVAILABLE") logServerError("signIn", error);
    return errorState(code, parsed.data.email);
  }
  redirect(safeInternalPath(parsed.data.next));
}

/** RF-AUT-03 */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** RF-AUT-04: siempre responde igual, exista o no el correo. */
export async function requestPasswordReset(
  _prev: AuthFormState,
  form: FormData,
): Promise<AuthFormState> {
  const parsed = resetRequestSchema.safeParse({ email: fd(form, "email") });
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/auth/confirm?next=/nueva-contrasena`,
  });
  if (error) {
    const code = mapAuthError(error);
    if (code === "RATE_LIMITED") return errorState(code);
    logServerError("requestPasswordReset", error);
  }
  return {
    status: "success",
    message: "Si el correo está registrado, recibirás un enlace para crear una nueva contraseña.",
  };
}

/** RF-AUT-04: define la nueva contraseña (requiere la sesión de recuperación). */
export async function updatePassword(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const parsed = updatePasswordSchema.safeParse({
    password: fd(form, "password"),
    passwordConfirm: fd(form, "passwordConfirm"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    logServerError("updatePassword", error);
    return errorState(mapAuthError(error));
  }
  redirect("/guiones?contrasena=actualizada");
}
