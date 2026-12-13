import type { Page } from "@playwright/test";
import { addScript, expect, signInAs, test } from "./fixtures";

/**
 * Fase 5 · Mediciones de rendimiento: CP-67, CP-69, CP-70 y CP-71.
 * Solo con PERF=1 y contra la compilación de producción (E2E_BASE_URL, `next start`).
 * Los resultados se imprimen como «[MED] …» para copiarlos al informe.
 */
test.skip(!process.env.PERF, "Mediciones: ejecutar con PERF=1 contra next start");

const report = (name: string, data: unknown) =>
  console.log(`[MED] ${name} ${JSON.stringify(data)}`);

function percentile(values: number[], p: number) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

/** Mide fotogramas y bloqueos del hilo principal durante `ms` con el texto en marcha. */
async function measureScroll(page: Page, ms: number) {
  return page.evaluate(async (duration) => {
    const frames: number[] = [];
    const longTasks: number[] = [];
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) longTasks.push(e.duration);
    });
    obs.observe({ type: "longtask", buffered: false });
    await new Promise<void>((resolve) => {
      let last = performance.now();
      const start = last;
      const tick = (t: number) => {
        frames.push(t - last);
        last = t;
        if (t - start < duration) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    obs.disconnect();
    const total = frames.reduce((a, b) => a + b, 0);
    return {
      fps: Math.round((frames.length / total) * 1000 * 10) / 10,
      maxFrameMs: Math.round(Math.max(...frames)),
      framesOver100ms: frames.filter((f) => f > 100).length,
      longTasksOver100ms: longTasks.filter((d) => d > 100).length,
    };
  }, ms);
}

test("CP-67 · 60 s de desplazamiento: fps medios y bloqueos", async ({ page, account }) => {
  test.setTimeout(120_000);
  const content = Array.from({ length: 400 }, (_, i) => `Línea ${i + 1} del guion de prueba.`).join(
    "\n",
  );
  const id = await addScript(account, { title: "Fluidez", content });
  await signInAs(page, account);
  await page.goto(`/guiones/${id}/leer`);
  await page.getByTestId("teleprompter-text").waitFor();
  await page.keyboard.press("Space");
  const r = await measureScroll(page, 60_000);
  report("CP-67 escritorio (headless)", r);
  expect(r.fps).toBeGreaterThanOrEqual(55);
  expect(r.framesOver100ms).toBe(0);
});

test("CP-71 · guion de 150 000 caracteres: carga ≤ 2 s y fluidez", async ({ page, account }) => {
  test.setTimeout(120_000);
  const line =
    "Este es un texto largo para medir la carga del teleprompter con muchos caracteres.\n";
  const content = line.repeat(Math.ceil(150_000 / line.length)).slice(0, 150_000);
  const id = await addScript(account, { title: "Largo", content });
  await signInAs(page, account);
  const t0 = Date.now();
  await page.goto(`/guiones/${id}/leer`);
  await expect(page.getByTestId("teleprompter-text")).toContainText("Este es un texto largo");
  const loadMs = Date.now() - t0;
  await page.keyboard.press("Space");
  const r = await measureScroll(page, 60_000);
  report("CP-71", { chars: content.length, loadMs, ...r });
  expect(loadMs).toBeLessThanOrEqual(2000);
  expect(r.fps).toBeGreaterThanOrEqual(55);
});

