"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, describedBy } from "@/components/layout/form-field";
import { requestPasswordReset, type AuthFormState } from "../actions";

const initial: AuthFormState = { status: "idle" };

export function ResetRequestForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  const fe = state.fieldErrors ?? {};
  if (state.status === "success") {
    return (
      <div className="space-y-4" aria-live="polite">
        <Alert variant="success">{state.message}</Alert>
        <Link href="/iniciar-sesion" className="text-sm underline">
          Volver a iniciar sesión
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.message && <Alert variant="destructive">{state.message}</Alert>}
      <FormField id="email" label="Correo electrónico" error={fe.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(fe.email)}
          aria-describedby={describedBy("email", fe.email)}
        />
      </FormField>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Enviando…" : "Enviar enlace"}
      </Button>
    </form>
  );
}
