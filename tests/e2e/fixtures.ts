/**
 * Usuario temporal por prueba (Fase 5). Se crea confirmado con la clave secreta,
 * solo en este proceso de Node (nunca en el navegador), y se elimina al terminar:
 * el borrado en cascada se lleva sus guiones y categorías.
 * Las pruebas usan Supabase DEV/TEST (.env.local). NUNCA ejecutar contra producción.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { test as base, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import type { Database } from "../../src/types/database";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.SUPABASE_SECRET_KEY;

export type Account = {
  id: string;
  email: string;
  password: string;
  /** Cliente con la sesión del usuario: crea datos de prueba respetando RLS. */
  db: SupabaseClient<Database>;
};

function admin() {
  if (!url || !publishable || !secret) {
    throw new Error("Faltan las variables de Supabase DEV/TEST en .env.local");
  }
  return createClient<Database>(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function createAccount(): Promise<Account> {
  const email = `e2e-${randomUUID()}@example.test`;
  const password = `Prueba${randomUUID().slice(0, 8)}1`;
  const { data, error } = await admin().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("No se creó el usuario temporal");
  const db = createClient<Database>(url!, publishable!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signIn = await db.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { id: data.user.id, email, password, db };
}

/**
 * Genera el mismo token que Supabase pondría en el correo (plantillas de
 * supabase/templates), sin enviarlo. Para «signup» crea el usuario sin confirmar.
 */
export async function emailLinkToken(
  type: "signup" | "recovery",
  email: string,
  password: string,
): Promise<{ tokenHash: string; userId: string }> {
  const { data, error } =
    type === "signup"
      ? await admin().auth.admin.generateLink({ type, email, password })
      : await admin().auth.admin.generateLink({ type, email });
  if (error || !data.user) throw error ?? new Error("No se generó el enlace");
  return { tokenHash: data.properties.hashed_token, userId: data.user.id };
}

export async function deleteAccount(id: string) {
  await admin().auth.admin.deleteUser(id);
}

export async function signInAs(page: Page, account: Pick<Account, "email" | "password">) {
  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo electrónico").fill(account.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL(/\/guiones/, { timeout: 20_000 });
}

export async function addScript(
  account: Account,
  data: { title: string; content: string; category_id?: string | null },
) {
  const { data: row, error } = await account.db
    .from("scripts")
    .insert({ title: data.title, content: data.content, category_id: data.category_id ?? null })
    .select("id")
    .single();
  if (error) throw error;
  return row.id;
}

export async function addCategory(account: Account, name: string) {
  const { data: row, error } = await account.db
    .from("categories")
    .insert({ name })
    .select("id")
    .single();
  if (error) throw error;
  return row.id;
}

/** `account`: usuario temporal que se elimina al terminar la prueba. */
export const test = base.extend<{ account: Account }>({
  account: async ({}, provide) => {
    const account = await createAccount();
    try {
      await provide(account);
    } finally {
      await deleteAccount(account.id);
    }
  },
});

export { expect } from "@playwright/test";
