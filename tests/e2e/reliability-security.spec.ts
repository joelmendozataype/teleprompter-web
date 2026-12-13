import { addCategory, addScript, expect, signInAs, test } from "./fixtures";

/** Fase 5 · Fiabilidad y seguridad: CP-80, CP-82 y CP-85. */

// CP-80 corta la red del contexto. Con varios contextos haciéndolo a la vez, la emulación
// de Chrome deja colgado el reintento; esta prueba debe ejecutarse sola (--workers=1).

test("CP-80 · sin red al guardar, el texto sigue, se avisa y se puede reintentar", async ({
  page,
  context,
  account,
}) => {
  const id = await addScript(account, { title: "Sin red", content: "Versión 1." });
  await signInAs(page, account);
  await page.goto(`/guiones/${id}`);
  // Se espera a que React tome el control del editor (escribir antes mezcla el texto inicial)
  await page.waitForLoadState("networkidle");
  const texto = "Versión 2, escrita sin conexión.";
  await page.getByLabel("Contenido").fill(texto);
  await expect(page.getByRole("status").filter({ hasText: /Cambios sin guardar/ })).toBeVisible();

  await context.setOffline(true);
  await page.getByRole("button", { name: /Guardar/ }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: /conect|conexión|servidor/i }),
  ).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByLabel("Contenido")).toHaveValue(texto);
  await expect(page.getByRole("status").filter({ hasText: /Cambios sin guardar/ })).toBeVisible();

  await context.setOffline(false);
  await page.getByRole("button", { name: /Guardar/ }).click();
  // La primera petición tras recuperar la red puede tardar (reconexión del navegador)
  await expect(page.getByRole("status").filter({ hasText: /^Guardado$/ })).toBeVisible({
    timeout: 15_000,
  });
  const { data } = await account.db.from("scripts").select("content").eq("id", id).single();
  expect(data?.content).toBe(texto);
});

test("CP-82 · ruta inexistente y guion inexistente muestran una pantalla comprensible", async ({
  page,
  account,
}) => {
  await page.goto("/esta-ruta-no-existe");
  await expect(page.locator("body")).not.toContainText(/Error:|at \w+ \(|stack|undefined/);
  await expect(
    page
      .getByRole("link")
      .filter({ hasText: /inicio|guiones/i })
      .first(),
  ).toBeVisible();

  await signInAs(page, account);
  await page.goto("/guiones/00000000-0000-4000-8000-000000000000");
  await expect(page.locator("body")).not.toContainText(/Error:|at \w+ \(|stack/);
  await expect(
    page
      .getByRole("link")
      .filter({ hasText: /inicio|guiones/i })
      .first(),
  ).toBeVisible();
});

test("CP-85 · HTML en guiones y categorías se muestra como texto y no se ejecuta", async ({
  page,
  account,
}) => {
  const payload = `<script>window.__xss=1</script><img src=x onerror="window.__xss=2">`;
  await addCategory(account, `<b onmouseover="window.__xss=3">Cat</b>`);
  const id = await addScript(account, { title: payload.slice(0, 100), content: payload });
  await page.addInitScript(() => ((window as unknown as { __xss: number }).__xss = 0));
  await signInAs(page, account);

  for (const path of ["/guiones", `/guiones/${id}`, "/categorias", `/guiones/${id}/leer`]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.mouse.move(200, 200);
    expect(await page.evaluate(() => (window as unknown as { __xss: number }).__xss), path).toBe(0);
    expect(await page.locator("main img[src='x'], main script:not([src])").count(), path).toBe(0);
  }
  await page.goto(`/guiones/${id}/leer`);
  await expect(page.getByTestId("teleprompter-text")).toContainText("<script>");
});
