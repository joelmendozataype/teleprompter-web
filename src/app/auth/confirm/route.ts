import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/text";

const ALLOWED_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "email_change"];

/**
 * Verifica el enlace del correo (confirmación de registro o recuperación) — RF-AUT-01, RF-AUT-04.
 * Acepta los dos formatos de enlace de Supabase Auth:
 *  1. Plantilla propia: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=<tipo>&next=<ruta>
 *     (funciona en cualquier navegador; requiere SMTP propio para editar plantillas).
 *  2. Plantilla por defecto (flujo PKCE): /auth/confirm?code=<código>&next=<ruta>
 *     (solo funciona en el mismo navegador donde se pidió el correo).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeInternalPath(
    searchParams.get("next"),
    type === "recovery" ? "/nueva-contrasena" : "/guiones",
  );

  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
    return NextResponse.redirect(new URL("/iniciar-sesion?error=enlace", request.url));
  }

  if (tokenHash && type && ALLOWED_TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      const target = type === "recovery" ? "/nueva-contrasena" : next;
      return NextResponse.redirect(new URL(target, request.url));
    }
  }
  return NextResponse.redirect(new URL("/iniciar-sesion?error=enlace", request.url));
}
