/**
 * Motor de desplazamiento del teleprompter (ADR-04). TypeScript puro: sin React ni DOM.
 * La vista llama a tick() en cada requestAnimationFrame y aplica translate3d(0, -position, 0).
 * RF-TEL-02/03/04/05, RF-CTL-01/02/03. Estados: §5.1 del diseño detallado.
 */

export type EngineState = "paused" | "playing" | "finished";

export type EngineSnapshot = {
  position: number;
  maxPosition: number;
  /** 0 a 1 */
  progress: number;
  elapsedMs: number;
  state: EngineState;
};

/** Factor de la fórmula de velocidad (diseño §6.3): px/s = altura de línea × 0,15 × nivel. */
export const SPEED_FACTOR = 0.15;
/**
 * Tiempo máximo que se cuenta entre dos fotogramas. Cubre equipos lentos (hasta 1 fotograma
 * por segundo sin perder velocidad) y evita un salto grande al volver a una pestaña oculta.
 */
export const MAX_FRAME_MS = 1000;

export function pxPerSecondFor(speedLevel: number, lineHeightPx: number): number {
  return lineHeightPx * SPEED_FACTOR * speedLevel;
}

type Listener = () => void;

export class ScrollEngine {
  private position = 0;
  private maxPosition = 0;
  private pxPerSecond = 0;
  private state: EngineState = "paused";
  private elapsedMs = 0;
  private lastTick: number | null = null;
  private snapshot: EngineSnapshot;
  private listeners = new Set<Listener>();

  constructor() {
    this.snapshot = this.buildSnapshot();
  }

  start(): void {
    if (this.state === "playing") return;
    if (this.position >= this.maxPosition) return; // nada que leer
    this.state = "playing";
    this.lastTick = null;
    this.emit();
  }

  pause(): void {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.lastTick = null;
    this.emit();
  }

  toggle(): void {
    if (this.state === "playing") this.pause();
    else this.start();
  }

  /** RF-TEL-05: vuelve al principio, tiempo a 0 y estado pausado. */
  reset(): void {
    this.position = 0;
    this.elapsedMs = 0;
    this.state = "paused";
    this.lastTick = null;
    this.emit();
  }

  setSpeedLevel(level: number, lineHeightPx: number): void {
    this.pxPerSecond = pxPerSecondFor(level, lineHeightPx);
    this.emit();
  }

  /** RF-CTL-03: desplazamiento manual. Si estaba en marcha, sigue desde la nueva posición. */
  setPosition(px: number): void {
    const next = clamp(px, 0, this.maxPosition);
    if (next === this.position) return;
    this.position = next;
    if (this.state === "finished" && next < this.maxPosition) this.state = "paused";
    if (this.state === "playing" && next >= this.maxPosition) this.state = "finished";
    this.emit();
  }

  nudge(deltaPx: number): void {
    this.setPosition(this.position + deltaPx);
  }

  /**
   * Nuevo recorrido máximo (cambio de fuente, interlineado o tamaño de ventana).
   * Conserva el progreso relativo para no perder el punto de lectura (RF-TEL-06).
   */
  setBounds(maxPosition: number): void {
    const max = Math.max(0, maxPosition);
    if (max === this.maxPosition) return;
    const progress = this.maxPosition > 0 ? this.position / this.maxPosition : 0;
    this.maxPosition = max;
    this.position = clamp(progress * max, 0, max);
    if (this.state === "finished" && this.position < max) this.state = "paused";
    this.emit();
  }

  tick(nowMs: number): void {
    if (this.state !== "playing") return;
    if (this.lastTick === null) {
      this.lastTick = nowMs;
      return;
    }
    const dt = Math.min(Math.max(0, nowMs - this.lastTick), MAX_FRAME_MS);
    this.lastTick = nowMs;
    if (dt === 0) return;
    this.elapsedMs += dt;
    this.position += (this.pxPerSecond * dt) / 1000;
    if (this.position >= this.maxPosition) {
      this.position = this.maxPosition;
      this.state = "finished"; // RF-TEL-02: se detiene solo al final
      this.lastTick = null;
    }
    this.emit();
  }

  getSnapshot = (): EngineSnapshot => this.snapshot;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private buildSnapshot(): EngineSnapshot {
    return {
      position: this.position,
      maxPosition: this.maxPosition,
      progress: this.maxPosition > 0 ? this.position / this.maxPosition : 0,
      elapsedMs: this.elapsedMs,
      state: this.state,
    };
  }

  private emit(): void {
    this.snapshot = this.buildSnapshot();
    for (const l of this.listeners) l();
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

/** RF-CTL-01: mm:ss, o hh:mm:ss a partir de una hora. */
export function formatElapsed(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * Recorrido máximo: el progreso llega al 100 % cuando la última línea llega a la guía
 * de lectura (RF-CTL-02). El texto empieza con su primera línea sobre la guía.
 */
export function computeMaxPosition(contentHeightPx: number, lineHeightPx: number): number {
  return Math.max(0, contentHeightPx - lineHeightPx);
}
