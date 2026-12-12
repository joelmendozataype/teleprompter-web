import type { Page } from "@playwright/test";

/** Usuario de prueba de Supabase DEV/TEST (scripts/create-test-user.mjs → .env.test.local). */
export function testUser() {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;
  if (!email || !password) {
    throw new Error("Faltan E2E_EMAIL y E2E_PASSWORD: ejecuta scripts/create-test-user.mjs");
  }
  return { email, password };
}

export async function signIn(page: Page) {
  const { email, password } = testUser();
  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL(/\/guiones/, { timeout: 20_000 }).catch(async (e: unknown) => {
    const alert = await page.getByRole("alert").allInnerTexts();
    throw new Error(
      `No se pudo iniciar sesión. Mensaje en la página: ${alert.join(" | ") || "ninguno"}`,
      {
        cause: e,
      },
    );
  });
}

/** Tema de next-themes guardado antes de cargar la página. */
export async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => window.localStorage.setItem("theme", t), theme);
  await page.emulateMedia({ colorScheme: theme });
}
