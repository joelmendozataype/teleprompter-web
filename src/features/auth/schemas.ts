import { z } from "zod";

/** RN-14: mínimo 8 caracteres, con al menos una letra y un dígito. */
export const passwordSchema = z
  .string({ error: "La contraseña es obligatoria." })
  .min(8, { error: "La contraseña debe tener al menos 8 caracteres." })
  .max(72, { error: "La contraseña no puede superar 72 caracteres." })
  .refine((v) => /\p{L}/u.test(v) && /\d/.test(v), {
    error: "La contraseña debe incluir letras y números.",
  });

export const emailSchema = z
  .string({ error: "El correo es obligatorio." })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Ingresa un correo electrónico válido." }));

export const signUpSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    passwordConfirm: z.string(),
    acceptPrivacy: z.literal(true, { error: "Debes aceptar el aviso de privacidad." }),
  })
  .refine((d) => d.password === d.passwordConfirm, {
    error: "Las contraseñas no coinciden.",
    path: ["passwordConfirm"],
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Ingresa tu contraseña." }),
  next: z.string().optional(),
});

export const resetRequestSchema = z.object({ email: emailSchema });

export const updatePasswordSchema = z
  .object({ password: passwordSchema, passwordConfirm: z.string() })
  .refine((d) => d.password === d.passwordConfirm, {
    error: "Las contraseñas no coinciden.",
    path: ["passwordConfirm"],
  });

/** RF-AUT-06: confirmación escribiendo la palabra clave. */
export const DELETE_ACCOUNT_KEYWORD = "ELIMINAR";
export const deleteAccountSchema = z.object({
  confirmation: z.literal(DELETE_ACCOUNT_KEYWORD, {
    error: `Escribe ${DELETE_ACCOUNT_KEYWORD} para confirmar.`,
  }),
});
