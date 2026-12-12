import { describe, expect, it, vi } from "vitest";
import { selectMimeType, MIME_CANDIDATES } from "@/features/recording/mime";
import { buildFileName, formatStamp, slugify, SLUG_MAX } from "@/features/recording/file-name";
import {
  AUDIO_CONSTRAINTS,
  MediaAccessError,
  mapMediaError,
  requestStream,
  stopStream,
  VIDEO_CONSTRAINTS,
} from "@/features/recording/media-access";
import {
  RecorderService,
  TIMESLICE_MS,
  type RecorderLike,
  type RecorderState,
} from "@/features/recording/recorder";

describe("selección de formato (ADR-05, RNF-COM-02)", () => {
  it("prefiere MP4 con códecs si el navegador lo admite", () => {
    expect(selectMimeType(() => true)).toEqual({
      mimeType: MIME_CANDIDATES[0],
      extension: "mp4",
      label: "MP4",
    });
  });

  it("si no hay MP4 usa WebM, en el orden de prioridad", () => {
    const supported = new Set(["video/webm;codecs=vp8,opus", "video/webm"]);
    expect(selectMimeType((t) => supported.has(t))).toEqual({
      mimeType: "video/webm;codecs=vp8,opus",
      extension: "webm",
      label: "WebM",
    });
  });

  it("devuelve null si no hay ningún formato compatible o la consulta falla", () => {
    expect(selectMimeType(() => false)).toBeNull();
    expect(
      selectMimeType(() => {
        throw new Error("x");
      }),
    ).toBeNull();
  });
});

describe("nombre del archivo (RF-GRA-08)", () => {
  it("quita tildes, ñ y símbolos, y usa minúsculas con guiones", () => {
    expect(slugify("Exposición — Ingeniería de Requisitos!")).toBe(
      "exposicion-ingenieria-de-requisitos",
    );
    expect(slugify("Año 2026: «Señal»")).toBe("ano-2026-senal");
  });

  it("limita a 60 caracteres sin terminar en guion", () => {
    const s = slugify("palabra ".repeat(20));
    expect(s.length).toBeLessThanOrEqual(SLUG_MAX);
    expect(s.endsWith("-")).toBe(false);
  });

  it("usa «grabacion» si el título no tiene letras ni números", () => {
    expect(slugify("¡¿…?!")).toBe("grabacion");
  });

  it("formato <titulo>_<AAAA-MM-DD_HH-mm>.<ext> con hora local", () => {
    const d = new Date(2026, 11, 12, 9, 5); // 12 dic 2026, 09:05 local
    expect(formatStamp(d)).toBe("2026-12-12_09-05");
    expect(buildFileName("Mi guion", d, "webm")).toBe("mi-guion_2026-12-12_09-05.webm");
    expect(buildFileName("Mi guion", d, "mp4")).toBe("mi-guion_2026-12-12_09-05.mp4");
  });
});

