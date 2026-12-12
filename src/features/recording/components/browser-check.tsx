"use client";

import { useSyncExternalStore } from "react";
import { selectMimeTypeForBrowser } from "../mime";
import { canPauseRecording } from "../recorder";

type Check = { format: string | null; canPause: boolean; fullscreen: boolean; secure: boolean };

let cached: Check | null = null;
function read(): Check {
  cached ??= {
    format: selectMimeTypeForBrowser()?.label ?? null,
    canPause: canPauseRecording(),
    fullscreen: Boolean(document.fullscreenEnabled),
    secure: window.isSecureContext,
  };
  return cached;
}

/** RF-GRA-09: comprobación en vivo de lo que admite el navegador actual. */
export function BrowserCheck() {
  const c = useSyncExternalStore(
    () => () => {},
    read,
    () => null,
  );
  if (!c) return <p className="text-muted-foreground">Comprobando tu navegador…</p>;
  const yes = (ok: boolean) => (ok ? "Sí" : "No");
  return (
    <table className="w-full max-w-md">
      <tbody>
        <Row label="Formato de grabación" value={c.format ?? "No permite grabar"} />
        <Row label="Pausar la grabación" value={yes(c.canPause)} />
        <Row label="Pantalla completa" value={yes(c.fullscreen)} />
        <Row label="Conexión segura (necesaria para la cámara)" value={yes(c.secure)} />
      </tbody>
    </table>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr className="border-b last:border-0">
      <td className="py-1.5 pr-4">{label}</td>
      <td className="py-1.5 font-medium">{value}</td>
    </tr>
  );
}
