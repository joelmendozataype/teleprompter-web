import { expect, test, type Page } from "@playwright/test";
import { setTheme, signIn } from "./helpers";

/**
 * RNF-INT-04 (2): todo se maneja con el teclado y el foco se ve.
 * Recorre cada pantalla con Tab y comprueba que cada elemento enfocado
 * muestra un indicador (contorno o sombra) que no tiene sin foco.
 */

async function tabThrough(page: Page, label: string, max = 60) {
  const seen = new Set<string>();
  const invisible: string[] = [];
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      // Se compara con una copia idéntica sin foco: el indicador debe cambiar algo.
      const look = (e: Element) => {
        const cs = getComputedStyle(e);
        const outline =
          cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0
            ? `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`
            : "none";
        return `${outline}|${cs.boxShadow}|${cs.borderColor}|${cs.backgroundColor}`;
      };
      const copy = el.cloneNode(false) as HTMLElement;
      copy.removeAttribute("id");
      copy.style.position = "absolute";
      copy.style.visibility = "hidden";
      el.parentElement?.append(copy);
      const differs = look(el) !== look(copy);
      copy.remove();
      const name =
        el.getAttribute("aria-label") ||
        el.textContent?.trim().slice(0, 40) ||
        el.getAttribute("name") ||
        el.tagName;
      return {
        key: `${el.tagName}:${name}`,
        visible: differs,
        devtools: !!el.closest("nextjs-portal"),
      };
    });
    if (!info || info.devtools) continue;
    if (seen.has(info.key)) break; // dio la vuelta
    seen.add(info.key);
    if (!info.visible) invisible.push(info.key);
  }
  expect.soft(seen.size, `${label}: elementos alcanzables con Tab`).toBeGreaterThan(0);
  expect.soft(invisible, `${label}: foco sin indicador visible`).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  test(`foco visible con teclado · tema ${theme}`, async ({ page }) => {
    test.setTimeout(180_000);
    await setTheme(page, theme);
    for (const path of ["/iniciar-sesion", "/registro", "/recuperar", "/ayuda", "/privacidad"]) {
      await page.goto(path);
      await tabThrough(page, path);
    }
    await signIn(page);
    const href = await page
      .locator('a[href^="/guiones/"]:not([href="/guiones/nuevo"])')
      .first()
      .getAttribute("href");
    const id = href!.split("/")[2];
    for (const path of [
      "/guiones",
      "/guiones/nuevo",
      `/guiones/${id}`,
      "/categorias",
      "/cuenta",
      `/guiones/${id}/leer`,
      `/guiones/${id}/grabar`,
    ]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await tabThrough(page, path);
    }
  });
}
