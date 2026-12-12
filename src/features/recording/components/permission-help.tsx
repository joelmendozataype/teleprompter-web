import type { MediaErrorCode } from "../media-access";

/**
 * Indicaciones para conceder o restablecer los permisos de cámara y micrófono (RF-UX-04).
 * Se usan en la pantalla de grabación y en la página de ayuda.
 */
export const PERMISSION_HELP: Record<
  MediaErrorCode,
  { title: string; summary: string; steps?: { browser: string; text: string }[] }
> = {
  NOT_ALLOWED: {
    title: "No hay permiso para usar la cámara o el micrófono",
    summary:
      "El navegador bloqueó el acceso. Concede el permiso a este sitio y pulsa «Reintentar». Si el navegador tiene permiso pero el sistema operativo no, actívalo también en la configuración de privacidad del sistema (Windows: Configuración › Privacidad y seguridad › Cámara / Micrófono; macOS: Configuración del Sistema › Privacidad y seguridad › Cámara / Micrófono).",
    steps: [
      {
        browser: "Chrome y Edge",
        text: "Pulsa el icono que está a la izquierda de la dirección (o el de la cámara tachada), permite Cámara y Micrófono y recarga la página.",
      },
      {
        browser: "Firefox",
        text: "Pulsa el icono de permisos en la barra de direcciones, quita el bloqueo de Cámara y Micrófono y vuelve a intentarlo.",
      },
      {
        browser: "Safari (Mac)",
        text: "En el menú Safari › Configuración › Sitios web, elige Cámara y Micrófono y selecciona «Permitir» para este sitio.",
      },
      {
        browser: "Safari (iPhone/iPad)",
        text: "Pulsa «aA» en la barra de direcciones › Configuración del sitio web, y permite Cámara y Micrófono.",
      },
    ],
  },
  NOT_FOUND: {
    title: "No se encontró una cámara o un micrófono",
    summary:
      "Conecta una cámara y un micrófono (o revisa que no estén desactivados) y pulsa «Reintentar».",
  },
  NOT_READABLE: {
    title: "La cámara o el micrófono están en uso",
    summary:
      "Otra aplicación o pestaña los está usando (por ejemplo, una videollamada). Ciérrala y pulsa «Reintentar».",
  },
  INSECURE: {
    title: "La página no es segura",
    summary:
      "Los navegadores solo permiten la cámara en páginas con HTTPS. Abre la aplicación desde su dirección https://.",
  },
  UNSUPPORTED: {
    title: "Este navegador no permite grabar",
    summary:
      "Usa una versión reciente de Chrome, Edge, Firefox o Safari. Consulta la compatibilidad en la página de Ayuda.",
  },
  UNKNOWN: {
    title: "No se pudo activar la cámara",
    summary: "Pulsa «Reintentar». Si el problema sigue, recarga la página.",
  },
};

export function PermissionHelp({ code }: { code: MediaErrorCode }) {
  const help = PERMISSION_HELP[code];
  return (
    <div className="space-y-3 text-left">
      <h2 className="text-lg font-semibold">{help.title}</h2>
      <p className="text-sm">{help.summary}</p>
      {help.steps && (
        <dl className="space-y-2 text-sm">
          {help.steps.map((s) => (
            <div key={s.browser}>
              <dt className="font-medium">{s.browser}</dt>
              <dd className="opacity-80">{s.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
