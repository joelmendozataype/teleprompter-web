# Teleprompter Web

Aplicación web para crear guiones, leerlos con desplazamiento automático y grabarse con cámara y micrófono.
**Los videos nunca salen del navegador.** Proyecto académico desarrollado siguiendo el ciclo de vida
documentado en [`docs/`](docs/) (Fases 1 a 7).

> Estado: **Fase 4 — Implementación, en curso.** Iteración 1 (base, autenticación, guiones y categorías)
> implementada; el teleprompter (iteración 2) y la grabación (iteración 3) todavía no.

## Tecnologías

Next.js 16.5 (App Router) · React 19 · TypeScript 6.0 · Tailwind CSS 4 · componentes al estilo shadcn/ui ·
Supabase (PostgreSQL + Auth) · Zod · Vitest · Playwright. Despliegue en Vercel.
Justificación en [docs/fase-3/01-arquitectura.md](docs/fase-3/01-arquitectura.md).

## Requisitos previos

- Node.js ≥ 20.9 (probado con 26.13) y npm.
- Una cuenta de Supabase con un proyecto para desarrollo (ver «Configurar Supabase»).

## Instalación y ejecución local

```bash
npm ci                       # instala exactamente las versiones del package-lock.json
cp .env.example .env.local   # luego completa los valores de TU proyecto de Supabase
npm run dev                  # http://localhost:3000
```

`localhost` es un contexto seguro: la cámara y el micrófono funcionan sin HTTPS en local.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación de tipos |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:coverage` | Cobertura de la lógica de dominio |
| `npm run test:rls` | Pruebas de aislamiento (RLS) contra Supabase DEV/TEST; requiere `.env.local` |
| `npm run test:e2e` | Pruebas E2E de la Fase 5: cuenta, guiones, teleprompter, grabación, fiabilidad y seguridad, accesibilidad, responsive y teclado (Playwright; requiere Supabase DEV/TEST, `.env.test.local` y la `SUPABASE_SECRET_KEY` de `.env.local`, que usa el proceso de pruebas (nunca el navegador) para crear usuarios temporales; con `E2E_CHANNEL=chrome` o `msedge` usa el navegador instalado). CP-80 corta la red: ejecútalo con `--workers=1` |
| `PERF=1 E2E_BASE_URL=http://127.0.0.1:3100 npx playwright test tests/e2e/perf.spec.ts --workers=1` | Mediciones de rendimiento contra `next build && next start -p 3100 -H 127.0.0.1` (CP-70 dura 30 min; `PERF_REC_MIN` lo acorta) |

## Variables de entorno

| Variable | Secreta | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | No | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | No | Clave publicable (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | **Sí** | Clave secreta (`sb_secret_…`). Solo servidor; se usa únicamente para eliminar la cuenta |
| `NEXT_PUBLIC_SITE_URL` | No | URL del sitio (local: `http://localhost:3000`) |

**Nunca** subas `.env.local` al repositorio (ya está en `.gitignore`).

## Configurar Supabase (una vez por proyecto: DEV/TEST y PROD)

1. Crea el proyecto en <https://supabase.com/dashboard>.
2. **Esquema:** en *SQL Editor*, ejecuta el contenido de
   [`supabase/migrations/20261212000000_initial_schema.sql`](supabase/migrations/20261212000000_initial_schema.sql).
3. **Claves:** en *Project Settings → API Keys*, copia la clave *publishable* y crea/copia una clave *secret*.
4. **Auth → URL Configuration:**
   - *Site URL*: `http://localhost:3000` (DEV) o la URL de producción (PROD).
   - *Redirect URLs*: `http://localhost:3000/**` y, en DEV, `https://*-<tu-usuario>.vercel.app/**` para las vistas previas.
5. **Auth → Providers → Email:** activar *Confirm email*. Longitud mínima de contraseña: **8**; requisito de
   caracteres: el más cercano a «letras y dígitos» (RN-14).
6. **Auth → Emails → SMTP (D-10, Brevo):** activa *Custom SMTP* con las credenciales SMTP de Brevo
   (no las guardes en el repositorio). Sin SMTP propio, Supabase solo envía unos pocos correos por hora.
7. **Plantillas de correo** (*Auth → Emails → Templates*), para que el enlace apunte a `/auth/confirm`:
   - *Confirm signup*: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/guiones`
   - *Reset password*: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/nueva-contrasena`

## Estructura

```
src/app/         Rutas (públicas en (public), protegidas en (app))
src/features/    Módulos por funcionalidad: auth, account, scripts, categories (teleprompter y recording: pendientes)
src/lib/         Utilidades, errores, clientes de Supabase
src/proxy.ts     Sesión, protección de rutas y CSP con nonce
supabase/        Migraciones SQL (esquema + RLS)
tests/           unit/ (Vitest), e2e/ y rls/ (Fase 5)
docs/            Documentación del ciclo de vida
```
