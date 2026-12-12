import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeChoice } from "@/components/layout/theme-toggle";
import { DeleteAccountForm } from "@/features/account/components/delete-account-form";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Cuenta" };

/** Oculta parcialmente el correo en pantalla. */
function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 1)}•••@${domain}`;
}

/** P-09 — RF-AUT-03, RF-AUT-06, RF-UX-01. */
export default async function AccountPage() {
  const user = await getCurrentUser();
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold">Cuenta</h1>
      <Card className="space-y-4 p-5">
        <p className="text-sm">
          Sesión iniciada como <strong>{user?.email ? maskEmail(user.email) : "—"}</strong>
        </p>
        <div className="space-y-2">
          <p className="text-sm font-medium">Tema</p>
          <ThemeChoice />
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Cerrar sesión
          </Button>
        </form>
      </Card>
      <Card className="space-y-3 border-destructive/40 p-5">
        <h2 className="font-semibold text-destructive">Zona de peligro</h2>
        <p className="text-sm text-muted-foreground">
          Eliminar tu cuenta borra todos tus guiones y categorías. No se puede deshacer.
        </p>
        <DeleteAccountForm />
      </Card>
    </div>
  );
}
