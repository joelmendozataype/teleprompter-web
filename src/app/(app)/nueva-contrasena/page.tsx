import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { UpdatePasswordForm } from "@/features/auth/components/update-password-form";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default function NewPasswordPage() {
  return (
    <div className="mx-auto max-w-sm">
      <Card className="space-y-6 p-6">
        <h1 className="text-xl font-semibold">Crea una nueva contraseña</h1>
        <UpdatePasswordForm />
      </Card>
    </div>
  );
}
