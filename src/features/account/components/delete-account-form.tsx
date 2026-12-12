"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, describedBy } from "@/components/layout/form-field";
import { DELETE_ACCOUNT_KEYWORD } from "@/features/auth/schemas";
import type { AuthFormState } from "@/features/auth/actions";
import { deleteAccount } from "../actions";

const initial: AuthFormState = { status: "idle" };

/** RF-AUT-06: confirmación escribiendo la palabra clave. */
export function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteAccount, initial);
  const err = state.fieldErrors?.confirmation;
  if (!open) {
    return (
      <Button variant="outline" className="text-destructive" onClick={() => setOpen(true)}>
        Eliminar mi cuenta…
      </Button>
    );
  }
  return (
    <form action={action} className="space-y-3 rounded-lg border border-destructive/40 p-4">
      {state.message && <Alert variant="destructive">{state.message}</Alert>}
      <FormField
        id="confirmation"
        label={`Escribe ${DELETE_ACCOUNT_KEYWORD} para confirmar`}
        error={err}
      >
        <Input
          id="confirmation"
          name="confirmation"
          autoComplete="off"
          aria-invalid={Boolean(err)}
          aria-describedby={describedBy("confirmation", err)}
        />
      </FormField>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
        <Button type="submit" variant="destructive" disabled={pending}>
          {pending ? "Eliminando…" : "Eliminar definitivamente"}
        </Button>
      </div>
    </form>
  );
}
