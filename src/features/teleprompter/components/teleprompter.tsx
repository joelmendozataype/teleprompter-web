"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, KeyboardIcon } from "lucide-react";
import { useFullscreen } from "../use-fullscreen";
import { teleprompterShortcuts, useShortcuts } from "../use-shortcuts";
import { useTeleprompter } from "../use-teleprompter";
import { ReaderControls } from "./reader-controls";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { TeleprompterStage } from "./teleprompter-stage";

/** Los controles se ocultan tras 3 s sin mover el ratón mientras se lee (diseño §6.3). */
const HIDE_AFTER_MS = 3000;

/** P-06 Teleprompter. Ocupa toda la ventana, sin el resto de la aplicación (RF-TEL-01). */
export function Teleprompter({
  title,
  content,
  backHref,
}: {
  title: string;
  content: string;
  backHref: string;
}) {
  const api = useTeleprompter();
  const rootRef = useRef<HTMLDivElement>(null);
  const getRoot = useCallback(() => rootRef.current, []);
  const fullscreen = useFullscreen(getRoot);
  const [helpOpen, setHelpOpen] = useState(false);
  const [recentActivity, setRecentActivity] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showControls = api.snapshot.state !== "playing" || recentActivity;

  const poke = useCallback(() => {
    setRecentActivity(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setRecentActivity(false), HIDE_AFTER_MS);
  }, []);
  useEffect(() => () => clearTimeout(hideTimer.current), []);

  // RF-CTL-04: atajos (desactivados mientras la ayuda está abierta: el diálogo gestiona Esc).
  useShortcuts(
    teleprompterShortcuts(api.actions, {
      fullscreen: fullscreen.toggle,
      help: () => setHelpOpen(true),
    }),
    helpOpen,
  );

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-40 overflow-hidden"
      style={{ backgroundColor: api.prefs.backgroundColor, cursor: showControls ? "auto" : "none" }}
      onPointerMove={poke}
      onPointerDown={poke}
    >
      <h1 className="sr-only">Teleprompter: {title}</h1>
      <TeleprompterStage content={content} api={api} />

      <div
        className={`absolute inset-x-0 top-0 z-10 flex items-center gap-3 bg-neutral-950/90 px-3 py-2 text-sm text-white transition-opacity duration-300 ${
          showControls ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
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
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          aria-keyshortcuts="?"
        >
          <KeyboardIcon className="size-4" aria-hidden />
          Atajos
        </button>
      </div>

      <ReaderControls api={api} fullscreen={fullscreen} visible={showControls} />

      <ShortcutsDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        fullscreenSupported={fullscreen.supported}
      />
    </div>
  );
}
