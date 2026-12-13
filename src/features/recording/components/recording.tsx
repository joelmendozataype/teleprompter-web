"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  CameraIcon,
  CameraOffIcon,
  DownloadIcon,
  KeyboardIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SquareIcon,
  Trash2Icon,
} from "lucide-react";
import { ConfirmDialog } from "@/components/layout/confirm-dialog";
import { useUnsavedGuard } from "@/components/layout/use-unsaved-guard";
import { messageFor } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { ReaderControls } from "@/features/teleprompter/components/reader-controls";
import { ShortcutsDialog } from "@/features/teleprompter/components/shortcuts-dialog";
import { TeleprompterStage } from "@/features/teleprompter/components/teleprompter-stage";
import { formatElapsed } from "@/features/teleprompter/scroll-engine";
import { useFullscreen } from "@/features/teleprompter/use-fullscreen";
import { teleprompterShortcuts, useShortcuts } from "@/features/teleprompter/use-shortcuts";
import { useTeleprompter } from "@/features/teleprompter/use-teleprompter";
import { useRecording } from "../use-recording";
import { PermissionHelp } from "./permission-help";

const LEAVE_MESSAGE =
  "Tienes una grabación sin descargar. El video no se guarda en ningún servidor: si sales, se perderá. ¿Salir de todos modos?";

