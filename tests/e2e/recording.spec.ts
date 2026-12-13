import type { Page } from "@playwright/test";
import { addScript, expect, signInAs, test, type Account } from "./fixtures";

/**
 * Fase 5 · Grabación: CP-40 a CP-48, CP-50, CP-52 y CP-88.
 * Cámara y micrófono simulados de Chrome. Se instrumenta la página para contar las
 * peticiones de cámara, guardar las pistas y simular un fallo de MediaRecorder.
 */

// OB-02: la cámara simulada a veces desaparece del navegador; se reintenta con uno nuevo.
test.describe.configure({ retries: 2 });

declare global {
  interface Window {
    __gum: number;
    __streams: MediaStream[];
    __recorders: MediaRecorder[];
    __chunks: number;
  }
}

async function open(page: Page, account: Account) {
  const id = await addScript(account, {
    title: "Lectura",
    content: Array.from({ length: 40 }, (_, i) => `Línea ${i + 1} del guion.`).join("\n\n"),
  });
  await page.addInitScript(() => {
    window.__gum = 0;
    window.__streams = [];
    window.__recorders = [];
    window.__chunks = 0;
    const md = navigator.mediaDevices;
    const orig = md.getUserMedia.bind(md);
    md.getUserMedia = async (c) => {
      window.__gum++;
      const s = await orig(c);
      window.__streams.push(s);
      return s;
    };
    const Native = window.MediaRecorder;
    window.MediaRecorder = class extends Native {
      constructor(...args: ConstructorParameters<typeof MediaRecorder>) {
        super(...args);
        window.__recorders.push(this);
        this.addEventListener("dataavailable", (e) => {
          if (e.data.size > 0) window.__chunks++;
        });
      }
    } as typeof MediaRecorder;
  });
  await signInAs(page, account);
  await page.goto(`/guiones/${id}/grabar`);
  await page.getByRole("button", { name: "Activar cámara" }).waitFor();
  return id;
}

const tracksLive = (page: Page) =>
  page.evaluate(() =>
    window.__streams.flatMap((s) => s.getTracks()).some((t) => t.readyState === "live"),
  );
const progress = (page: Page) =>
  page.getByLabel("Progreso de lectura").evaluate((el) => Number((el as HTMLInputElement).value));

async function activate(page: Page) {
  const t0 = Date.now();
  await page.getByRole("button", { name: "Activar cámara" }).click();
  await page.getByRole("button", { name: "Grabar", exact: true }).waitFor();
  await page.waitForFunction(() => {
    const v = document.querySelector<HTMLVideoElement>(
      'video[aria-label="Vista previa de la cámara"]',
    );
    return !!v && !v.paused && v.readyState >= 2;
  });
  return Date.now() - t0;
}

test("CP-40 y CP-41 · sin permisos al entrar; vista previa en menos de 3 s y silenciada", async ({
  page,
  account,
}) => {
  await open(page, account);
  await expect(page.getByText(/cámara y micrófono/)).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => window.__gum)).toBe(0);
  expect(await page.evaluate(() => window.__recorders.length)).toBe(0);

  const ms = await activate(page);
  expect(ms).toBeLessThan(3000);
  expect(await page.evaluate(() => window.__gum)).toBe(1);
  await expect(page.getByLabel("Vista previa de la cámara")).toHaveJSProperty("muted", true);
  // CP-53 (1): indicador de cámara activa en la aplicación
  await expect(page.getByText("Cámara activa")).toBeVisible();
  // RNF-PRO-02: activar la cámara no inicia ninguna grabación
  expect(await page.evaluate(() => window.__recorders.length)).toBe(0);
});

