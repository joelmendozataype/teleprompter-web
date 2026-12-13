import type { Page } from "@playwright/test";
import { addCategory, addScript, expect, signInAs, test } from "./fixtures";

/** Fase 5 · Guiones y categorías: CP-10 a CP-19. */

const status = (page: Page) => page.getByRole("status").filter({ hasText: /cambios|guard/i });

/** Devuelve los títulos en el orden de la lista. */
const listedTitles = (page: Page) =>
  page.locator("main ul li a.font-semibold, main ul li a[class*='font-semibold']").allInnerTexts();

test("CP-10 · crear guion con datos válidos; título vacío, contenido vacío o demasiado largo no se guardan", async ({
  page,
  account,
}) => {
  await signInAs(page, account);
  await page.goto("/guiones/nuevo");
  await page.getByRole("button", { name: /Guardar/ }).click();
  await expect(page.getByText("El título es obligatorio.")).toBeVisible();
  await expect(page.getByText(/El contenido (es obligatorio|no puede estar vacío)/)).toBeVisible();

  await page.getByLabel("Título").fill("Mi primer guion");
  await page.getByLabel("Contenido").fill("   ");
  await page.getByRole("button", { name: /Guardar/ }).click();
  await expect(page.getByText("El contenido no puede estar vacío.")).toBeVisible();

  // 150 001 caracteres: error junto al campo y no se guarda
  await page.getByLabel("Contenido").fill("a".repeat(150_001));
  await page.getByRole("button", { name: /Guardar/ }).click();
  await expect(page.locator("#content-error")).toContainText("no puede superar");
  await expect(page).toHaveURL(/\/guiones\/nuevo/);

  await page.getByLabel("Contenido").fill("Hola.\nSegunda línea.");
  // Doble clic en «Guardar»: no debe crear dos guiones. (La carrera de DF-14, guardar de nuevo
  // justo después de «Guardado» en /guiones/nuevo, la reproduce la medición CP-69.)
  await page.getByRole("button", { name: /Guardar/ }).dblclick();
  await expect(page).toHaveURL(/\/guiones\/[0-9a-f-]{36}$/);
  await expect(status(page)).toHaveText(/Guardado/);
  await page.goto("/guiones");
  await expect(page.getByRole("link", { name: "Mi primer guion" })).toHaveCount(1);
  const { data } = await account.db.from("scripts").select("id");
  expect(data).toHaveLength(1);
});

test("CP-11 y CP-13 · editar con botón y Ctrl+S, estados del indicador y aviso al salir", async ({
  page,
  account,
}) => {
  const cat = await addCategory(account, "Clases");
  const id = await addScript(account, { title: "Original", content: "Texto original." });
  await signInAs(page, account);
  await page.goto(`/guiones/${id}`);
  await expect(status(page)).toHaveText("Sin cambios");

  await page.getByLabel("Título").fill("Editado");
  await page.getByLabel("Contenido").fill("Texto editado.");
  await page.getByLabel("Categoría").selectOption(cat);
  await expect(status(page)).toHaveText(/Cambios sin guardar/);

  // Aviso al salir con cambios sin guardar (se cancela y se sigue en el editor)
  let asked = "";
  page.once("dialog", async (d) => {
    asked = d.message();
    await d.dismiss();
  });
  await page.getByRole("main").getByRole("link", { name: "Mis guiones" }).click();
  await expect(page).toHaveURL(new RegExp(`/guiones/${id}$`));
  expect(asked).toContain("cambios sin guardar");

  await page.getByLabel("Contenido").press("Control+s");
  await expect(status(page)).toHaveText("Guardado");

  await page.reload();
  await expect(page.getByLabel("Título")).toHaveValue("Editado");
  await expect(page.getByLabel("Contenido")).toHaveValue("Texto editado.");
  await expect(page.getByLabel("Categoría")).toHaveValue(cat);

  // Con el botón y quitando la categoría
  await page.getByLabel("Categoría").selectOption("");
  await page.getByRole("button", { name: /Guardar/ }).click();
  await expect(status(page)).toHaveText("Guardado");
  await page.reload();
  await expect(page.getByLabel("Categoría")).toHaveValue("");
});

