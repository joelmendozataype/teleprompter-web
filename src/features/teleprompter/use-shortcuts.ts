"use client";

import { useEffect, useRef } from "react";
import { shortcutFor, type ShortcutAction } from "./keyboard";

/**
 * Atajos de teclado del teleprompter y de la grabación (RF-CTL-04).
 * `disabled`: por ejemplo, mientras está abierto un diálogo (que gestiona Esc).
 */
export function useShortcuts(handlers: Record<ShortcutAction, () => void>, disabled: boolean) {
  const ref = useRef({ handlers, disabled });
  useEffect(() => {
    ref.current = { handlers, disabled };
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (ref.current.disabled) return;
      const action = shortcutFor(e);
      if (!action) return;
      e.preventDefault();
      ref.current.handlers[action]();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/** Acciones de atajo comunes a partir de la API del teleprompter. */
export function teleprompterShortcuts(
  actions: {
    toggle: () => void;
    speedUp: () => void;
    speedDown: () => void;
    fontUp: () => void;
    fontDown: () => void;
    reset: () => void;
    toggleMirror: () => void;
    lineBack: () => void;
    lineForward: () => void;
  },
  extra: { fullscreen: () => void; help: () => void },
): Record<ShortcutAction, () => void> {
  return {
    toggle: actions.toggle,
    speedUp: actions.speedUp,
    speedDown: actions.speedDown,
    fontUp: actions.fontUp,
    fontDown: actions.fontDown,
    reset: actions.reset,
    mirror: actions.toggleMirror,
    lineBack: actions.lineBack,
    lineForward: actions.lineForward,
    fullscreen: extra.fullscreen,
    help: extra.help,
  };
}
