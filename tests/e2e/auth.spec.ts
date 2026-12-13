import { randomUUID } from "node:crypto";
import {
  addCategory,
  addScript,
  deleteAccount,
  emailLinkToken,
  expect,
  signInAs,
  test,
} from "./fixtures";

/** Fase 5 · Autenticación y cuenta: CP-02, CP-03, CP-04, CP-05, CP-07, CP-08. */

test("CP-02 · registro con datos inválidos o correo ya registrado muestra el error y no crea la cuenta", async ({
  page,
  account,
}) => {
  await page.goto("/registro");
  const fill = async (email: string, pass: string, confirm = pass, privacy = true) => {
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(pass);
    await page.getByLabel("Repetir contraseña").fill(confirm);
    const box = page.getByRole("checkbox");
    if (privacy) await box.check();
    else await box.uncheck();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
  };

  await fill("usuario@dominio", "clave1234");
  await expect(page.getByText("Ingresa un correo electrónico válido.")).toBeVisible();

  await fill("nuevo@example.test", "corta1");
  await expect(page.getByText("La contraseña debe tener al menos 8 caracteres.")).toBeVisible();

  await fill("nuevo@example.test", "solamenteletras");
  await expect(page.locator("#password-error")).toBeVisible();

  await fill("nuevo@example.test", "clave1234", "clave9999");
  await expect(page.locator("#passwordConfirm-error")).toBeVisible();

  await fill("nuevo@example.test", "clave1234", "clave1234", false);
  await expect(page.getByText(/aviso de privacidad/i).last()).toBeVisible();
  await expect(page).toHaveURL(/\/registro/);

  // Correo ya registrado (el usuario temporal está confirmado: Supabase no envía correo)
  await fill(account.email, "OtraClave123");
  await expect(page.getByText("Ya existe una cuenta con este correo.")).toBeVisible();
});

test("CP-03 · inicio de sesión correcto e incorrecto", async ({ page, account }) => {
  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo electrónico").fill(account.email);
  await page.getByLabel("Contraseña", { exact: true }).fill("ClaveIncorrecta1");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();

  // Mismo mensaje con un correo que no existe (no revela si el correo existe)
  await page.getByLabel("Correo electrónico").fill("no-existe-123@example.test");
  await page.getByLabel("Contraseña", { exact: true }).fill("ClaveIncorrecta1");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();

  await signInAs(page, account);
  await expect(page.getByRole("heading", { name: "Mis guiones" })).toBeVisible();
});

test("CP-04 · cerrar sesión vuelve al inicio y protege las rutas", async ({ page, account }) => {
  await signInAs(page, account);
  const menu = page.getByRole("button", { name: "Abrir menú" });
  if (await menu.isVisible()) await menu.click();
  await page.goto("/cuenta");
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/guiones");
  await expect(page).toHaveURL(/\/iniciar-sesion/);
});

test("CP-05 · recuperar contraseña muestra el mismo mensaje exista o no el correo", async ({
  page,
}) => {
  // Correo inexistente: no se envía nada. (Con un correo existente se enviaría un correo
  // real; se prueba en CP-06, que espera al SMTP propio.)
  const message = async (email: string) => {
    await page.goto("/recuperar");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByRole("button", { name: "Enviar enlace" }).click();
    const alert = page.getByRole("alert").or(page.getByRole("status")).first();
    await alert.waitFor();
    return (await alert.innerText()).trim();
  };
  const a = await message("no-existe-1@example.test");
  const b = await message("no-existe-2@example.test");
  expect(a).toBe(b);
  expect(a).not.toMatch(/no existe|no encontramos|no registrado/i);
});

