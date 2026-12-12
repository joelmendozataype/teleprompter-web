import { describe, expect, it } from "vitest";
import {
  computeMaxPosition,
  formatElapsed,
  MAX_FRAME_MS,
  pxPerSecondFor,
  ScrollEngine,
} from "@/features/teleprompter/scroll-engine";

/** Motor con recorrido, nivel de velocidad y altura de línea dados. */
function engine(max = 1000, level = 5, lineHeightPx = 72) {
  const e = new ScrollEngine();
  e.setBounds(max);
  e.setSpeedLevel(level, lineHeightPx);
  return e;
}

/** Avanza el reloj en pasos exactos de 10 ms durante `ms`. */
function run(e: ScrollEngine, fromMs: number, ms: number): number {
  let t = fromMs;
  e.tick(t);
  for (let i = 0; i < ms / 10; i++) {
    t += 10;
    e.tick(t);
  }
  return t;
}

describe("pxPerSecondFor (fórmula de velocidad)", () => {
  it("es altura de línea × 0,15 × nivel", () => {
    expect(pxPerSecondFor(3, 72)).toBeCloseTo(32.4);
    expect(pxPerSecondFor(10, 72)).toBeCloseTo(108);
  });
});

describe("ScrollEngine", () => {
  it("empieza pausado en la posición 0 con tiempo 0", () => {
    const s = engine().getSnapshot();
    expect(s).toMatchObject({ position: 0, elapsedMs: 0, state: "paused", progress: 0 });
  });

  it("al iniciar avanza a velocidad constante (RF-TEL-02)", () => {
    const e = engine(10_000, 5, 72); // 54 px/s
    e.start();
    run(e, 0, 1000);
    expect(e.getSnapshot().position).toBeCloseTo(54, 0);
    expect(e.getSnapshot().elapsedMs).toBeCloseTo(1000, -1);
  });

  it("el primer fotograma tras iniciar no avanza (sin saltos)", () => {
    const e = engine();
    e.start();
    e.tick(5_000);
    expect(e.getSnapshot().position).toBe(0);
  });

  it("con pocos fotogramas por segundo mantiene la velocidad (equipos lentos)", () => {
    const e = engine(10_000, 10, 100); // 150 px/s
    e.start();
    e.tick(0);
    for (let t = 200; t <= 1000; t += 200) e.tick(t); // 5 fotogramas por segundo
    expect(e.getSnapshot().elapsedMs).toBe(1000);
    expect(e.getSnapshot().position).toBeCloseTo(150);
  });

  it("limita el tiempo entre fotogramas para no saltar tras ocultar la pestaña", () => {
    const e = engine(100_000, 10, 100); // 150 px/s
    e.start();
    e.tick(0);
    e.tick(60_000);
    expect(e.getSnapshot().elapsedMs).toBe(MAX_FRAME_MS);
    expect(e.getSnapshot().position).toBeCloseTo(150);
  });

  it("pausar detiene posición y tiempo; reanudar sigue desde ahí (RF-TEL-04, RF-CTL-01)", () => {
    const e = engine(10_000);
    e.start();
    const t = run(e, 0, 500);
    e.pause();
    const paused = e.getSnapshot();
    e.tick(t + 2000);
    expect(e.getSnapshot()).toEqual(paused);
    e.start();
    run(e, t + 3000, 500);
    expect(e.getSnapshot().position).toBeGreaterThan(paused.position);
  });

  it("cambiar la velocidad durante la lectura se aplica al instante (RF-TEL-03)", () => {
    const e = engine(100_000, 1, 100); // 15 px/s
    e.start();
    const t = run(e, 0, 1000);
    const p1 = e.getSnapshot().position;
    e.setSpeedLevel(10, 100); // 150 px/s
    run(e, t, 1000);
    expect(e.getSnapshot().position - p1).toBeCloseTo(150, 0);
  });

  it("se detiene solo al llegar al final (RF-TEL-02, RF-CTL-02)", () => {
    const e = engine(100, 10, 100);
    e.start();
    run(e, 0, 5000);
    expect(e.getSnapshot()).toMatchObject({ position: 100, progress: 1, state: "finished" });
  });

  it("reiniciar vuelve al principio, con tiempo 0 y en pausa (RF-TEL-05)", () => {
    const e = engine();
    e.start();
    run(e, 0, 1000);
    e.reset();
    expect(e.getSnapshot()).toMatchObject({ position: 0, elapsedMs: 0, state: "paused" });
  });

  it("toggle alterna entre en marcha y en pausa", () => {
    const e = engine();
    e.toggle();
    expect(e.getSnapshot().state).toBe("playing");
    e.toggle();
    expect(e.getSnapshot().state).toBe("paused");
  });

  it("no inicia si no hay recorrido (texto que cabe en pantalla)", () => {
    const e = engine(0);
    e.start();
    expect(e.getSnapshot().state).toBe("paused");
  });

  it("el desplazamiento manual mueve la posición y se limita al recorrido (RF-CTL-03)", () => {
    const e = engine(1000);
    e.setPosition(400);
    expect(e.getSnapshot().progress).toBeCloseTo(0.4);
    e.nudge(-1000);
    expect(e.getSnapshot().position).toBe(0);
    e.nudge(5000);
    expect(e.getSnapshot().position).toBe(1000);
  });

  it("si estaba en marcha, el desplazamiento manual no la detiene", () => {
    const e = engine(10_000);
    e.start();
    e.setPosition(5000);
    expect(e.getSnapshot().state).toBe("playing");
    run(e, 0, 500);
    expect(e.getSnapshot().position).toBeGreaterThan(5000);
  });

  it("desde 'finalizado', retroceder a mano pasa a 'pausado'", () => {
    const e = engine(100, 10, 100);
    e.start();
    run(e, 0, 5000);
    e.nudge(-50);
    expect(e.getSnapshot().state).toBe("paused");
  });

  it("al cambiar el recorrido conserva el progreso (RF-TEL-06)", () => {
    const e = engine(1000);
    e.setPosition(250);
    e.setBounds(2000);
    expect(e.getSnapshot().position).toBe(500);
    expect(e.getSnapshot().progress).toBeCloseTo(0.25);
  });

  it("notifica a los suscriptores y permite anular la suscripción", () => {
    const e = engine();
    let calls = 0;
    const off = e.subscribe(() => calls++);
    e.setPosition(10);
    off();
    e.setPosition(20);
    expect(calls).toBe(1);
  });

  it("getSnapshot devuelve el mismo objeto si nada cambió (useSyncExternalStore)", () => {
    const e = engine();
    expect(e.getSnapshot()).toBe(e.getSnapshot());
  });
});

describe("computeMaxPosition", () => {
  it("el 100 % es cuando la última línea llega a la guía", () => {
    expect(computeMaxPosition(1000, 72)).toBe(928);
    expect(computeMaxPosition(50, 72)).toBe(0);
  });
});

describe("formatElapsed (RF-CTL-01)", () => {
  it.each([
    [0, "00:00"],
    [59_999, "00:59"],
    [61_000, "01:01"],
    [3_599_000, "59:59"],
    [3_600_000, "01:00:00"],
    [3_725_000, "01:02:05"],
    [-5, "00:00"],
  ])("%i ms → %s", (ms, text) => {
    expect(formatElapsed(ms)).toBe(text);
  });
});
