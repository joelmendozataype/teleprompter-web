"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { computeMaxPosition, ScrollEngine } from "./scroll-engine";
import {
  clampFont,
  clampLineHeight,
  clampSpeed,
  FONT_STEP,
  preferencesStore,
  type ReadingPreferences,
} from "./preferences";

/**
 * Conecta ScrollEngine ↔ requestAnimationFrame ↔ React (diseño §6.3).
 * Se usa en el teleprompter (iteración 2) y en la grabación (iteración 3).
 * Debe montarse solo en el cliente: lee localStorage al iniciar (RF-TEL-12).
 */
export function useTeleprompter() {
  const [engine] = useState(() => new ScrollEngine());
  const snapshot = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
  const [prefs, setPrefs] = useState<ReadingPreferences>(() => preferencesStore.load());
  const [textEl, setTextEl] = useState<HTMLElement | null>(null);

  const lineHeightPx = prefs.fontSizePx * prefs.lineHeight;

  // RF-TEL-12: guardar en el dispositivo cada cambio.
  useEffect(() => preferencesStore.save(prefs), [prefs]);

  // RF-TEL-03: la velocidad depende del nivel y de la altura de línea.
  useEffect(
    () => engine.setSpeedLevel(prefs.speedLevel, lineHeightPx),
    [engine, prefs.speedLevel, lineHeightPx],
  );

  // Recorrido máximo: se recalcula al cambiar el tamaño del texto (fuente, ventana, interlineado).
  useEffect(() => {
    if (!textEl) return;
    const measure = () => engine.setBounds(computeMaxPosition(textEl.scrollHeight, lineHeightPx));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(textEl);
    return () => ro.disconnect();
  }, [engine, textEl, lineHeightPx]);

  // Bucle de animación solo mientras se lee (RNF-REN-01).
  const playing = snapshot.state === "playing";
  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function loop(t) {
      engine.tick(t);
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [engine, playing]);

  const update = useCallback(
    (patch: Partial<ReadingPreferences>) => setPrefs((p) => ({ ...p, ...patch })),
    [],
  );

  const actions = {
    toggle: () => engine.toggle(),
    start: () => engine.start(),
    pause: () => engine.pause(),
    reset: () => engine.reset(),
    setPosition: (px: number) => engine.setPosition(px),
    nudge: (px: number) => engine.nudge(px),
    lineBack: () => engine.nudge(-lineHeightPx),
    lineForward: () => engine.nudge(lineHeightPx),
    speedUp: () => setPrefs((p) => ({ ...p, speedLevel: clampSpeed(p.speedLevel + 1) })),
    speedDown: () => setPrefs((p) => ({ ...p, speedLevel: clampSpeed(p.speedLevel - 1) })),
    fontUp: () => setPrefs((p) => ({ ...p, fontSizePx: clampFont(p.fontSizePx + FONT_STEP) })),
    fontDown: () => setPrefs((p) => ({ ...p, fontSizePx: clampFont(p.fontSizePx - FONT_STEP) })),
    lineHeightUp: () =>
      setPrefs((p) => ({ ...p, lineHeight: clampLineHeight(p.lineHeight + 0.1) })),
    lineHeightDown: () =>
      setPrefs((p) => ({ ...p, lineHeight: clampLineHeight(p.lineHeight - 0.1) })),
    toggleMirror: () => setPrefs((p) => ({ ...p, mirror: !p.mirror })),
    toggleGuide: () => setPrefs((p) => ({ ...p, readingGuide: !p.readingGuide })),
    update,
  };

  return { snapshot, prefs, lineHeightPx, textRef: setTextEl, actions };
}

export type TeleprompterApi = ReturnType<typeof useTeleprompter>;
