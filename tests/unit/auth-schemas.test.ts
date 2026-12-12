import { describe, expect, it } from "vitest";
import { deleteAccountSchema, passwordSchema, signUpSchema } from "@/features/auth/schemas";

describe("passwordSchema (RN-14)", () => {
  it.each([
    ["abc12345", true],
    ["contraseña1", true],
    ["abcdefgh", false],
    ["12345678", false],
    ["ab1", false],
  ])("%s → %s", (pw, expected) => {
    expect(passwordSchema.safeParse(pw).success).toBe(expected);
  });
});

describe("signUpSchema", () => {
  const base = {
    email: " Ana@Correo.COM ",
    password: "abc12345",
    passwordConfirm: "abc12345",
    acceptPrivacy: true,
  };
  it("normaliza el correo a minúsculas sin espacios", () => {
    const r = signUpSchema.safeParse(base);
    expect(r.success && r.data.email).toBe("ana@correo.com");
  });
  it("exige que las contraseñas coincidan", () => {
    const r = signUpSchema.safeParse({ ...base, passwordConfirm: "otra1234" });
    expect(r.success).toBe(false);
    expect(!r.success && r.error.issues[0]?.path).toEqual(["passwordConfirm"]);
  });
  it("exige aceptar el aviso de privacidad (D-14)", () => {
    expect(signUpSchema.safeParse({ ...base, acceptPrivacy: false }).success).toBe(false);
  });
  it("rechaza correo inválido", () => {
    expect(signUpSchema.safeParse({ ...base, email: "no-es-correo" }).success).toBe(false);
  });
});

describe("deleteAccountSchema (RF-AUT-06)", () => {
  it("solo acepta la palabra clave exacta", () => {
    expect(deleteAccountSchema.safeParse({ confirmation: "ELIMINAR" }).success).toBe(true);
    expect(deleteAccountSchema.safeParse({ confirmation: "eliminar" }).success).toBe(false);
  });
});
