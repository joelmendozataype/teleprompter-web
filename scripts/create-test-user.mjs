// Crea un usuario de prueba confirmado en Supabase DEV/TEST y guarda sus credenciales
// en .env.test.local (ignorado por git). Uso: node --env-file=.env.local scripts/create-test-user.mjs
// NUNCA ejecutar contra producción.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const email = `e2e-${randomBytes(4).toString("hex")}@example.test`;
const password = `Prueba${randomBytes(6).toString("hex")}9`;
const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
writeFileSync(".env.test.local", `E2E_EMAIL=${email}\nE2E_PASSWORD=${password}\n`);
console.log("Usuario de prueba creado; credenciales en .env.test.local");
