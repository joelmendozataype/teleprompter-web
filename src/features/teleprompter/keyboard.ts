/**
 * Atajos de teclado del teleprompter y de la grabación (RF-CTL-04, RF-CTL-05, D-15).
 * Esc no se asigna: sale de la pantalla completa el propio navegador o cierra el diálogo abierto.
 */

export type ShortcutAction =
  | "toggle"
  | "speedUp"
  | "speedDown"
  | "fontUp"
  | "fontDown"
  | "reset"
  | "mirror"
  | "fullscreen"
  | "help"
  | "lineBack"
  | "lineForward";

type KeyLike = Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "metaKey" | "altKey" | "target">;

/** Tabla para la ayuda de atajos (ShortcutsDialog). */
export const SHORTCUTS: readonly { keys: string; action: string }[] = [
  { keys: "Espacio", action: "Iniciar o pausar" },
  { keys: "↑ / ↓", action: "Subir o bajar la velocidad" },
  { keys: "+ / −", action: "Agrandar o achicar la letra" },
  { keys: "← / →", action: "Retroceder o avanzar una línea" },
  { keys: "Inicio", action: "Volver al principio" },
  { keys: "M", action: "Modo espejo" },
  { keys: "F", action: "Pantalla completa" },
  { keys: "Esc", action: "Salir de la pantalla completa o cerrar esta ayuda" },
  { keys: "?", action: "Mostrar esta ayuda" },
];

/** No se activan atajos mientras se escribe en un campo (criterio de RF-CTL-04). */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as { tagName?: string; isContentEditable?: boolean; type?: string };
  if (el.isContentEditable) return true;
  const tag = el.tagName?.toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    // Los deslizadores y casillas no reciben texto: los atajos siguen activos, salvo las
    // flechas, que el propio control usa (se resuelve en shortcutFor).
    const t = (el.type ?? "text").toLowerCase();
    return !["range", "checkbox", "radio", "button", "color"].includes(t);
  }
  return false;
}

export function shortcutFor(e: KeyLike): ShortcutAction | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null; // no interferir con atajos del navegador
  if (isEditableTarget(e.target)) return null;
  const tag = (e.target as { tagName?: string } | null)?.tagName?.toUpperCase();
  const onControl = tag === "INPUT" || tag === "BUTTON";

  switch (e.key) {
    case " ":
      // En un botón, Espacio lo pulsa; no se duplica la acción.
      return tag === "BUTTON" ? null : "toggle";
    case "ArrowUp":
      return onControl && tag === "INPUT" ? null : "speedUp";
    case "ArrowDown":
      return onControl && tag === "INPUT" ? null : "speedDown";
    case "ArrowLeft":
      return onControl && tag === "INPUT" ? null : "lineBack";
    case "ArrowRight":
      return onControl && tag === "INPUT" ? null : "lineForward";
    case "+":
    case "=":
      return "fontUp";
    case "-":
    case "_":
      return "fontDown";
    case "Home":
      return "reset";
    case "m":
    case "M":
      return "mirror";
    case "f":
    case "F":
      return "fullscreen";
    case "?":
      return "help";
  }
  if (e.code === "NumpadAdd") return "fontUp";
  if (e.code === "NumpadSubtract") return "fontDown";
  return null;
}
