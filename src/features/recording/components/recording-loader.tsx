"use client";

import dynamic from "next/dynamic";

/** La grabación se monta solo en el navegador (MediaRecorder y localStorage). */
export const RecordingLoader = dynamic(() => import("./recording").then((m) => m.Recording), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-950 text-white/70">
      Cargando…
    </div>
  ),
});
