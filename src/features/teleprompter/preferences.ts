import { z } from "zod";

/** RN-09: rangos de lectura. */
export const SPEED_MIN = 1;
export const SPEED_MAX = 10;
export const FONT_MIN = 24;
export const FONT_MAX = 120;
export const FONT_STEP = 4;
export const LINE_HEIGHT_MIN = 1.0;
export const LINE_HEIGHT_MAX = 3.0;
export const LINE_HEIGHT_STEP = 0.1;

/** Clave de localStorage (diseño de datos §localStorage). RN-10: por dispositivo. */
export const PREFS_KEY = "tp:prefs:v1";

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const DEFAULT_PREFERENCES = {
  speedLevel: 3,
  fontSizePx: 48,
  lineHeight: 1.5,
  textColor: "#FFFFFF",
  backgroundColor: "#000000",
  mirror: false,
  readingGuide: true,
} as const;

export type ReadingPreferences = {
  speedLevel: number;
  fontSizePx: number;
  lineHeight: number;
  textColor: string;
  backgroundColor: string;
  mirror: boolean;
  readingGuide: boolean;
};

// Cada campo inválido vuelve a su valor por defecto sin descartar los demás.
const preferencesSchema = z.object({
  speedLevel: z.number().int().min(SPEED_MIN).max(SPEED_MAX).catch(DEFAULT_PREFERENCES.speedLevel),
  fontSizePx: z.number().int().min(FONT_MIN).max(FONT_MAX).catch(DEFAULT_PREFERENCES.fontSizePx),
  lineHeight: z
    .number()
    .min(LINE_HEIGHT_MIN)
    .max(LINE_HEIGHT_MAX)
    .catch(DEFAULT_PREFERENCES.lineHeight),
  textColor: hex.catch(DEFAULT_PREFERENCES.textColor),
  backgroundColor: hex.catch(DEFAULT_PREFERENCES.backgroundColor),
  mirror: z.boolean().catch(DEFAULT_PREFERENCES.mirror),
  readingGuide: z.boolean().catch(DEFAULT_PREFERENCES.readingGuide),
});

/** Interpreta lo guardado; ante datos dañados o ausentes devuelve los valores por defecto. */
export function parsePreferences(raw: unknown): ReadingPreferences {
  if (typeof raw !== "object" || raw === null) return { ...DEFAULT_PREFERENCES };
  return preferencesSchema.parse(raw);
}

/** Almacén de preferencias (RF-TEL-12). Tolera que localStorage no exista o esté bloqueado. */
export const preferencesStore = {
  load(storage: Pick<Storage, "getItem"> | undefined = safeStorage()): ReadingPreferences {
    try {
      const text = storage?.getItem(PREFS_KEY);
      return parsePreferences(text ? JSON.parse(text) : null);
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  },
  save(prefs: ReadingPreferences, storage: Pick<Storage, "setItem"> | undefined = safeStorage()) {
    try {
      storage?.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Navegación privada o cuota llena: las preferencias duran solo esta sesión.
    }
  },
};

function safeStorage(): Storage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function clampSpeed(n: number): number {
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round(n)));
}

export function clampFont(n: number): number {
  const stepped = Math.round(n / FONT_STEP) * FONT_STEP;
  return Math.min(FONT_MAX, Math.max(FONT_MIN, stepped));
}

/** Redondea a un decimal para evitar 1.5000000002 al sumar 0,1. */
export function clampLineHeight(n: number): number {
  const rounded = Math.round(n * 10) / 10;
  return Math.min(LINE_HEIGHT_MAX, Math.max(LINE_HEIGHT_MIN, rounded));
}
