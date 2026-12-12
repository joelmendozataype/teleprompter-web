"use client";

import { memo, useRef } from "react";
import type { TeleprompterApi } from "../use-teleprompter";

/** Altura de la guía de lectura: franja fija al 35 % de la pantalla (diseño §6.3). */
export const GUIDE_TOP = "35%";

type Props = {
  content: string;
  api: TeleprompterApi;
  /** Fondo semitransparente para leer encima de la vista previa de la cámara (RF-GRA-05). */
  translucent?: boolean;
};

/**
 * Vista de lectura (RF-TEL-01, 06–09, 11; RF-CTL-03).
 * El texto se muestra como texto plano con `white-space: pre-wrap` (sin HTML, RNF-SEG-04).
 * El espejo solo invierte la capa del texto; los controles quedan normales.
 */
export function TeleprompterStage({ content, api, translucent = false }: Props) {
  const { prefs, lineHeightPx, snapshot, textRef, actions } = api;
  const lastTouchY = useRef<number | null>(null);

  return (
    <div
      className="absolute inset-0 touch-none overflow-hidden select-none"
      style={{
        backgroundColor: translucent ? `${prefs.backgroundColor}B3` : prefs.backgroundColor,
        color: prefs.textColor,
      }}
      // RF-CTL-03: rueda del ratón o panel táctil
      onWheel={(e) => {
        const factor =
          e.deltaMode === 1 ? lineHeightPx : e.deltaMode === 2 ? window.innerHeight : 1;
        actions.nudge(e.deltaY * factor);
      }}
      // RF-CTL-03: gesto táctil (arrastrar hacia arriba avanza)
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") lastTouchY.current = e.clientY;
      }}
      onPointerMove={(e) => {
        if (lastTouchY.current === null) return;
        actions.nudge(lastTouchY.current - e.clientY);
        lastTouchY.current = e.clientY;
      }}
      onPointerUp={() => (lastTouchY.current = null)}
      onPointerCancel={() => (lastTouchY.current = null)}
    >
      <div
        className="absolute inset-x-0 will-change-transform"
        style={{ top: GUIDE_TOP, transform: `translate3d(0, ${-snapshot.position}px, 0)` }}
      >
        <TextLayer
          content={content}
          fontSizePx={prefs.fontSizePx}
          lineHeight={prefs.lineHeight}
          mirror={prefs.mirror}
          textRef={textRef}
        />
      </div>

      {prefs.readingGuide && (
        <ReadingGuide
          color={prefs.backgroundColor}
          accent={prefs.textColor}
          heightPx={lineHeightPx}
        />
      )}
    </div>
  );
}

/** Capa de texto memorizada: no se vuelve a dibujar en cada fotograma. */
const TextLayer = memo(function TextLayer({
  content,
  fontSizePx,
  lineHeight,
  mirror,
  textRef,
}: {
  content: string;
  fontSizePx: number;
  lineHeight: number;
  mirror: boolean;
  textRef: (el: HTMLElement | null) => void;
}) {
  return (
    <div
      ref={textRef}
      className="mx-auto max-w-5xl px-6 font-sans font-medium break-words whitespace-pre-wrap"
      style={{
        fontSize: `${fontSizePx}px`,
        lineHeight,
        transform: mirror ? "scaleX(-1)" : undefined,
      }}
      data-testid="teleprompter-text"
    >
      {content}
    </div>
  );
});

/** RF-TEL-11: franja fija; el texto fuera de ella se atenúa. */
function ReadingGuide({
  color,
  accent,
  heightPx,
}: {
  color: string;
  accent: string;
  heightPx: number;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-x-0 top-0 opacity-60"
        style={{ height: GUIDE_TOP, backgroundColor: color }}
      />
      <div
        className="absolute inset-x-0 border-y opacity-60"
        style={{ top: GUIDE_TOP, height: heightPx, borderColor: accent }}
      />
      <div
        className="absolute inset-x-0 bottom-0 opacity-60"
        style={{ top: `calc(${GUIDE_TOP} + ${heightPx}px)`, backgroundColor: color }}
      />
    </div>
  );
}
