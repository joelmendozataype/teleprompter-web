import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { getCurrentUser } from "@/lib/supabase/server";

/** 2.ª capa de protección (ADR-07): se verifica el usuario en el servidor. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/iniciar-sesion");
  return (
    <>
      <AppHeader authenticated />
      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
