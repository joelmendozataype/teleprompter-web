"use client";

import { useEffect } from "react";

/**
 * Avisa antes de abandonar la página con cambios pendientes (RF-GUI-04, RF-GRA-11).
 * - Cierre/recarga de pestaña: evento beforeunload (el navegador muestra su propio diálogo).
 * - Enlaces internos: se interceptan los clics en <a> de la misma aplicación y se pide confirmación.
 * Limitación documentada (diseño detallado §6.4): el botón Atrás del navegador no se intercepta
 * de forma fiable en el App Router.
 */
export function useUnsavedGuard(active: boolean, message: string) {
  useEffect(() => {
    if (!active) return;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank") return;
      // Descargas (p. ej., el video en un enlace blob:) no abandonan la página: sin aviso.
      if (anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search)
        return;
      if (!window.confirm(message)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active, message]);
}
