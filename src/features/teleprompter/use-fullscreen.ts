"use client";

import { useCallback, useSyncExternalStore } from "react";

/** RF-TEL-10: pantalla completa con la Fullscreen API (Safari en iPhone no la ofrece). */
function subscribe(cb: () => void) {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
}

export function useFullscreen(target: () => HTMLElement | null) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => Boolean(document.fullscreenEnabled),
    () => false,
  );
  const active = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false,
  );

  const toggle = useCallback(() => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else
      void target()
        ?.requestFullscreen()
        .catch(() => {});
  }, [target]);

  return { supported, active, toggle };
}
