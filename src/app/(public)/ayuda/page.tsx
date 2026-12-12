import type { Metadata } from "next";
import { SHORTCUTS } from "@/features/teleprompter/keyboard";
import { BrowserCheck } from "@/features/recording/components/browser-check";
import { PERMISSION_HELP } from "@/features/recording/components/permission-help";
import type { MediaErrorCode } from "@/features/recording/media-access";

export const metadata: Metadata = { title: "Ayuda" };

/**
 * Ayuda general: teleprompter y atajos (RF-CTL-05), grabación y compatibilidad (RF-GRA-09),
 * permisos de cámara y micrófono (RF-UX-04).
 */
export default function HelpPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed">
      <h1 className="text-2xl font-semibold">Ayuda</h1>
      <h2 className="text-lg font-semibold">Primeros pasos</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Crea una cuenta y confirma tu correo.</li>
        <li>En «Mis guiones», pulsa «Nuevo guion», escribe o pega tu texto y guárdalo.</li>
        <li>Pulsa «Leer» para usar el teleprompter o «Grabar» para grabarte leyendo.</li>
      </ol>
      <h2 className="text-lg font-semibold">Usar el teleprompter</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          El texto sube solo. La franja resaltada (guía de lectura) marca la línea que debes leer;
          puedes ocultarla.
        </li>
        <li>
          Ajusta la velocidad (1 a 10), el tamaño de letra (24 a 120 px), el interlineado y los
          colores en cualquier momento, también mientras lees.
        </li>
        <li>
          Mueve el texto a mano con la rueda del ratón, deslizando el dedo o con la barra de
          progreso. Si la lectura estaba en marcha, sigue desde la nueva posición.
        </li>
        <li>
          El modo espejo invierte el texto para usarlo con un cristal de teleprompter. Los controles
          no se invierten.
        </li>
        <li>
          Tus ajustes se guardan en este navegador; en otro dispositivo empezarás con los valores
          por defecto.
        </li>
        <li>
          Algunos navegadores, como Safari en iPhone, no permiten la pantalla completa: en ese caso
          el botón no aparece.
        </li>
      </ul>
      <h2 className="text-lg font-semibold">Atajos de teclado</h2>
      <table className="w-full max-w-md">
        <tbody>
          {SHORTCUTS.map((s) => (
            <tr key={s.keys} className="border-b last:border-0">
              <td className="py-1.5 pr-4 whitespace-nowrap">
                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                  {s.keys}
                </kbd>
              </td>
              <td className="py-1.5">{s.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Los atajos no funcionan mientras escribes en un campo de texto.</p>
      <h2 className="text-lg font-semibold">Grabarte leyendo</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          En un guion, pulsa «Grabar» y luego «Activar cámara». Solo entonces el navegador te pedirá
          permiso.
        </li>
        <li>
          Pulsa «Grabar»: el texto empieza a moverse y aparece un indicador rojo con la duración.
          Con Espacio pausas solo el texto, sin pausar la grabación.
        </li>
        <li>Pulsa «Detener», revisa el video y descárgalo.</li>
        <li>
          El video solo graba la cámara y el micrófono: el guion no aparece en él. Al salir de la
          pantalla o pulsar «Desactivar cámara», la cámara se apaga.
        </li>
      </ol>

      <h2 id="compatibilidad" className="scroll-mt-20 text-lg font-semibold">
        Compatibilidad de la grabación
      </h2>
      <p>
        La aplicación graba en <strong>MP4</strong> si el navegador lo permite y, si no, en{" "}
        <strong>WebM</strong>. Esto es lo que admite el navegador con el que ves esta página:
      </p>
      <BrowserCheck />
      <p className="text-muted-foreground">
        La aplicación está pensada para las dos últimas versiones de Chrome, Edge, Firefox y Safari
        (Mac), y para Chrome en Android y Safari en iPhone. La tabla de resultados por navegador se
        publicará aquí cuando terminen las pruebas en cada uno de ellos.
      </p>

      <h2 className="text-lg font-semibold">Si la cámara o el micrófono no funcionan</h2>
      {(Object.keys(PERMISSION_HELP) as MediaErrorCode[])
        .filter((code) => code !== "UNKNOWN")
        .map((code) => {
          const h = PERMISSION_HELP[code];
          return (
            <section key={code} className="space-y-1">
              <h3 className="font-medium">{h.title}</h3>
              <p>{h.summary}</p>
              {h.steps && (
                <ul className="list-disc space-y-1 pl-5">
                  {h.steps.map((st) => (
                    <li key={st.browser}>
                      <strong>{st.browser}:</strong> {st.text}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}

      <h2 className="text-lg font-semibold">Privacidad de tus videos</h2>
      <p>
        Las grabaciones se hacen en tu navegador y se descargan en tu dispositivo. No se suben a
        ningún servidor: si cierras la página sin descargar, el video se pierde.
      </p>
    </article>
  );
}
