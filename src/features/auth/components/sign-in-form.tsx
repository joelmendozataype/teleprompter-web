"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, describedBy } from "@/components/layout/form-field";
import { signIn, type AuthFormState } from "../actions";

const initial: AuthFormState = { status: "idle" };

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signIn, initial);
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {notice && state.status === "idle" && <Alert>{notice}</Alert>}
      {state.message && <Alert variant="destructive">{state.message}</Alert>}
      <input type="hidden" name="next" value={next ?? ""} />
      <FormField id="email" label="Correo electrónico" error={fe.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={Boolean(fe.email)}
          aria-describedby={describedBy("email", fe.email)}
        />
      </FormField>
      <FormField id="password" label="Contraseña" error={fe.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(fe.password)}
          aria-describedby={describedBy("password", fe.password)}
        />
      </FormField>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/recuperar" className="underline">
          ¿Olvidaste tu contraseña?
        </Link>{" "}
        ·{" "}
        <Link href="/registro" className="underline">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}