describe("acceso a cámara y micrófono (RF-GRA-01, RF-UX-04)", () => {
  const fakeStream = {} as MediaStream;

  it("pide video 1280×720 a 30 fps y audio con cancelación de eco", async () => {
    const gum = vi.fn().mockResolvedValue(fakeStream);
    await expect(requestStream(gum, true)).resolves.toBe(fakeStream);
    expect(gum).toHaveBeenCalledWith({ video: VIDEO_CONSTRAINTS, audio: AUDIO_CONSTRAINTS });
  });

  it("sin HTTPS no pide nada y avisa (contexto no seguro)", async () => {
    const gum = vi.fn();
    await expect(requestStream(gum, false)).rejects.toMatchObject({ code: "INSECURE" });
    expect(gum).not.toHaveBeenCalled();
  });

  it("sin getUserMedia informa que el navegador no es compatible", async () => {
    await expect(requestStream(undefined, true)).rejects.toMatchObject({ code: "UNSUPPORTED" });
  });

  it("si la resolución ideal no es posible, reintenta con cualquier cámara", async () => {
    const gum = vi
      .fn()
      .mockRejectedValueOnce({ name: "OverconstrainedError" })
      .mockResolvedValueOnce(fakeStream);
    await expect(requestStream(gum, true)).resolves.toBe(fakeStream);
    expect(gum).toHaveBeenLastCalledWith({ video: true, audio: AUDIO_CONSTRAINTS });
  });

  it.each([
    ["NotAllowedError", "NOT_ALLOWED"],
    ["NotFoundError", "NOT_FOUND"],
    ["NotReadableError", "NOT_READABLE"],
    ["SecurityError", "INSECURE"],
    ["Raro", "UNKNOWN"],
  ])("traduce %s → %s", async (name, code) => {
    expect(mapMediaError({ name })).toBe(code);
    const gum = vi.fn().mockRejectedValue({ name });
    const err = await requestStream(gum, true).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(MediaAccessError);
    expect((err as MediaAccessError).code).toBe(code);
  });

  it("stopStream detiene todas las pistas (RF-GRA-10)", () => {
    const t1 = { stop: vi.fn() };
    const t2 = { stop: vi.fn() };
    stopStream({ getTracks: () => [t1, t2] } as unknown as MediaStream);
    expect(t1.stop).toHaveBeenCalled();
    expect(t2.stop).toHaveBeenCalled();
    expect(() => stopStream(null)).not.toThrow();
  });
});

/** Doble de MediaRecorder: emite un fragmento por cada llamada a emit(). */
class FakeRecorder implements RecorderLike {
  state: RecorderState = "inactive";
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  timeslice: number | undefined;
  constructor(public mimeType: string) {}
  start(timeslice?: number) {
    this.timeslice = timeslice;
    this.state = "recording";
  }
  pause() {
    this.state = "paused";
  }
  resume() {
    this.state = "recording";
  }
  stop() {
    this.emit("fin");
    this.state = "inactive";
    this.onstop?.();
  }
  emit(text: string) {
    this.ondataavailable?.({ data: new Blob([text]) });
  }
}

function setup() {
  let clock = 1000;
  let fake!: FakeRecorder;
  const rec = new RecorderService(
    {} as MediaStream,
    "video/webm",
    (_s, mime) => (fake = new FakeRecorder(mime)),
    () => clock,
  );
  return { rec, fake: () => fake, advance: (ms: number) => (clock += ms) };
}

describe("RecorderService (RF-GRA-03, RF-GRA-04)", () => {
  it("graba en fragmentos de 1 s y al detener junta un Blob con el tipo elegido", async () => {
    const { rec, fake, advance } = setup();
    rec.start();
    expect(fake().timeslice).toBe(TIMESLICE_MS);
    fake().emit("a");
    advance(2000);
    fake().emit("b");
    const result = await rec.stop();
    expect(result.mimeType).toBe("video/webm");
    expect(await result.blob.text()).toBe("abfin");
    expect(result.durationMs).toBe(2000);
  });

  it("la duración no cuenta el tiempo en pausa", async () => {
    const { rec, advance } = setup();
    rec.start();
    advance(3000);
    rec.pause();
    expect(rec.state).toBe("paused");
    advance(10_000);
    expect(rec.elapsedMs()).toBe(3000);
    rec.resume();
    advance(1000);
    expect((await rec.stop()).durationMs).toBe(4000);
  });

  it("ignora fragmentos vacíos e informa si hay datos", () => {
    const { rec, fake } = setup();
    rec.start();
    fake().ondataavailable?.({ data: new Blob([]) });
    expect(rec.hasData).toBe(false);
    fake().emit("x");
    expect(rec.hasData).toBe(true);
  });

  it("detener dos veces devuelve el mismo resultado", async () => {
    const { rec } = setup();
    rec.start();
    const a = rec.stop();
    expect(rec.stop()).toBe(a);
    await a;
  });

  it("propaga los errores del grabador", () => {
    const { rec, fake } = setup();
    const cb = vi.fn();
    rec.onError(cb);
    fake().onerror?.(new Error("falló"));
    expect(cb).toHaveBeenCalled();
  });
});