test("CP-42 a CP-47 y CP-53 · grabar, sincronizar, pausar, revisar y descargar", async ({
  page,
  account,
}) => {
  await open(page, account);
  // CP-47: formato visible antes de grabar
  await expect(page.getByText(/Formato de grabación en este navegador: (MP4|WebM)/)).toBeVisible();
  await activate(page);

  // CP-42 y CP-44: grabar inicia el indicador y el texto
  const p0 = await progress(page);
  await page.getByRole("button", { name: "Grabar", exact: true }).click();
  // CP-42 y CP-53 (2): indicador rojo con la duración
  const rec = page.getByRole("status").filter({ hasText: /GRABANDO \d\d:\d\d/ });
  await expect(rec).toBeVisible();
  // El fondo es el color --recording (rojo) del tema
  const colors = await rec.evaluate((el) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--recording)";
    document.body.append(probe);
    const expected = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { actual: getComputedStyle(el).backgroundColor, expected };
  });
  expect(colors.actual).toBe(colors.expected);
  await page.waitForTimeout(2000);
  expect(await progress(page)).toBeGreaterThan(p0);

  // CP-43 y CP-44: pausar la grabación pausa el texto; la pausa no cuenta
  await page.getByRole("button", { name: "Pausar grabación" }).click();
  const pPause = await progress(page);
  await page.waitForTimeout(2500);
  expect(await progress(page)).toBe(pPause);
  await expect(page.getByRole("status").filter({ hasText: /EN PAUSA/ })).toBeVisible();
  await page.getByRole("button", { name: "Reanudar grabación" }).click();
  await page.waitForTimeout(1000);
  expect(await progress(page)).toBeGreaterThan(pPause);

  // CP-44 (4): Espacio pausa solo el texto; la grabación sigue
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("Space");
  const pText = await progress(page);
  await page.waitForTimeout(1000);
  expect(await progress(page)).toBe(pText);
  await expect(page.getByRole("status").filter({ hasText: /GRABANDO/ })).toBeVisible();

  // CP-42 (2) y CP-44 (3): Detener lleva a la revisión y detiene el texto
  await page.getByRole("button", { name: "Detener" }).click();
  const video = page.getByLabel("Video grabado");
  await expect(video).toBeVisible();

  // CP-45: reproductor con controles
  await expect(video).toHaveAttribute("controls", "");

  // CP-42 (3) y CP-43: imagen y sonido; duración sin la pausa (≈ 4 s grabados, 2,5 s en pausa)
  const media = await video.evaluate(async (el) => {
    const v = el as HTMLVideoElement;
    v.muted = true;
    await v.play();
    await new Promise((r) => setTimeout(r, 1500));
    v.pause();
    let duration = v.duration;
    if (!Number.isFinite(duration)) {
      v.currentTime = 1e9; // WebM sin duración en la cabecera
      await new Promise((r) => setTimeout(r, 500));
      duration = v.duration;
    }
    const x = v as HTMLVideoElement & {
      webkitAudioDecodedByteCount?: number;
      webkitVideoDecodedByteCount?: number;
    };
    return {
      width: v.videoWidth,
      audio: x.webkitAudioDecodedByteCount ?? 0,
      video: x.webkitVideoDecodedByteCount ?? 0,
      duration,
    };
  });
  expect(media.width).toBeGreaterThan(0);
  expect(media.video).toBeGreaterThan(0);
  expect(media.audio).toBeGreaterThan(0);
  expect(media.duration).toBeGreaterThan(3);
  expect(media.duration).toBeLessThan(5.5);

  // CP-46: descarga con el nombre <titulo>_<AAAA-MM-DD_HH-mm>.<ext>
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Descargar" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^lectura_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}\.(mp4|webm)$/);
  const path = await file.path();
  const { statSync } = await import("node:fs");
  expect(statSync(path).size).toBeGreaterThan(10_000);
  await expect(page.getByText(/Descargado como/)).toBeVisible();

  // CP-47: página de compatibilidad
  await page.goto("/ayuda#compatibilidad");
  await expect(page.getByRole("heading", { name: "Compatibilidad de la grabación" })).toBeVisible();
});

