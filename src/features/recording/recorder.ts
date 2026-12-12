/**
 * Grabador local con MediaRecorder (ADR-05, RF-GRA-03, RF-GRA-04, RN-11).
 * Los fragmentos se guardan en memoria; nunca se envían a un servidor.
 */

export const TIMESLICE_MS = 1000;

export type RecorderState = "inactive" | "recording" | "paused";

export type RecordingResult = { blob: Blob; mimeType: string; durationMs: number };

/** Subconjunto de MediaRecorder que se usa (permite probar con un doble). */
export type RecorderLike = {
  state: RecorderState;
  mimeType: string;
  ondataavailable: ((e: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
  onerror: ((e: unknown) => void) | null;
  start(timeslice?: number): void;
  stop(): void;
  pause?: () => void;
  resume?: () => void;
};

export type RecorderFactory = (stream: MediaStream, mimeType: string) => RecorderLike;

export const browserRecorderFactory: RecorderFactory = (stream, mimeType) =>
  new MediaRecorder(stream, { mimeType }) as unknown as RecorderLike;

/** RF-GRA-04: el navegador permite pausar la grabación. */
export function canPauseRecording(): boolean {
  return (
    typeof MediaRecorder !== "undefined" &&
    typeof MediaRecorder.prototype.pause === "function" &&
    typeof MediaRecorder.prototype.resume === "function"
  );
}

export class RecorderService {
  private recorder: RecorderLike;
  private chunks: Blob[] = [];
  private startedAt = 0;
  private pausedAt: number | null = null;
  private pausedTotal = 0;
  private stopPromise: Promise<RecordingResult> | null = null;
  private errorListener: ((e: unknown) => void) | null = null;

  constructor(
    stream: MediaStream,
    readonly mimeType: string,
    factory: RecorderFactory = browserRecorderFactory,
    private now: () => number = () => performance.now(),
  ) {
    this.recorder = factory(stream, mimeType);
    this.recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.chunks.push(e.data);
    };
    this.recorder.onerror = (e) => this.errorListener?.(e);
  }

  get state(): RecorderState {
    return this.recorder.state;
  }

  get hasData(): boolean {
    return this.chunks.length > 0;
  }

  onError(cb: (e: unknown) => void): void {
    this.errorListener = cb;
  }

  /** RNF-PRO-02: solo se llama desde la acción «Grabar» del usuario. */
  start(): void {
    this.chunks = [];
    this.pausedTotal = 0;
    this.pausedAt = null;
    this.startedAt = this.now();
    this.recorder.start(TIMESLICE_MS);
  }

  pause(): void {
    if (this.recorder.state !== "recording" || !this.recorder.pause) return;
    this.recorder.pause();
    this.pausedAt = this.now();
  }

  resume(): void {
    if (this.recorder.state !== "paused" || !this.recorder.resume) return;
    this.recorder.resume();
    if (this.pausedAt !== null) this.pausedTotal += this.now() - this.pausedAt;
    this.pausedAt = null;
  }

  /** Duración grabada sin contar las pausas. */
  elapsedMs(): number {
    if (this.startedAt === 0) return 0;
    const end = this.pausedAt ?? this.now();
    return Math.max(0, end - this.startedAt - this.pausedTotal);
  }

  stop(): Promise<RecordingResult> {
    if (this.stopPromise) return this.stopPromise;
    const durationMs = this.elapsedMs();
    this.stopPromise = new Promise((resolve) => {
      const finish = () =>
        resolve({
          blob: new Blob(this.chunks, { type: this.recorder.mimeType || this.mimeType }),
          mimeType: this.recorder.mimeType || this.mimeType,
          durationMs,
        });
      if (this.recorder.state === "inactive") {
        finish();
        return;
      }
      // onstop llega después del último dataavailable: el video queda completo.
      this.recorder.onstop = finish;
      this.recorder.stop();
    });
    return this.stopPromise;
  }
}
