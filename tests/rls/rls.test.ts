/**
 * Pruebas de aislamiento entre usuarios (RLS) contra el proyecto Supabase DEV/TEST.
 * RN-01, RNF-SEG-02, RNF-SEG-03. Ejecutar con: npm run test:rls
 *
 * Crea dos usuarios temporales con la clave secreta (solo en esta prueba, nunca en el navegador),
 * opera como cada uno con la clave publicable y elimina ambos al terminar.
 * NUNCA ejecutar contra el proyecto de producción.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/types/database";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const secret = process.env.SUPABASE_SECRET_KEY!;

const admin = createClient<Database>(url, secret, {
  auth: { persistSession: false, autoRefreshToken: false },
});

type Ctx = { id: string; client: SupabaseClient<Database> };

async function makeUser(): Promise<Ctx> {
  const email = `rls-${randomUUID()}@example.test`;
  const password = `Prueba${randomUUID().slice(0, 8)}1`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("no se creó el usuario");
  const client = createClient<Database>(url, publishable, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { id: data.user.id, client };
}

let a: Ctx;
let b: Ctx;
let scriptA: string;
let categoryA: string;

beforeAll(async () => {
  if (!url || !publishable || !secret) throw new Error("Faltan variables en .env.local");
  a = await makeUser();
  b = await makeUser();
  const cat = await a.client.from("categories").insert({ name: "Privada A" }).select("id").single();
  if (cat.error) throw cat.error;
  categoryA = cat.data.id;
  const s = await a.client
    .from("scripts")
    .insert({ title: "Guion de A", content: "Texto privado de A", category_id: categoryA })
    .select("id")
    .single();
  if (s.error) throw s.error;
  scriptA = s.data.id;
}, 60_000);

afterAll(async () => {
  for (const u of [a, b]) if (u) await admin.auth.admin.deleteUser(u.id);
}, 60_000);

describe("RLS: aislamiento entre usuarios", () => {
  it("A ve su propio guion", async () => {
    const { data, error } = await a.client.from("scripts").select("id").eq("id", scriptA);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
  });

  it("B no ve los guiones ni categorías de A", async () => {
    const s = await b.client.from("scripts").select("id");
    const c = await b.client.from("categories").select("id");
    expect(s.data).toEqual([]);
    expect(c.data).toEqual([]);
  });

  it("B no puede modificar el guion de A", async () => {
    const { data } = await b.client
      .from("scripts")
      .update({ title: "Hackeado" })
      .eq("id", scriptA)
      .select("id");
    expect(data).toEqual([]);
    const check = await a.client.from("scripts").select("title").eq("id", scriptA).single();
    expect(check.data?.title).toBe("Guion de A");
  });

  it("B no puede eliminar el guion de A", async () => {
    await b.client.from("scripts").delete().eq("id", scriptA);
    const check = await a.client.from("scripts").select("id").eq("id", scriptA);
    expect(check.data).toHaveLength(1);
  });

  it("B no puede crear un guion a nombre de A", async () => {
    const { error } = await b.client
      .from("scripts")
      .insert({ title: "Falso", content: "x", user_id: a.id });
    expect(error).not.toBeNull();
  });

  it("B no puede usar la categoría de A en su guion", async () => {
    const { error } = await b.client
      .from("scripts")
      .insert({ title: "Mío", content: "x", category_id: categoryA });
    expect(error?.code).toBe("23503");
  });

  it("un visitante sin sesión no lee nada", async () => {
    const anon = createClient<Database>(url, publishable, { auth: { persistSession: false } });
    const { data, error } = await anon.from("scripts").select("id");
    expect(data ?? []).toEqual([]);
    expect(error?.code).toBe("42501");
  });
});

describe("Reglas de datos en la base", () => {
  it("nombre de categoría único sin distinguir mayúsculas (RN-05)", async () => {
    const { error } = await a.client.from("categories").insert({ name: "PRIVADA a" });
    expect(error?.code).toBe("23505");
  });

  it("al borrar la categoría, el guion queda sin categoría (RN-06)", async () => {
    const del = await a.client.from("categories").delete().eq("id", categoryA);
    expect(del.error).toBeNull();
    const s = await a.client.from("scripts").select("category_id").eq("id", scriptA).single();
    expect(s.data?.category_id).toBeNull();
  });

  it("rechaza un título de más de 150 caracteres (RN-02)", async () => {
    const { error } = await a.client
      .from("scripts")
      .insert({ title: "x".repeat(151), content: "ok" });
    expect(error?.code).toBe("23514");
  });

  it("al eliminar el usuario se eliminan sus datos (RF-AUT-06)", async () => {
    const temp = await makeUser();
    const ins = await temp.client.from("scripts").insert({ title: "Temporal", content: "x" });
    expect(ins.error).toBeNull();
    const before = await temp.client.from("scripts").select("id");
    expect(before.data).toHaveLength(1);
    const del = await admin.auth.admin.deleteUser(temp.id);
    expect(del.error).toBeNull();
    // El token del usuario borrado sigue siendo válido hasta que expira: si sus filas
    // siguieran existiendo, RLS se las mostraría. Debe devolver una lista vacía.
    const after = await temp.client.from("scripts").select("id");
    expect(after.error).toBeNull();
    expect(after.data).toEqual([]);
  });
});
