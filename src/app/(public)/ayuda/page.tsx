import type { Metadata } from "next";
import { SHORTCUTS } from "@/features/teleprompter/keyboard";

export const metadata: Metadata = { title: "Ayuda" };

/**
 * Ayuda general. Teleprompter y atajos: iteración 2 (RF-CTL-05).
 * En la iteración 3 se añadirá la compatibilidad de grabación verificada (RF-GRA-09)
 * y las instrucciones de permisos por navegador (RF-UX-04).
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
      <h2 className="text-lg font-semibold">Privacidad de tus videos</h2>
      <p>
        Las grabaciones se hacen en tu navegador y se descargan en tu dispositivo. No se suben a
        ningún servidor: si cierras la página sin descargar, el video se pierde.
      </p>
    </article>
  );
}