/** P-07 Grabación y P-08 Revisión (RF-GRA-01 a 11). */
export function Recording({
  title,
  content,
  backHref,
}: {
  title: string;
  content: string;
  backHref: string;
}) {
  const tp = useTeleprompter();
  const rec = useRecording(title, {
    // RF-GRA-06: el texto sigue a la grabación.
    onStart: tp.actions.start,
    onPause: tp.actions.pause,
    onResume: tp.actions.start,
    onStop: tp.actions.pause,
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const getRoot = useCallback(() => rootRef.current, []);
  const fullscreen = useFullscreen(getRoot);
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirm, setConfirm] = useState<null | "again" | "discard">(null);

  // RF-GRA-11: aviso al salir con un video sin descargar.
  useUnsavedGuard(rec.hasUnsavedVideo, LEAVE_MESSAGE);

  const withCamera =
    rec.phase === "previewing" || rec.phase === "recording" || rec.phase === "paused";
  const isRecording = rec.phase === "recording" || rec.phase === "paused";

  // RF-CTL-04: los atajos del teleprompter también funcionan al grabar.
  // Espacio pausa solo el texto, sin pausar la grabación (RF-GRA-06 (4)).
  useShortcuts(
    teleprompterShortcuts(tp.actions, {
      fullscreen: fullscreen.toggle,
      help: () => setHelpOpen(true),
    }),
    helpOpen || confirm !== null || !withCamera,
  );

  const askOrRun = (kind: "again" | "discard") => {
    if (rec.downloaded) {
      if (kind === "again") rec.recordAgain();
      else rec.discard();
    } else setConfirm(kind);
  };

  return (
    <div ref={rootRef} className="fixed inset-0 z-40 flex flex-col bg-neutral-950 text-white">
      <h1 className="sr-only">Grabar: {title}</h1>

      {/* Barra superior con indicadores, visible también en pantalla completa (RNF-PRO-01) */}
      <div className="flex items-center gap-3 bg-neutral-950/90 px-3 py-2 text-sm">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          Salir
        </Link>
        <p className="min-w-0 flex-1 truncate text-white/80" title={title}>
          {title}
        </p>
        {isRecording && (
          <span
            role="status"
            className="inline-flex items-center gap-2 rounded-md bg-recording px-2 py-1 font-mono font-semibold tabular-nums"
          >
            <span
              aria-hidden
              className={cn(
                "size-2.5 rounded-full bg-white",
                rec.phase === "recording" && "animate-pulse",
              )}
            />
            {rec.phase === "paused" ? "EN PAUSA" : "GRABANDO"} {formatElapsed(rec.elapsedMs)}
          </span>
        )}
        {rec.cameraActive && (
          <span className="inline-flex items-center gap-1.5 text-emerald-300" role="status">
            <CameraIcon className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Cámara activa</span>
          </span>
        )}
        {withCamera && (
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            <KeyboardIcon className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Atajos</span>
          </button>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        {(rec.phase === "idle" || rec.phase === "requesting") && (
          <Panel>
            <CameraOffIcon className="mx-auto size-10 text-white/60" aria-hidden />
            <p>
              Para grabarte necesitamos usar tu <strong>cámara y micrófono</strong>. El video se
              guarda <strong>solo en tu dispositivo</strong>: no se sube a ningún servidor. El guion
              se verá en pantalla, pero <strong>no aparecerá en el video</strong>.
            </p>
            <FormatInfo label={rec.mime?.label ?? null} />
            <button
              type="button"
              onClick={() => void rec.activateCamera()}
              disabled={rec.phase === "requesting"}
              className="mx-auto inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 font-medium text-neutral-950 hover:bg-white/90 disabled:opacity-60"
            >
              <CameraIcon className="size-4" aria-hidden />
              {rec.phase === "requesting" ? "Esperando permiso…" : "Activar cámara"}
            </button>
          </Panel>
        )}

        {rec.phase === "permissionError" && rec.errorCode && (
          <Panel>
            <PermissionHelp code={rec.errorCode} />
            {rec.errorCode !== "UNSUPPORTED" && rec.errorCode !== "INSECURE" && (
              <button
                type="button"
                onClick={() => void rec.activateCamera()}
                className="mx-auto inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 font-medium text-neutral-950 hover:bg-white/90"
              >
                Reintentar
              </button>
            )}
          </Panel>
        )}

        {rec.phase === "recordingError" && (
          <Panel>
            <h2 className="text-lg font-semibold">La grabación se interrumpió</h2>
            <p className="text-sm">
              El navegador detuvo la grabación antes de guardar datos. Inténtalo de nuevo; si se
              repite, cierra otras pestañas o aplicaciones que usen la cámara.
            </p>
            <button
              type="button"
              onClick={rec.acknowledgeError}
              className="mx-auto inline-flex h-10 items-center rounded-md bg-white px-5 font-medium text-neutral-950 hover:bg-white/90"
            >
              Aceptar
            </button>
          </Panel>
        )}

        {withCamera && rec.stream && (
          <>
            <CameraPreview stream={rec.stream} />
            {/* RF-GRA-05: el guion encima de la mitad superior, cerca de la cámara.
                En pantallas bajas (móvil en horizontal) ocupa todo el alto para que quepan líneas. */}
            <div className="absolute inset-x-0 top-0 h-1/2 [@media(max-height:500px)]:h-full">
              <TeleprompterStage content={content} api={tp} translucent />
            </div>
          </>
        )}

        {rec.phase === "review" && rec.output && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto p-4">
            {rec.interrupted && (
              <p
                role="alert"
                className="max-w-md rounded-md border border-amber-400/60 bg-amber-950/60 px-3 py-2 text-center text-sm text-amber-100"
              >
                {messageFor("REC_FAILED")}
              </p>
            )}
            {/* RF-GRA-07 */}
            <video
              src={rec.output.url}
              controls
              playsInline
              className="max-h-[60vh] w-full max-w-3xl rounded-lg bg-black"
              aria-label="Video grabado"
            />
            <p className="text-sm text-white/80">
              {rec.output.format} · {formatElapsed(rec.output.durationMs)} ·{" "}
              {(rec.output.sizeBytes / (1024 * 1024)).toLocaleString("es-PE", {
                maximumFractionDigits: 1,
              })}{" "}
              MB
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {/* RF-GRA-08 */}
              <a
                href={rec.output.url}
                download={rec.output.fileName}
                onClick={rec.markDownloaded}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 font-medium text-neutral-950 hover:bg-white/90"
              >
                <DownloadIcon className="size-4" aria-hidden />
                Descargar
              </a>
              <button
                type="button"
                onClick={() => askOrRun("again")}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-white/30 px-4 hover:bg-white/10"
              >
                <RotateCcwIcon className="size-4" aria-hidden />
                Grabar de nuevo
              </button>
              <button
                type="button"
                onClick={() => askOrRun("discard")}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-white/30 px-4 hover:bg-white/10"
              >
                <Trash2Icon className="size-4" aria-hidden />
                Descartar
              </button>
            </div>
            <p className="max-w-md text-center text-xs text-white/70" role="note">
              {rec.downloaded
                ? `Descargado como «${rec.output.fileName}».`
                : "El video está solo en la memoria de este navegador y no se guarda en ningún servidor. Descárgalo para conservarlo."}
            </p>
          </div>
        )}
      </div>

      {withCamera && (
        <>
          {/* RF-GRA-03/04 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-neutral-950 px-3 py-2">
            {rec.phase === "previewing" && (
              <>
                <button
                  type="button"
                  onClick={rec.startRecording}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-recording px-5 font-semibold text-white hover:bg-recording/90"
                >
                  <span aria-hidden className="size-3 rounded-full bg-white" />
                  Grabar
                </button>
                <button
                  type="button"
                  onClick={rec.deactivateCamera}
                  className="inline-flex h-10 items-center gap-2 rounded-md px-3 hover:bg-white/10"
                >
                  <CameraOffIcon className="size-4" aria-hidden />
                  Desactivar cámara
                </button>
              </>
            )}
            {isRecording && (
              <>
                <button
                  type="button"
                  onClick={rec.stopRecording}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 font-semibold text-neutral-950 hover:bg-white/90"
                >
                  <SquareIcon className="size-4" aria-hidden />
                  Detener
                </button>
                {rec.canPause &&
                  (rec.phase === "recording" ? (
                    <button
                      type="button"
                      onClick={rec.pauseRecording}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-white/30 px-4 hover:bg-white/10"
                    >
                      <PauseIcon className="size-4" aria-hidden />
                      Pausar grabación
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={rec.resumeRecording}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-white/30 px-4 hover:bg-white/10"
                    >
                      <PlayIcon className="size-4" aria-hidden />
                      Reanudar grabación
                    </button>
                  ))}
              </>
            )}
            <span className="ml-auto text-xs text-white/60">
              Formato: {rec.mime?.label}
              {!rec.canPause && " · Este navegador no permite pausar la grabación"}
            </span>
          </div>
          <ReaderControls
            api={tp}
            fullscreen={fullscreen}
            visible
            className="relative border-t border-white/10"
          />
        </>
      )}

      <ShortcutsDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        fullscreenSupported={fullscreen.supported}
      />
      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === "again" ? "¿Grabar de nuevo?" : "¿Descartar la grabación?"}
        description="El video no se ha descargado y no se guarda en ningún servidor: se perderá."
        confirmLabel={confirm === "again" ? "Grabar de nuevo" : "Descartar"}
        onConfirm={() => {
          if (confirm === "again") rec.recordAgain();
          else rec.discard();
          setConfirm(null);
        }}
      />
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-y-auto p-4">
      <div className="mx-auto mt-[8vh] flex max-w-lg flex-col gap-4 rounded-lg border border-white/15 bg-neutral-900 p-6 text-center text-sm leading-relaxed">
        {children}
      </div>
    </div>
  );
}

/** RF-GRA-09: formato elegido según el navegador. */
function FormatInfo({ label }: { label: string | null }) {
  return (
    <p className="text-xs text-white/70">
      {label ? (
        <>
          Formato de grabación en este navegador: <strong>{label}</strong> ·{" "}
        </>
      ) : (
        <>Este navegador no permite grabar video. </>
      )}
      <Link href="/ayuda#compatibilidad" className="underline">
        Ver compatibilidad
      </Link>
    </p>
  );
}

/** RF-GRA-02: vista previa en vivo, siempre silenciada para evitar eco. */
function CameraPreview({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.srcObject = stream;
    void v.play().catch(() => {});
    return () => {
      v.srcObject = null;
    };
  }, [stream]);
  return (
    <video
      ref={ref}
      muted
      playsInline
      autoPlay
      className="absolute inset-0 size-full bg-black object-contain"
      aria-label="Vista previa de la cámara"
    />
  );
}
