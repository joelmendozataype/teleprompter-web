import type { Metadata } from "next";

export const metadata: Metadata = { title: "Aviso de privacidad" };

/** D-14 / RNF-SEG-11. Texto informativo; no constituye asesoría legal. */
export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed">
      <h1 className="text-2xl font-semibold">Aviso de privacidad</h1>
      <p className="text-muted-foreground">Última actualización: 12 de diciembre de 2026.</p>
      <h2 className="text-lg font-semibold">Qué datos guardamos</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Tu <strong>correo electrónico</strong>, para crear tu cuenta e iniciar sesión.
        </li>
        <li>
          Los <strong>guiones y categorías</strong> que tú escribes.
        </li>
      </ul>
      <h2 className="text-lg font-semibold">Qué datos NO guardamos</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>Tus videos, tu imagen y tu voz.</strong> La grabación se hace en tu navegador y el
          archivo se descarga en tu dispositivo. Nunca se envía a ningún servidor.
        </li>
        <li>
          No usamos herramientas de analítica ni cookies de seguimiento. Solo usamos las cookies
          necesarias para mantener tu sesión.
        </li>
      </ul>
      <h2 className="text-lg font-semibold">Para qué y dónde</h2>
      <p>
        Usamos tus datos solo para que puedas usar la aplicación. Se guardan en los servicios
        Supabase (base de datos y autenticación) y Vercel (alojamiento), cuyos servidores pueden
        estar fuera del Perú. Los correos de cuenta se envían mediante un proveedor de correo
        (Brevo).
      </p>
      <h2 className="text-lg font-semibold">Cuánto tiempo</h2>
      <p>
        Mientras tengas una cuenta. Puedes eliminarla cuando quieras desde la página Cuenta; se
        borran tu correo y todos tus guiones.
      </p>
      <h2 className="text-lg font-semibold">Tus derechos</h2>
      <p>
        Puedes consultar, corregir o eliminar tus datos desde la aplicación. Este aviso se redacta
        con referencia a la Ley N.° 29733, Ley de Protección de Datos Personales del Perú.
      </p>
      <p className="text-xs text-muted-foreground">
        Teleprompter Web es un proyecto académico sin fines comerciales.
      </p>
    </article>
  );
}
