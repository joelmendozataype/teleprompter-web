"use client";

/** RNF-FIA-04: error en el layout raíz. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body style={{ fontFamily: "system-ui", padding: "4rem 1rem", textAlign: "center" }}>
        <h1>Algo salió mal</h1>
        <p>Ocurrió un error inesperado. Inténtalo de nuevo.</p>
        <button onClick={reset}>Reintentar</button>
      </body>
    </html>
  );
}
