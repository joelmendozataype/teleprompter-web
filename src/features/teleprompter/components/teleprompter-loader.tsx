"use client";

import dynamic from "next/dynamic";

/**
 * El teleprompter se monta solo en el navegador: lee las preferencias de localStorage
 * al iniciar (RF-TEL-12) y así se evitan diferencias entre el HTML del servidor y el cliente.
 */
export const TeleprompterLoader = dynamic(
  () => import("./teleprompter").then((m) => m.Teleprompter),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black text-white/70">
        Cargando el teleprompter…
      </div>
    ),
  },
);
