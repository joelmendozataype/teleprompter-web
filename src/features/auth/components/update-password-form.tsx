"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, describedBy } from "@/components/layout/form-field";
import { updatePassword, type AuthFormState } from "../actions";

const initial: AuthFormState = { status: "idle" };
const HINT = "Mínimo 8 caracteres, con letras y números.";

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.message && <Alert variant="destructive">{state.message}</Alert>}
      <FormField id="password" label="Nueva contraseña" error={fe.password} hint={HINT}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(fe.password)}
          aria-describedby={describedBy("password", fe.password, HINT)}
        />
      </FormField>
      <FormField id="passwordConfirm" label="Repetir contraseña" error={fe.passwordConfirm}>
        <Input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(fe.passwordConfirm)}
          aria-describedby={describedBy("passwordConfirm", fe.passwordConfirm)}
        />
      </FormField>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
