import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ayuda" };

/**
 * Ayuda general. Se completará en las iteraciones 2 y 3 con la tabla de compatibilidad de grabación
 * verificada (RF-GRA-09) e instrucciones de permisos por navegador (RF-UX-04).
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
      <h2 className="text-lg font-semibold">Privacidad de tus videos</h2>
      <p>
        Las grabaciones se hacen en tu navegador y se descargan en tu dispositivo. No se suben a
        ningún servidor: si cierras la página sin descargar, el video se pierde.
      </p>
    </article>
  );
}