test("CP-12 · eliminar guion: diálogo con el título, cancelar no cambia nada, confirmar lo elimina", async ({
  page,
  account,
}) => {
  await addScript(account, { title: "Para borrar", content: "x" });
  await signInAs(page, account);
  await page.getByRole("button", { name: "Eliminar «Para borrar»" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("¿Eliminar «Para borrar»?");
  await dialog.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("link", { name: "Para borrar" })).toBeVisible();

  await page.getByRole("button", { name: "Eliminar «Para borrar»" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText("Se eliminó «Para borrar».")).toBeVisible();
  await expect(page.getByRole("link", { name: "Para borrar" })).toHaveCount(0);
  const { data } = await account.db.from("scripts").select("id");
  expect(data).toHaveLength(0);
});

test("CP-14 y CP-15 · estado vacío, orden por última modificación y accesos en un clic", async ({
  page,
  account,
}) => {
  await signInAs(page, account);
  await expect(page.getByText("Aún no tienes guiones.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Crear guion" })).toBeVisible();

  const a = await addScript(account, { title: "Guion A", content: "a" });
  await addScript(account, { title: "Guion B", content: "b" });
  await addScript(account, { title: "Guion C", content: "c" });
  await page.reload();
  expect(await listedTitles(page)).toEqual(["Guion C", "Guion B", "Guion A"]);

  // Al modificar A pasa a ser el primero
  await account.db.from("scripts").update({ content: "a2" }).eq("id", a);
  await page.reload();
  expect(await listedTitles(page)).toEqual(["Guion A", "Guion C", "Guion B"]);

  const card = page.locator("main li").filter({ hasText: "Guion A" });
  await expect(card.getByRole("link", { name: "Editar" })).toHaveAttribute("href", `/guiones/${a}`);
  await expect(card.getByRole("link", { name: "Leer" })).toHaveAttribute(
    "href",
    `/guiones/${a}/leer`,
  );
  await expect(card.getByRole("link", { name: "Grabar" })).toHaveAttribute(
    "href",
    `/guiones/${a}/grabar`,
  );
});

test("CP-16 · crear, renombrar y eliminar categorías; duplicados sin distinguir mayúsculas", async ({
  page,
  account,
}) => {
  await signInAs(page, account);
  await page.goto("/categorias");
  await page.getByLabel("Nueva categoría").fill("Trabajo");
  await page.getByRole("button", { name: "Crear" }).click();
  await expect(page.getByText("Se creó la categoría «Trabajo».")).toBeVisible();

  await page.getByLabel("Nueva categoría").fill("TRABAJO");
  await page.getByRole("button", { name: "Crear" }).click();
  await expect(page.getByText("Ya tienes una categoría con ese nombre.")).toBeVisible();

  await page.getByRole("button", { name: "Renombrar" }).click();
  await page.getByLabel("Nuevo nombre para Trabajo").fill("Oficina");
  await page.getByRole("button", { name: "Guardar nombre" }).click();
  await expect(page.getByText("Oficina", { exact: true })).toBeVisible();

  // Dos guiones en la categoría: el aviso indica cuántos quedarán sin categoría
  const { data } = await account.db.from("categories").select("id").single();
  await addScript(account, { title: "Uno", content: "1", category_id: data!.id });
  await addScript(account, { title: "Dos", content: "2", category_id: data!.id });
  await page.reload();
  await page.getByRole("button", { name: "Eliminar" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("Sus 2 guiones no se eliminarán");
  await dialog.getByRole("button", { name: "Eliminar categoría" }).click();
  await expect(page.getByText("Aún no tienes categorías.")).toBeVisible();
  const scripts = await account.db.from("scripts").select("category_id");
  expect(scripts.data?.map((s) => s.category_id)).toEqual([null, null]);
});

test("CP-17 · filtrar por categoría, «Sin categoría» y «Todas»", async ({ page, account }) => {
  const cat = await addCategory(account, "Ventas");
  await addScript(account, { title: "En ventas", content: "x", category_id: cat });
  await addScript(account, { title: "Suelto", content: "y" });
  await signInAs(page, account);
  const filters = page.getByRole("navigation", { name: "Filtrar por categoría" });

  await filters.getByRole("link", { name: /Ventas/ }).click();
  await expect(page).toHaveURL(new RegExp(`categoria=${cat}`));
  expect(await listedTitles(page)).toEqual(["En ventas"]);

  await filters.getByRole("link", { name: /Sin categoría/ }).click();
  await expect(page).toHaveURL(/categoria=ninguna/);
  expect(await listedTitles(page)).toEqual(["Suelto"]);

  await filters.getByRole("link", { name: /Todas/ }).click();
  await expect(page).toHaveURL(/\/guiones$/);
  expect((await listedTitles(page)).sort()).toEqual(["En ventas", "Suelto"]);
});

test("CP-18 · pegar texto con formato inserta texto plano con saltos de línea", async ({
  page,
  account,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signInAs(page, account);
  await page.goto("/guiones/nuevo");
  await page.getByLabel("Contenido").focus();
  await page.evaluate(async () => {
    const html =
      "<p><b>Hola</b> <i>mundo</i></p><p>Segunda <span style='color:red'>línea</span></p>";
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob(["Hola mundo\nSegunda línea"], { type: "text/plain" }),
      }),
    ]);
  });
  await page.keyboard.press("Control+v");
  const value = await page.getByLabel("Contenido").inputValue();
  expect(value).toBe("Hola mundo\nSegunda línea");
  expect(value).not.toMatch(/<|style=/);
});

test("CP-19 · importar .txt válido y rechazar otra extensión, más de 1 MB o contenido vacío", async ({
  page,
  account,
}) => {
  await signInAs(page, account);
  await page.goto("/guiones/nuevo");
  const input = page.locator('input[type="file"]');

  await input.setInputFiles({
    name: "notas.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("x"),
  });
  await expect(page.getByText("Solo se pueden importar archivos .txt.")).toBeVisible();

  await input.setInputFiles({
    name: "grande.txt",
    mimeType: "text/plain",
    buffer: Buffer.alloc(1024 * 1024 + 1, "a"),
  });
  await expect(page.getByText("El archivo supera el máximo de 1 MB.")).toBeVisible();

  await input.setInputFiles({
    name: "vacio.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("  \n "),
  });
  await expect(
    page.getByText(/El contenido no puede estar vacío|Contenido no válido/),
  ).toBeVisible();

  await input.setInputFiles({
    name: "Mi discurso.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Línea uno\nLínea dos con ñ y tildes áé", "utf8"),
  });
  await expect(page.getByLabel("Título")).toHaveValue("Mi discurso");
  await expect(page.getByLabel("Contenido")).toHaveValue("Línea uno\nLínea dos con ñ y tildes áé");
  await expect(page.getByText("Contenido importado. Recuerda guardar.")).toBeVisible();
});
