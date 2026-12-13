import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";

/**
 * Teleprompter y grabación: pantallas a ventana completa, sin la cabecera de la app.
 * Así el teclado y los lectores de pantalla no llegan a enlaces tapados (RNF-INT-04, WCAG 2.4.11).
 * 2.ª capa de protección (ADR-07): se verifica el usuario en el servidor, como en (app).
 */
export default async function ReadingLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/iniciar-sesion");
  return <main>{children}</main>;
}
