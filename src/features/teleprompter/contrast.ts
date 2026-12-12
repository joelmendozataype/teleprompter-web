/**
 * Contraste de colores según WCAG 2.x (luminancia relativa). RF-TEL-08.
 * https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */

export const PRESET_MIN_CONTRAST = 7; // combinaciones predefinidas (AAA)
export const CUSTOM_WARNING_CONTRAST = 4.5; // advertencia para colores personalizados

export type ColorPreset = { id: string; label: string; text: string; background: string };

/** Combinaciones predefinidas (diseño detallado §6.3). */
export const COLOR_PRESETS: readonly ColorPreset[] = [
  { id: "white-black", label: "Blanco sobre negro", text: "#FFFFFF", background: "#000000" },
  { id: "yellow-black", label: "Amarillo sobre negro", text: "#FFE600", background: "#000000" },
  { id: "black-white", label: "Negro sobre blanco", text: "#000000", background: "#FFFFFF" },
  {
    id: "green-navy",
    label: "Verde claro sobre azul noche",
    text: "#B8F5C8",
    background: "#0B1426",
  },
];

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`Color no válido: ${hex}`);
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => channel(parseInt(h!, 16))) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}
