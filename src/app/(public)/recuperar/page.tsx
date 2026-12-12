import type { Metadata } from "next";
import { ResetRequestForm } from "@/features/auth/components/reset-request-form";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function ResetPage() {
  return (
    <AuthCard title="Recuperar contraseña">
      <p className="text-sm text-muted-foreground">
        Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña.
      </p>
      <ResetRequestForm />
    </AuthCard>
  );
}
