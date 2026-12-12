"use client";

import { useState } from "react";
import {
  AlignVerticalSpaceAround,
  ExpandIcon,
  FlipHorizontal2,
  Minimize2Icon,
  PaletteIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  ScanLineIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { COLOR_PRESETS, contrastRatio, CUSTOM_WARNING_CONTRAST } from "../contrast";
import {
  FONT_MAX,
  FONT_MIN,
  LINE_HEIGHT_MAX,
  LINE_HEIGHT_MIN,
  SPEED_MAX,
  SPEED_MIN,
} from "../preferences";
import { formatElapsed } from "../scroll-engine";
import type { TeleprompterApi } from "../use-teleprompter";

type Fullscreen = { supported: boolean; active: boolean; toggle: () => void };

/** Controles de lectura (RF-TEL-03 a 11, RF-CTL-01 a 03). Siempre legibles: fondo oscuro propio. */
export function ReaderControls({
  api,
  fullscreen,
  visible,
  className,
}: {
  api: TeleprompterApi;
  fullscreen: Fullscreen;
  visible: boolean;
  /** Posición; por defecto, fija en la parte inferior. */
  className?: string;
}) {
  const { snapshot, prefs, actions } = api;
  const [panel, setPanel] = useState(false);
  const playing = snapshot.state === "playing";
  const percent = Math.round(snapshot.progress * 100);
  const lowContrast =
    contrastRatio(prefs.textColor, prefs.backgroundColor) < CUSTOM_WARNING_CONTRAST;

  return (
    <div
      className={cn(
        className ?? "absolute inset-x-0 bottom-0 z-10",
        "space-y-2 bg-neutral-950/90 px-3 pt-2 pb-3 text-sm text-white transition-opacity duration-300",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      // Los controles no deben mover el texto con la rueda ni con el gesto táctil.
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* RF-CTL-01/02/03: tiempo, progreso y barra de desplazamiento manual */}
      <div className="flex items-center gap-3">
        <span className="w-16 font-mono tabular-nums" aria-label="Tiempo transcurrido">
          {formatElapsed(snapshot.elapsedMs)}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(1, Math.round(snapshot.maxPosition))}
          value={Math.round(snapshot.position)}
          onChange={(e) => actions.setPosition(Number(e.target.value))}
          aria-label="Progreso de lectura"
          aria-valuetext={`${percent} %`}
          className="h-2 flex-1 cursor-pointer accent-white"
        />
        <span className="w-12 text-right tabular-nums">{percent} %</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-1">
          <CtrlButton
            onClick={actions.toggle}
            label={playing ? "Pausar" : snapshot.state === "finished" ? "Fin del guion" : "Iniciar"}
            disabled={snapshot.state === "finished"}
            primary
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span>{playing ? "Pausar" : "Iniciar"}</span>
          </CtrlButton>
          <CtrlButton onClick={actions.reset} label="Volver al principio">
            <RotateCcwIcon />
          </CtrlButton>
        </div>

        <Stepper
          label="Velocidad"
          value={String(prefs.speedLevel)}
          onDown={actions.speedDown}
          onUp={actions.speedUp}
          canDown={prefs.speedLevel > SPEED_MIN}
          canUp={prefs.speedLevel < SPEED_MAX}
        />
        <Stepper
          label="Tamaño de letra"
          short="Aa"
          value={`${prefs.fontSizePx}`}
          onDown={actions.fontDown}
          onUp={actions.fontUp}
          canDown={prefs.fontSizePx > FONT_MIN}
          canUp={prefs.fontSizePx < FONT_MAX}
        />

        <div className="ml-auto flex items-center gap-1">
          <CtrlButton onClick={actions.toggleMirror} label="Modo espejo" pressed={prefs.mirror}>
            <FlipHorizontal2 />
          </CtrlButton>
          <CtrlButton
            onClick={actions.toggleGuide}
            label="Guía de lectura"
            pressed={prefs.readingGuide}
          >
            <ScanLineIcon />
          </CtrlButton>
          <CtrlButton
            onClick={() => setPanel((p) => !p)}
            label="Interlineado y colores"
            pressed={panel}
          >
            <PaletteIcon />
          </CtrlButton>
          {fullscreen.supported && (
            <CtrlButton
              onClick={fullscreen.toggle}
              label={fullscreen.active ? "Salir de pantalla completa" : "Pantalla completa"}
            >
              {fullscreen.active ? <Minimize2Icon /> : <ExpandIcon />}
            </CtrlButton>
          )}
        </div>
      </div>

      {panel && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-3">
          <Stepper
            label="Interlineado"
            short={<AlignVerticalSpaceAround className="size-4" aria-hidden />}
            value={prefs.lineHeight.toFixed(1).replace(".", ",")}
            onDown={actions.lineHeightDown}
            onUp={actions.lineHeightUp}
            canDown={prefs.lineHeight > LINE_HEIGHT_MIN}
            canUp={prefs.lineHeight < LINE_HEIGHT_MAX}
          />
          <div className="flex items-center gap-1" role="group" aria-label="Combinaciones de color">
            {COLOR_PRESETS.map((p) => {
              const active = p.text === prefs.textColor && p.background === prefs.backgroundColor;
              return (
                <button
                  key={p.id}
                  type="button"
                  title={p.label}
                  aria-label={p.label}
                  aria-pressed={active}
                  onClick={() =>
                    actions.update({ textColor: p.text, backgroundColor: p.background })
                  }
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md border text-sm font-bold",
                    active ? "border-white ring-2 ring-white" : "border-white/30",
                  )}
                  style={{ color: p.text, backgroundColor: p.background }}
                >
                  A
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-2">
            Texto
            <input
              type="color"
              value={prefs.textColor}
              onChange={(e) => actions.update({ textColor: e.target.value.toUpperCase() })}
              className="h-8 w-10 cursor-pointer rounded border border-white/30 bg-transparent"
            />
          </label>
          <label className="flex items-center gap-2">
            Fondo
            <input
              type="color"
              value={prefs.backgroundColor}
              onChange={(e) => actions.update({ backgroundColor: e.target.value.toUpperCase() })}
              className="h-8 w-10 cursor-pointer rounded border border-white/30 bg-transparent"
            />
          </label>
          {lowContrast && (
            <p role="status" className="flex items-center gap-1.5 text-amber-300">
              <TriangleAlertIcon className="size-4" aria-hidden />
              Poco contraste: el texto puede leerse mal.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function CtrlButton({
  children,
  label,
  onClick,
  pressed,
  disabled,
  primary,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className={cn(
        "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md px-2 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none disabled:opacity-40 [&_svg]:size-4",
        primary ? "bg-white px-3 text-neutral-950 hover:bg-white/90" : "hover:bg-white/15",
        pressed && "bg-white/25",
      )}
    >
      {children}
    </button>
  );
}

function Stepper({
  label,
  short,
  value,
  onDown,
  onUp,
  canDown,
  canUp,
}: {
  label: string;
  short?: React.ReactNode;
  value: string;
  onDown: () => void;
  onUp: () => void;
  canDown: boolean;
  canUp: boolean;
}) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <span className="pr-1 text-white/70">{short ?? label}</span>
      <CtrlButton onClick={onDown} label={`Bajar ${label.toLowerCase()}`} disabled={!canDown}>
        −
      </CtrlButton>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <CtrlButton onClick={onUp} label={`Subir ${label.toLowerCase()}`} disabled={!canUp}>
        +
      </CtrlButton>
    </div>
  );
}
