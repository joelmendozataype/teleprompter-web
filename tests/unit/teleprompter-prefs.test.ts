import { describe, expect, it } from "vitest";
import {
  clampFont,
  clampLineHeight,
  clampSpeed,
  DEFAULT_PREFERENCES,
  parsePreferences,
  PREFS_KEY,
  preferencesStore,
} from "@/features/teleprompter/preferences";
import {
  COLOR_PRESETS,
  contrastRatio,
  CUSTOM_WARNING_CONTRAST,
  PRESET_MIN_CONTRAST,
} from "@/features/teleprompter/contrast";
import { isEditableTarget, shortcutFor } from "@/features/teleprompter/keyboard";

describe("preferencias de lectura (RF-TEL-12, RN-09, RN-10)", () => {
  it("valores por defecto del diseño", () => {
    expect(DEFAULT_PREFERENCES).toEqual({
      speedLevel: 3,
      fontSizePx: 48,
      lineHeight: 1.5,
      textColor: "#FFFFFF",
      backgroundColor: "#000000",
      mirror: false,
      readingGuide: true,
    });
  });

  it("sin datos o con datos no válidos devuelve los valores por defecto", () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("texto")).toEqual(DEFAULT_PREFERENCES);
  });

  it("un campo dañado vuelve a su valor por defecto sin perder los demás", () => {
    const p = parsePreferences({ speedLevel: 99, fontSizePx: 64, textColor: "rojo" });
    expect(p.speedLevel).toBe(3);
    expect(p.fontSizePx).toBe(64);
    expect(p.textColor).toBe("#FFFFFF");
  });

  it("guarda y recupera en el almacenamiento del dispositivo", () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    const prefs = { ...DEFAULT_PREFERENCES, speedLevel: 7, mirror: true };
    preferencesStore.save(prefs, storage);
    expect(mem.has(PREFS_KEY)).toBe(true);
    expect(preferencesStore.load(storage)).toEqual(prefs);
  });

  it("tolera JSON dañado y almacenamiento que lanza errores", () => {
    expect(preferencesStore.load({ getItem: () => "{no es json" })).toEqual(DEFAULT_PREFERENCES);
    expect(() =>
      preferencesStore.save(DEFAULT_PREFERENCES, {
        setItem: () => {
          throw new Error("QuotaExceededError");
        },
      }),
    ).not.toThrow();
  });

  it("limita los rangos y pasos (RN-09)", () => {
    expect(clampSpeed(0)).toBe(1);
    expect(clampSpeed(11)).toBe(10);
    expect(clampFont(20)).toBe(24);
    expect(clampFont(130)).toBe(120);
    expect(clampFont(50)).toBe(52);
    expect(clampLineHeight(1.5 + 0.1)).toBe(1.6);
    expect(clampLineHeight(0.5)).toBe(1);
    expect(clampLineHeight(3.4)).toBe(3);
  });
});

describe("contraste de colores (RF-TEL-08)", () => {
  it("blanco sobre negro es 21:1 y un color consigo mismo 1:1", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it.each(COLOR_PRESETS.map((p) => [p.label, p.text, p.background]))(
    "la combinación «%s» cumple contraste ≥ 7:1",
    (_label, text, bg) => {
      expect(contrastRatio(text, bg)).toBeGreaterThanOrEqual(PRESET_MIN_CONTRAST);
    },
  );

  it("hay al menos 4 combinaciones predefinidas", () => {
    expect(COLOR_PRESETS.length).toBeGreaterThanOrEqual(4);
  });

  it("gris medio sobre blanco queda por debajo del umbral de advertencia", () => {
    expect(contrastRatio("#999999", "#FFFFFF")).toBeLessThan(CUSTOM_WARNING_CONTRAST);
  });
});

describe("atajos de teclado (RF-CTL-04, D-15)", () => {
  const body = { tagName: "BODY" } as unknown as EventTarget;
  const key = (k: string, extra: Partial<KeyboardEvent> = {}) =>
    shortcutFor({
      key: k,
      code: "",
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      target: body,
      ...extra,
    } as KeyboardEvent);

  it.each([
    [" ", "toggle"],
    ["ArrowUp", "speedUp"],
    ["ArrowDown", "speedDown"],
    ["+", "fontUp"],
    ["-", "fontDown"],
    ["Home", "reset"],
    ["m", "mirror"],
    ["M", "mirror"],
    ["f", "fullscreen"],
    ["?", "help"],
    ["ArrowLeft", "lineBack"],
    ["ArrowRight", "lineForward"],
  ])("«%s» → %s", (k, action) => {
    expect(key(k)).toBe(action);
  });

  it("no hace nada con teclas sin atajo ni con modificadores (Ctrl+F del navegador)", () => {
    expect(key("x")).toBeNull();
    expect(key("f", { ctrlKey: true })).toBeNull();
  });

  it("no se activa mientras se escribe en un campo", () => {
    const input = { tagName: "INPUT", type: "text" } as unknown as EventTarget;
    const textarea = { tagName: "TEXTAREA" } as unknown as EventTarget;
    expect(key(" ", { target: input })).toBeNull();
    expect(key("m", { target: textarea })).toBeNull();
    expect(isEditableTarget({ isContentEditable: true } as unknown as EventTarget)).toBe(true);
  });

  it("en un deslizador las flechas son del control, pero Espacio sigue funcionando", () => {
    const range = { tagName: "INPUT", type: "range" } as unknown as EventTarget;
    expect(key("ArrowUp", { target: range })).toBeNull();
    expect(key(" ", { target: range })).toBe("toggle");
  });

  it("en un botón, Espacio lo pulsa y no se duplica la acción", () => {
    const button = { tagName: "BUTTON" } as unknown as EventTarget;
    expect(key(" ", { target: button })).toBeNull();
    expect(key("m", { target: button })).toBe("mirror");
  });
});
