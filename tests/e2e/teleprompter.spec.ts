import type { Page } from "@playwright/test";
import { addScript, expect, signInAs, test, type Account } from "./fixtures";

/** Fase 5 · Teleprompter y control de lectura: CP-20 a CP-27 y CP-29 a CP-33. */

const CONTENT = Array.from(
  { length: 30 },
  (_, i) => `Párrafo ${i + 1}. Texto de prueba para el teleprompter.\n`,
).join("\n");

async function open(page: Page, account: Account) {
  const id = await addScript(account, { title: "Lectura", content: CONTENT });
  await signInAs(page, account);
  await page.goto(`/guiones/${id}/leer`);
  await page.getByTestId("teleprompter-text").waitFor();
  return id;
}

const progress = (page: Page) =>
  page.getByLabel("Progreso de lectura").evaluate((el) => Number((el as HTMLInputElement).value));
const clock = (page: Page) => page.getByLabel("Tiempo transcurrido").innerText();
const stepperValue = (page: Page, name: string) =>
  page.getByRole("group", { name }).locator("span[aria-live]").innerText();
const text = (page: Page) => page.getByTestId("teleprompter-text");

test("CP-20 · texto completo con saltos de línea y sin la navegación de la app", async ({
  page,
  account,
}) => {
  await open(page, account);
  expect((await text(page).innerText()).trim()).toBe(CONTENT.trim());
  await expect(text(page)).toHaveCSS("white-space", "pre-wrap");
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeHidden();
});

test("CP-21 a CP-24 · iniciar, velocidad, pausar, reanudar, reiniciar y final", async ({
  page,
  account,
}) => {
  await open(page, account);
  expect(await progress(page)).toBe(0);
  await expect(page.getByLabel("Tiempo transcurrido")).toHaveText("00:00");

  // CP-22: nivel visible y cambiable antes de leer
  expect(await stepperValue(page, "Velocidad")).toBe("3");
  await page.keyboard.press("ArrowUp");
  expect(await stepperValue(page, "Velocidad")).toBe("4");

  // CP-21: avanza solo
  await page.keyboard.press("Space");
  await page.waitForTimeout(2200);
  const p1 = await progress(page);
  expect(p1).toBeGreaterThan(0);
  expect(await clock(page)).toMatch(/^00:0[1-3]$/);

  // CP-22: durante la lectura
  await page.getByRole("button", { name: "Subir velocidad" }).click();
  expect(await stepperValue(page, "Velocidad")).toBe("5");
  // El foco queda en el botón (Espacio lo pulsaría); se quita para usar el atajo
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  // CP-23: pausar detiene posición y reloj; reanudar sigue desde ahí
  await page.keyboard.press("Space");
  const paused = await progress(page);
  const pausedClock = await clock(page);
  await page.waitForTimeout(1500);
  expect(await progress(page)).toBe(paused);
  expect(await clock(page)).toBe(pausedClock);
  await page.keyboard.press("Space");
  await page.waitForTimeout(800);
  expect(await progress(page)).toBeGreaterThan(paused);

  // CP-24: reiniciar → 0, 00:00 y en pausa
  await page.keyboard.press("Home");
  expect(await progress(page)).toBe(0);
  await expect(page.getByLabel("Tiempo transcurrido")).toHaveText("00:00");
  await expect(page.getByRole("button", { name: "Iniciar" })).toBeVisible();

  // CP-21: al final, 100 % y se detiene solo
  const max = await page
    .getByLabel("Progreso de lectura")
    .evaluate((el) => Number((el as HTMLInputElement).max));
  await page.getByLabel("Progreso de lectura").fill(String(max - 5));
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Fin del guion" })).toBeVisible({ timeout: 5000 });
  await expect(page.getByText("100 %")).toBeVisible();
});

test("CP-25 a CP-27 y CP-29 · letra, interlineado, colores, contraste, espejo y guía", async ({
  page,
  account,
}) => {
  await open(page, account);
  // CP-25: letra al instante (48 → 52 px) e interlineado
  await page.getByRole("button", { name: "Subir tamaño de letra" }).click();
  await expect(text(page)).toHaveCSS("font-size", "52px");
  await page.getByRole("button", { name: "Interlineado y colores" }).click();
  const before = await text(page).evaluate((el) => getComputedStyle(el).lineHeight);
  await page.getByRole("button", { name: "Subir interlineado" }).click();
  await expect
    .poll(() => text(page).evaluate((el) => getComputedStyle(el).lineHeight))
    .not.toBe(before);

  // CP-26: combinación predefinida y advertencia con poco contraste
  await page.getByRole("button", { name: "Amarillo sobre negro" }).click();
  await expect(text(page)).toHaveCSS("color", "rgb(255, 230, 0)");
  await page.locator('input[type="color"]').first().fill("#333333");
  await expect(page.getByRole("status").filter({ hasText: /contraste/i })).toBeVisible();

  // CP-27: espejo solo en el texto
  await page.keyboard.press("Escape");
  await page.keyboard.press("m");
  await expect(text(page)).toHaveCSS("transform", "matrix(-1, 0, 0, 1, 0, 0)");
  await expect(page.getByRole("button", { name: "Modo espejo" })).not.toHaveCSS(
    "transform",
    "matrix(-1, 0, 0, 1, 0, 0)",
  );

  // CP-29: guía de lectura activable
  const overlays = () => page.locator('[aria-hidden="true"].pointer-events-none.absolute.inset-0');
  await expect(overlays()).toHaveCount(1);
  await page.getByRole("button", { name: "Guía de lectura" }).click();
  await expect(overlays()).toHaveCount(0);
});

test("CP-30 · las preferencias se recuperan al volver a abrir", async ({ page, account }) => {
  await open(page, account);
  await page.getByRole("button", { name: "Subir tamaño de letra" }).click();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("m");
  await page.reload();
  await text(page).waitFor();
  await expect(text(page)).toHaveCSS("font-size", "52px");
  expect(await stepperValue(page, "Velocidad")).toBe("4");
  await expect(text(page)).toHaveCSS("transform", "matrix(-1, 0, 0, 1, 0, 0)");
});

test("CP-31 · desplazamiento manual en pausa y en marcha", async ({ page, account }) => {
  await open(page, account);
  await page.mouse.move(400, 300);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => progress(page)).toBeGreaterThan(0);
  const manual = await progress(page);

  await page.keyboard.press("Space");
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, 400);
  const afterWheel = await progress(page);
  expect(afterWheel).toBeGreaterThan(manual + 300);
  await page.waitForTimeout(800);
  expect(await progress(page)).toBeGreaterThan(afterWheel);
});

test("CP-32 y CP-33 · atajos y ayuda de atajos (? y Esc)", async ({ page, account }) => {
  await open(page, account);
  await page.keyboard.press("+");
  await expect(text(page)).toHaveCSS("font-size", "52px");
  await page.keyboard.press("-");
  await expect(text(page)).toHaveCSS("font-size", "48px");
  await page.keyboard.press("ArrowDown");
  expect(await stepperValue(page, "Velocidad")).toBe("2");

  await page.keyboard.press("?");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  // Con la ayuda abierta, los atajos no actúan
  await page.keyboard.press("m");
  await expect(text(page)).not.toHaveCSS("transform", "matrix(-1, 0, 0, 1, 0, 0)");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: /Atajos/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
