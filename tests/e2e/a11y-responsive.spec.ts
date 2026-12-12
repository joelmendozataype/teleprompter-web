import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { setTheme, signIn } from "./helpers";

/**
 * RNF-INT-01 (responsive) y RNF-INT-04 (accesibilidad):
 * cada pantalla, en los dos temas y en 5 tamaños (vertical y horizontal),
 * sin desbordamiento horizontal y sin infracciones graves o críticas de axe-core.
 */

const VIEWPORTS = [
  { name: "360 vertical", width: 360, height: 740 },
  { name: "740 horizontal", width: 740, height: 360 },
  { name: "768 vertical", width: 768, height: 1024 },
  { name: "1024 horizontal", width: 1024, height: 768 },
  { name: "1280", width: 1280, height: 800 },
] as const;

const THEMES = ["light", "dark"] as const;

const PUBLIC_PAGES = ["/iniciar-sesion", "/registro", "/recuperar", "/ayuda", "/privacidad"];

type Screen = { name: string; open: (page: Page) => Promise<void> };

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function check(page: Page, label: string) {
  // Sin transiciones: axe mediría colores intermedios (p. ej., el selector de tema al montarse).
  await page.addStyleTag({
    content: "*,*::before,*::after{transition:none!important;animation:none!important}",
  });
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const serious = results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes
        .slice(0, 3)
        .map((n) => `${n.target.join(" ")} → ${n.failureSummary?.split("\n").slice(1).join(" ")}`),
    }));
  expect.soft(serious, `axe en ${label}`).toEqual([]);

  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const over = doc.scrollWidth - doc.clientWidth;
    if (over <= 1) return null;
    // Elementos que salen por la derecha, para localizar el problema
    const culprits = [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
      .slice(0, 3)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
    return { over, culprits };
  });
  expect.soft(overflow, `desbordamiento horizontal en ${label}`).toBeNull();
}

for (const theme of THEMES) {
  test.describe(`tema ${theme}`, () => {
    test("pantallas públicas", async ({ page }) => {
      test.setTimeout(300_000);
      await setTheme(page, theme);
      for (const vp of VIEWPORTS) {
        await page.setViewportSize(vp);
        for (const path of PUBLIC_PAGES) {
          await page.goto(path);
          await check(page, `${path} · ${vp.name} · ${theme}`);
        }
      }
    });

    test("pantallas de la aplicación", async ({ page }) => {
      test.setTimeout(300_000);
      await setTheme(page, theme);
      await signIn(page);
      const href = await page
        .locator('a[href^="/guiones/"]:not([href="/guiones/nuevo"])')
        .first()
        .getAttribute("href");
      expect(href, "el usuario de prueba necesita al menos un guion").toBeTruthy();
      const id = href!.split("/")[2];

      const screens: Screen[] = [
        { name: "/guiones", open: (p) => p.goto("/guiones").then(() => undefined) },
        { name: "/guiones/nuevo", open: (p) => p.goto("/guiones/nuevo").then(() => undefined) },
        { name: "editar guion", open: (p) => p.goto(`/guiones/${id}`).then(() => undefined) },
        { name: "/categorias", open: (p) => p.goto("/categorias").then(() => undefined) },
        { name: "/cuenta", open: (p) => p.goto("/cuenta").then(() => undefined) },
        {
          name: "teleprompter",
          open: async (p) => {
            await p.goto(`/guiones/${id}/leer`);
            await p.getByTestId("teleprompter-text").waitFor();
          },
        },
        {
          name: "grabación (inicio)",
          open: async (p) => {
            await p.goto(`/guiones/${id}/grabar`);
            await p.getByRole("button", { name: "Activar cámara" }).waitFor();
          },
        },
      ];

      for (const vp of VIEWPORTS) {
        await page.setViewportSize(vp);
        for (const s of screens) {
          await s.open(page);
          await check(page, `${s.name} · ${vp.name} · ${theme}`);
        }
      }
    });
  });
}

test.describe("grabación con cámara simulada", () => {
  // OB-02: la cámara simulada de Chrome a veces desaparece de la lista de dispositivos
  // tras una grabación y no vuelve en ese navegador; al reintentar se abre uno nuevo.
  test.describe.configure({ retries: 2 });

  for (const vp of [VIEWPORTS[0], VIEWPORTS[1], VIEWPORTS[4]]) {
    test(`vista previa, grabación y revisión · ${vp.name}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize(vp);
      await signIn(page);
      const href = await page
        .locator('a[href^="/guiones/"]:not([href="/guiones/nuevo"])')
        .first()
        .getAttribute("href");
      const id = href!.split("/")[2];
      await page.goto(`/guiones/${id}/grabar`);
      await page.getByRole("button", { name: "Activar cámara" }).click();
      await page.getByRole("button", { name: "Grabar", exact: true }).waitFor();
      await check(page, `grabación (vista previa) · ${vp.name}`);
      await page.getByRole("button", { name: "Grabar", exact: true }).click();
      await page.waitForTimeout(2500);
      await check(page, `grabación (grabando) · ${vp.name}`);
      await page.getByRole("button", { name: "Detener" }).click();
      await page.getByLabel("Video grabado").waitFor();
      await check(page, `revisión · ${vp.name}`);
      await page.getByRole("button", { name: "Descartar" }).click();
      await page.getByRole("alertdialog").getByRole("button", { name: "Descartar" }).click();
      await page.getByRole("button", { name: "Activar cámara" }).waitFor();
    });
  }
});
