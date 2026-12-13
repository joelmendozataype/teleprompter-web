# Plan de despliegue — Fase 6

| Campo | Valor |
|---|---|
| Fase | 6 — Despliegue (transición e instalación, NTP-ISO/IEC 12207:2016) |
| Versión | 0.2 (aprobado el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documentos relacionados | [Documento de inicio §9](../fase-1/01-documento-inicio-proyecto.md) · [Arquitectura §7](../fase-3/01-arquitectura.md) · [Diseño de seguridad §5](../fase-3/04-diseno-seguridad.md) · [Informe de pruebas F5](../fase-5/03-informe-resultados.md) |

## 1. Objetivo y entregables

Publicar la aplicación en Vercel con HTTPS, conectada al proyecto Supabase **PROD** (D-13), con correo por Brevo (D-10), y aprobar las pruebas de aceptación en producción (OE-06, hito H6).

Entregables (documento de inicio, fase 6):

| Entregable | Archivo |
|---|---|
| Plan de despliegue | Este documento |
| Producción en Vercel | URL `https://<proyecto>.vercel.app` |
| Manual de despliegue (incluye rotación de secretos y vuelta atrás) | `02-manual-despliegue.md`, escrito con los pasos reales |
| Manual de usuario | `03-manual-usuario.md` |
| Acta de pruebas de aceptación en producción | `04-aceptacion-produccion.md` |

## 2. Entornos

| Entorno | Rama | URL | Supabase | Variables en Vercel |
|---|---|---|---|---|
| Local | cualquiera | `http://localhost:3000` | DEV/TEST | `.env.local` (no se sube) |
| Vista previa | ramas `feat/*` | `*.vercel.app` generada | DEV/TEST | Entorno *Preview* |
| Producción | `main` | `<proyecto>.vercel.app` | PROD | Entorno *Production* |

## 3. Decisiones que debe tomar el responsable

| ID | Decisión | Recomendación | Motivo |
|---|---|---|---|
| D-16 | Región de Vercel Functions y de Supabase PROD | **La misma región para las dos.** São Paulo (Supabase `sa-east-1` y Vercel `gru1`) si `gru1` aparece en *Settings → Functions → Function Region* del proyecto de Vercel; si no aparece, Washington D. C. (Vercel `iad1`, la predeterminada, y Supabase `us-east-1`) | Cada operación encadena varias peticiones servidor → Supabase (DF-15); en la misma región cada una tarda unos milisegundos. São Paulo es la opción más cercana a Perú y guarda los datos en Sudamérica. La región de Supabase no se puede cambiar después de crear el proyecto, por eso se mira primero Vercel |
| D-17 | Nombre del proyecto en Vercel (define la URL) | `teleprompter-web` → `teleprompter-web.vercel.app` si está libre | Coincide con el repositorio |
| D-18 | Cómo llega el código a `main` | Una *pull request* de `feat/fase-6` (contiene las iteraciones 1–4 y las Fases 5 y 6) a `main`, con CI en verde; avance rápido, porque el historial es lineal | `main` es la rama de producción; la PR deja el registro de la integración |
| D-19 | Correo remitente de Brevo | Un correo tuyo que puedas verificar (Brevo envía un código) | D-10; sin dominio propio. Riesgo de spam ya aceptado en la Fase 3 |

**Decisiones tomadas (2026-12-12):** plan aprobado por el responsable. **D-16 → São Paulo:** `gru1` aparece en *Function Region* del proyecto de Vercel; se fija en `vercel.json` (`"regions": ["gru1"]`) y Supabase PROD se crea en `sa-east-1`. **D-17** `teleprompter-web`. **D-18** PR #1 fusionada por avance rápido. D-19 se concreta al crear la cuenta de Brevo.

## 4. Pasos

R = responsable (necesita tus cuentas o tus secretos) · C = Claude.

| N.° | Quién | Paso | Resultado verificable |
|---|---|---|---|
| 1 | C | Preparar el código: plantillas de correo en español con `token_hash` (✅ hecho, enlaces verificados en DEV), CP-81 en local (✅ hecho) y `vercel.json` con la región de D-16 (tras el paso 3) | Commit con CI en verde |
| 2 | C (con tu aprobación) | PR `feat/fase-6` → `main` y fusión | `main` = último commit verificado |
| 3 | R | Crear cuenta en Vercel con GitHub, importar `teleprompter-web` **sin desplegar todavía las variables de PROD** y mirar las regiones disponibles (D-16) | Proyecto creado; región decidida |
| 4 | R | Crear el proyecto Supabase `teleprompter-prod` en la región de D-16 (guarda la contraseña de la base en tu gestor de contraseñas, no en el chat) | Proyecto creado |
| 5 | C (en tu navegador, con tu permiso) o R | Aplicar `supabase/migrations/20261212000000_initial_schema.sql` en PROD; política de contraseñas (mín. 8, letras y dígitos), *Site URL* = URL de producción, redirección `https://<proyecto>.vercel.app/**` | Tablas con RLS; configuración de Auth igual a DEV |
| 6 | R | Crear cuenta en Brevo, verificar el remitente (D-19), crear una clave SMTP y pegarla **solo** en *Supabase → Authentication → SMTP* de PROD (y de DEV para probar antes) | Correo de prueba recibido |
| 7 | C | Pegar las plantillas de correo (paso 1) en Supabase PROD y DEV | Plantillas guardadas |
| 8 | R | Variables de entorno en Vercel: *Production* con las claves de PROD (la *secret* como *Sensitive*) y `NEXT_PUBLIC_SITE_URL` = URL de producción; *Preview* con las de DEV | Variables guardadas (Claude solo ve los nombres) |
| 9 | C | Desplegar `main`; revisar registros de compilación | Despliegue *Ready* |
| 10 | C + R | Pruebas de aceptación (§5) | Acta firmada por ti |
| 11 | C | Manual de despliegue y de usuario con los pasos reales | Documentos en `docs/fase-6/` |

Las claves y contraseñas **nunca** se escriben en el chat, en el repositorio ni en los documentos. Las pegas tú en los paneles de Vercel, Supabase y Brevo.

## 5. Pruebas de aceptación en producción

| Caso | Qué se comprueba | Cómo |
|---|---|---|
| CP-90 | `http://` redirige a `https://`; cabecera HSTS | `curl` |
| CP-89 | Cabeceras de seguridad en producción | `curl` |
| CP-87 | Cookie de sesión con `Secure` y `SameSite=Lax` | Navegador (inspección de cookies) |
| CP-01, CP-06 | Registro con confirmación por correo y recuperación de contraseña (Brevo) | R, con tu correo (Guía F5 §8) |
| CP-08 | Eliminar la cuenta de prueba de producción al terminar | R |
| CP-68 | LCP ≤ 2,5 s en «Mis guiones» y «Teleprompter» | Lighthouse móvil |
| CP-69 | Repetir la medición de crear/editar/eliminar/listar (DF-15) | `perf.spec.ts` contra producción con una cuenta de prueba creada por ti; si sigue > 2 s, se corrige en código |
| CP-92 | Límites de Supabase Auth con SMTP propio | Panel de Supabase PROD (anotar valores) |
| Recorrido | Recorrido esencial: guion, teleprompter, grabación y descarga | C en Chrome; R en el móvil y Safari por HTTPS (Guía F5 §2, §5) |
| Pendientes USR de F5 | CP-28, CP-49, CP-51, CP-53, CP-62, CP-63, CP-66, CP-67/70 móvil | R, con la guía; ahora por HTTPS |

Las pruebas E2E automáticas **no** se ejecutan contra PROD (crean y borran usuarios con la clave secreta: D-13). En producción solo se usa una cuenta de prueba que creas tú y que se elimina al final.

**Criterio de aceptación:** todos los casos de la tabla superados, o con una desviación aceptada por escrito por el responsable en el acta.

## 6. Vuelta atrás y contingencias

| Situación | Acción |
|---|---|
| El despliegue nuevo falla en producción | Vercel → *Deployments* → desplegar de nuevo la versión anterior (*Instant Rollback*). La base no cambia |
| Una migración futura falla | Las migraciones solo avanzan: se escribe una migración correctora; nunca se edita una ya aplicada |
| Sospecha de filtración de la clave *secret* | Generar una nueva en Supabase → actualizarla en Vercel → volver a desplegar → revocar la anterior |
| Brevo no entrega o se agota el cupo diario (300) | Revisar el registro de Brevo; los usuarios pueden reenviar el correo más tarde |

## 7. Control de cambios

| Versión | Fecha | Cambios |
|---|---|---|
| 0.1 | 2026-12-12 | Primera versión |
| 0.2 | 2026-12-12 | Plan aprobado; D-16 (São Paulo), D-17 y D-18 registradas; `vercel.json` con la región |
