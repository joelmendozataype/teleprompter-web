"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField, describedBy } from "@/components/layout/form-field";
import { resendConfirmation, signUp, type AuthFormState } from "../actions";

const initial: AuthFormState = { status: "idle" };
const PASSWORD_HINT = "Mínimo 8 caracteres, con letras y números.";

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, initial);
  const [resendState, resendAction, resending] = useActionState(resendConfirmation, initial);
  const fe = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div className="space-y-4" aria-live="polite">
        <p className="text-4xl" aria-hidden>
          ✉️
        </p>
        <h2 className="text-lg font-semibold">Revisa tu correo</h2>
        <p className="text-sm text-muted-foreground">
          Te enviamos un enlace a <strong>{state.email}</strong> para confirmar tu cuenta. Si no lo
          ves en unos minutos, revisa la carpeta de <strong>spam</strong>.
        </p>
        <form action={resendAction}>
          <input type="hidden" name="email" value={state.email ?? ""} />
          <Button type="submit" variant="outline" disabled={resending}>
            {resending ? "Enviando…" : "Reenviar correo"}
          </Button>
        </form>
        {resendState.message && (
          <Alert variant={resendState.status === "error" ? "destructive" : "success"}>
            {resendState.message}
          </Alert>
        )}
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
          defaultValue={state.email}
          aria-invalid={Boolean(fe.email)}
          aria-describedby={describedBy("email", fe.email)}
        />
      </FormField>
      <FormField id="password" label="Contraseña" error={fe.password} hint={PASSWORD_HINT}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(fe.password)}
          aria-describedby={describedBy("password", fe.password, PASSWORD_HINT)}
        />
      </FormField>
      <FormField id="passwordConfirm" label="Repetir contraseña" error={fe.passwordConfirm}>
        <Input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(fe.passwordConfirm)}
          aria-describedby={describedBy("passwordConfirm", fe.passwordConfirm)}
        />
      </FormField>
      <div className="space-y-1">
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="acceptPrivacy"
            className="mt-0.5 size-4"
            aria-invalid={Boolean(fe.acceptPrivacy)}
          />
          <span>
            Leí y acepto el{" "}
            <Link href="/privacidad" className="underline" target="_blank">
              aviso de privacidad
            </Link>
          </span>
        </label>
        {fe.acceptPrivacy && <p className="text-xs text-destructive">{fe.acceptPrivacy}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href="/iniciar-sesion" className="underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