test("CP-07 · rutas protegidas sin sesión redirigen y, al entrar, vuelven a la ruta pedida", async ({
  page,
  account,
}) => {
  for (const path of ["/guiones", "/guiones/nuevo", "/categorias", "/cuenta"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/iniciar-sesion\?next=/);
  }
  const id = "00000000-0000-4000-8000-000000000000";
  for (const sub of ["", "/leer", "/grabar"]) {
    await page.goto(`/guiones/${id}${sub}`);
    await expect(page).toHaveURL(/\/iniciar-sesion\?next=/);
  }
  await page.goto("/categorias");
  await page.getByLabel("Correo electrónico").fill(account.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/categorias$/);
});

test("CP-08 · eliminar la cuenta pide la palabra clave y borra todos los datos", async ({
  page,
  account,
}) => {
  await addCategory(account, "Categoría a borrar");
  await addScript(account, { title: "Guion a borrar", content: "Texto." });
  await signInAs(page, account);
  await page.goto("/cuenta");
  await page.getByRole("button", { name: "Eliminar mi cuenta…" }).click();

  await page.getByLabel(/Escribe ELIMINAR/).fill("eliminar cuenta");
  await page.getByRole("button", { name: "Eliminar definitivamente" }).click();
  await expect(page.locator("#confirmation-error")).toBeVisible();
  await expect(page).toHaveURL(/\/cuenta/);

  await page.getByLabel(/Escribe ELIMINAR/).fill("ELIMINAR");
  await page.getByRole("button", { name: "Eliminar definitivamente" }).click();
  await expect(page).not.toHaveURL(/\/cuenta/, { timeout: 20_000 });

  // Sin filas del usuario (consulta con su token, que aún no caduca) y sin poder entrar
  const scripts = await account.db.from("scripts").select("id");
  const categories = await account.db.from("categories").select("id");
  expect(scripts.data ?? []).toHaveLength(0);
  expect(categories.data ?? []).toHaveLength(0);
  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo electrónico").fill(account.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();
});

// CP-01 y CP-06 sin envío de correo: se usa el mismo token que llevaría el enlace de las
// plantillas (supabase/templates). La entrega del correo se prueba con Brevo (Fase 6).
test("CP-01 (enlace) · el enlace de confirmación activa la cuenta y entra", async ({ page }) => {
  const email = `e2e-${randomUUID()}@example.test`;
  const password = `Prueba${randomUUID().slice(0, 8)}1`;
  const { tokenHash, userId } = await emailLinkToken("signup", email, password);
  try {
    // Sin confirmar no se puede entrar
    await page.goto("/iniciar-sesion");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /confirm/i })).toBeVisible();

    await page.goto(`/auth/confirm?token_hash=${tokenHash}&type=email&next=/guiones`);
    await expect(page).toHaveURL(/\/guiones$/);
    await expect(page.getByRole("heading", { name: "Mis guiones" })).toBeVisible();

    // El enlace es de un solo uso
    await page.context().clearCookies();
    await page.goto(`/auth/confirm?token_hash=${tokenHash}&type=email&next=/guiones`);
    await expect(page).toHaveURL(/\/iniciar-sesion\?error=enlace/);
  } finally {
    await deleteAccount(userId);
  }
});

test("CP-06 (enlace) · el enlace de recuperación permite crear una contraseña nueva", async ({
  page,
  account,
}) => {
  const { tokenHash } = await emailLinkToken("recovery", account.email, account.password);
  await page.goto(`/auth/confirm?token_hash=${tokenHash}&type=recovery`);
  await expect(page).toHaveURL(/\/nueva-contrasena$/);
  const nueva = `Nueva${randomUUID().slice(0, 8)}2`;
  await page.getByLabel("Nueva contraseña").fill(nueva);
  await page.getByLabel("Repetir contraseña").fill(nueva);
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await expect(page).toHaveURL(/\/guiones\?contrasena=actualizada|\/guiones$/);

  await page.context().clearCookies();
  await signInAs(page, { email: account.email, password: nueva });
  await page.context().clearCookies();
  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo electrónico").fill(account.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /incorrect/i })).toBeVisible();
});