test("CP-48 y CP-50 · avisos sin descargar y liberación de la cámara", async ({
  page,
  account,
}) => {
  const id = await open(page, account);
  await activate(page);

  // Desactivar cámara
  await page.getByRole("button", { name: "Desactivar cámara" }).click();
  expect(await tracksLive(page)).toBe(false);

  // Grabar y salir sin descargar → aviso (se cancela)
  await activate(page);
  await page.getByRole("button", { name: "Grabar", exact: true }).click();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Detener" }).click();
  await expect(page.getByRole("note")).toContainText("no se guarda en ningún servidor");
  let asked = "";
  page.once("dialog", async (d) => {
    asked = d.message();
    await d.dismiss();
  });
  await page.getByRole("link", { name: "Salir" }).click();
  expect(asked).toContain("no se guarda en ningún servidor");
  await expect(page).toHaveURL(new RegExp(`/guiones/${id}/grabar$`));

  // «Grabar de nuevo» sin descargar → confirmación; se cancela
  await page.getByRole("button", { name: "Grabar de nuevo" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("se perderá");
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByLabel("Video grabado")).toBeVisible();

  // «Descartar» sin descargar → confirmación; se confirma y se libera la cámara
  await page.getByRole("button", { name: "Descartar" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Descartar" }).click();
  await expect(page.getByRole("button", { name: "Activar cámara" })).toBeVisible();
  expect(await tracksLive(page)).toBe(false);

  // Salir de la pantalla con la cámara activa la libera
  await activate(page);
  const streams = await page.evaluate(() => window.__streams.length);
  await page.getByRole("link", { name: "Salir" }).click();
  await expect(page).toHaveURL(new RegExp(`/guiones/${id}$`));
  const live = await page.evaluate(
    (n) =>
      window.__streams
        .slice(0, n)
        .flatMap((s) => s.getTracks())
        .some((t) => t.readyState === "live"),
    streams,
  );
  expect(live).toBe(false);
});

test("CP-52 · si MediaRecorder falla, se avisa y se puede revisar lo grabado", async ({
  page,
  account,
}) => {
  await open(page, account);
  await activate(page);

  // Fallo sin datos: se avisa y se vuelve a la vista previa
  await page.getByRole("button", { name: "Grabar", exact: true }).click();
  await page.evaluate(() => {
    const r = window.__recorders.at(-1)!;
    r.dispatchEvent(new Event("error"));
  });
  await expect(page.getByText("La grabación se interrumpió")).toBeVisible();
  await page.getByRole("button", { name: "Aceptar" }).click();

  // Fallo con datos: se avisa y se puede revisar lo grabado.
  // Se espera a que llegue al menos un fragmento (el primero puede tardar más de 1 s).
  await page.evaluate(() => (window.__chunks = 0));
  await page.getByRole("button", { name: "Grabar", exact: true }).click();
  await page.waitForFunction(() => window.__chunks > 0, null, { timeout: 15_000 });
  await page.evaluate(() => {
    const r = window.__recorders.at(-1)!;
    r.dispatchEvent(new Event("error"));
  });
  await expect(page.getByLabel("Video grabado")).toBeVisible();
  await expect(page.getByText(/se interrumpió/)).toBeVisible();
});

test("CP-88 · ninguna petición envía el video durante grabar, reproducir y descargar", async ({
  page,
  account,
}) => {
  await open(page, account);
  const sent: string[] = [];
  page.on("request", (r) => {
    const body = r.postDataBuffer();
    if (r.method() !== "GET" || (body && body.length > 0)) {
      sent.push(`${r.method()} ${r.url()} ${body?.length ?? 0} B`);
    }
  });
  await activate(page);
  await page.getByRole("button", { name: "Grabar", exact: true }).click();
  await page.waitForTimeout(3000);
  await page.getByRole("button", { name: "Detener" }).click();
  await page.getByLabel("Video grabado").evaluate(async (el) => {
    const v = el as HTMLVideoElement;
    v.muted = true;
    await v.play();
    await new Promise((r) => setTimeout(r, 1000));
    v.pause();
  });
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Descargar" }).click();
  await download;
  expect(sent).toEqual([]);
});
