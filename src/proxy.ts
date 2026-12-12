import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Rutas que requieren sesión (RF-AUT-05). */
const PROTECTED_PREFIXES = ["/guiones", "/categorias", "/cuenta", "/nueva-contrasena"];
/** Rutas solo para visitantes: con sesión se redirige a /guiones. */
const GUEST_ONLY = ["/iniciar-sesion", "/registro"];

function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    // En desarrollo Next.js necesita 'unsafe-eval' para la recarga en caliente.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob:",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const { response, isAuthenticated } = await updateSession(request, requestHeaders);
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (isProtected && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/iniciar-sesion";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return withCookies(NextResponse.redirect(url), response, csp);
  }

  if ((GUEST_ONLY.includes(pathname) || pathname === "/") && isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/guiones";
    url.search = "";
    return withCookies(NextResponse.redirect(url), response, csp);
  }

  response.headers.set("Content-Security-Policy", csp);
  return response;
}

/** Copia las cookies de sesión refrescadas a una redirección. */
function withCookies(target: NextResponse, source: NextResponse, csp: string): NextResponse {
  for (const cookie of source.cookies.getAll()) target.cookies.set(cookie);
  target.headers.set("Content-Security-Policy", csp);
  return target;
}

export const config = {
  matcher: [
    // Todo excepto recursos estáticos e imágenes
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt)$).*)",
  ],
};