test("CP-69 · crear, editar, eliminar y listar: percentil 95 ≤ 2 s (20 mediciones)", async ({
  page,
  account,
}) => {
  test.setTimeout(600_000);
  await signInAs(page, account);
  const times = {
    crear: [] as number[],
    editar: [] as number[],
    eliminar: [] as number[],
    listar: [] as number[],
  };

  for (let i = 0; i < 20; i++) {
    // Crear: desde «Guardar» hasta que la página del guion dice «Guardado»
    await page.goto("/guiones/nuevo");
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Título").fill(`Medición ${i}`);
    await page.getByLabel("Contenido").fill("Texto de la medición.");
    let t = Date.now();
    await page.getByRole("button", { name: /Guardar/ }).click();
    await expect(page.getByRole("status").filter({ hasText: /^Guardado$/ })).toBeVisible();
    times.crear.push(Date.now() - t);

    // Editar
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Contenido").fill(`Texto editado ${i}.`);
    t = Date.now();
    await page.getByRole("button", { name: /Guardar/ }).click();
    await expect(page.getByRole("status").filter({ hasText: /^Guardado$/ })).toBeVisible();
    times.editar.push(Date.now() - t);

    // Listar: navegación hasta ver la lista
    t = Date.now();
    await page.goto("/guiones");
    await expect(
      page.getByRole("link", { name: `Medición ${i}`, exact: true }).first(),
    ).toBeVisible();
    times.listar.push(Date.now() - t);

    // Eliminar: desde confirmar hasta el aviso de resultado
    await page.getByRole("button", { name: `Eliminar «Medición ${i}»` }).click();
    t = Date.now();
    await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
    await expect(page.getByText(`Se eliminó «Medición ${i}».`)).toBeVisible();
    times.eliminar.push(Date.now() - t);
  }
  const summary = Object.fromEntries(
    Object.entries(times).map(([k, v]) => [
      k,
      { p50: percentile(v, 50), p95: percentile(v, 95), max: Math.max(...v), n: v.length },
    ]),
  );
  report("CP-69", summary);
  for (const v of Object.values(summary)) expect(v.p95).toBeLessThanOrEqual(2000);
});

test("CP-70 · grabación continua de 30 min que se reproduce entera", async ({ page, account }) => {
  const minutes = Number(process.env.PERF_REC_MIN ?? 30);
  test.setTimeout((minutes + 5) * 60_000);
  const id = await addScript(account, {
    title: "Larga",
    content: "Grabación larga.\n".repeat(200),
  });
  await signInAs(page, account);
  await page.goto(`/guiones/${id}/grabar`);
  await page.getByRole("button", { name: "Activar cámara" }).click();
  await page.getByRole("button", { name: "Grabar", exact: true }).click();
  const heap: number[] = [];
  for (let m = 0; m < minutes; m++) {
    await page.waitForTimeout(60_000);
    heap.push(
      await page.evaluate(() =>
        Math.round(
          ((performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
            ?.usedJSHeapSize ?? 0) / 1048576,
        ),
      ),
    );
  }
  await page.getByRole("button", { name: "Detener" }).click();
  const video = page.getByLabel("Video grabado");
  await expect(video).toBeVisible({ timeout: 60_000 });
  const info = await video.evaluate(async (el) => {
    const v = el as HTMLVideoElement;
    v.muted = true;
    await new Promise((r) =>
      v.readyState >= 1 ? r(null) : v.addEventListener("loadedmetadata", r),
    );
    let duration = v.duration;
    if (!Number.isFinite(duration)) {
      v.currentTime = 1e9;
      await new Promise((r) => setTimeout(r, 2000));
      duration = v.duration;
    }
    // Se salta casi al final y se comprueba que se puede reproducir ahí
    v.currentTime = Math.max(0, duration - 5);
    await new Promise((r) => v.addEventListener("seeked", r, { once: true }));
    await v.play();
    await new Promise((r) => setTimeout(r, 1500));
    const playedAtEnd = v.currentTime > duration - 5;
    v.pause();
    const blob = await fetch(v.src)
      .then((r) => r.blob())
      .catch(() => null);
    return { duration, playedAtEnd, sizeMB: blob ? Math.round(blob.size / 1048576) : null };
  });
  const text = await page.locator("main").innerText();
  report("CP-70", {
    minutes,
    ...info,
    heapMB: heap,
    summary: text.match(/(MP4|WebM) · [^\n]+/)?.[0],
  });
  expect(info.duration).toBeGreaterThan(minutes * 60 - 10);
  expect(info.playedAtEnd).toBe(true);
});
