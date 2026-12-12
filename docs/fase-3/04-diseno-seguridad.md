# Diseño de Seguridad — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 3 — Diseño y arquitectura |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [Arquitectura](01-arquitectura.md) |

> Este documento describe los **controles diseñados**. En la Fase 5 se comprobará con pruebas de seguridad que funcionan. No implica ninguna certificación.

## 1. Activos que se protegen

| Activo | Sensibilidad | Dónde está |
|---|---|---|
| Imagen y voz del usuario (cámara y micrófono) | **Alta** | Solo en el navegador del usuario |
| Credenciales (contraseña y tokens de sesión) | **Alta** | Supabase Auth (hash) y cookies del navegador |
| Contenido de los guiones | Media (puede tener información privada) | PostgreSQL (Supabase) |
| Correo electrónico | Media (dato personal) | `auth.users` |
| Clave *secret* de Supabase y credenciales SMTP | **Crítica** | Variables de entorno de Vercel y panel de Supabase |

## 2. Amenazas y controles

Clasificadas con el modelo STRIDE (suplantación, manipulación, repudio, divulgación de información, denegación de servicio y elevación de privilegios).

| N.° | Amenaza | STRIDE | Control diseñado | RNF |
|---|---|---|---|---|
| A-01 | Un usuario lee o modifica guiones de otro (cambiando el ID en la URL o llamando a la API directamente) | Divulgación / manipulación | RLS en todas las tablas; `with check` en INSERT y UPDATE; FK compuesta para las categorías; 404 idéntico para "no existe" y "ajeno" | RNF-SEG-02 |
| A-02 | Inyección de scripts (XSS) a través del contenido de un guion o del nombre de una categoría | Manipulación | React escapa la salida; texto con `pre-wrap`, nunca como HTML; regla de ESLint contra `dangerouslySetInnerHTML`; CSP con nonce | RNF-SEG-04, 08 |
| A-03 | Inyección SQL | Manipulación | No hay SQL dinámico: todo pasa por el cliente de Supabase (consultas parametrizadas) | RNF-SEG-03 |
| A-04 | CSRF sobre las Server Actions | Manipulación | Next.js solo acepta Server Actions por POST y compara la cabecera `Origin` con `Host`; cookies con `SameSite=Lax` | RNF-SEG-06 |
| A-05 | Robo de la sesión | Suplantación | Solo HTTPS + HSTS; cookies `Secure` y `SameSite`; tokens de corta duración con rotación (Supabase); el usuario se verifica en el servidor en cada acción | RNF-SEG-01, 06 |
| A-06 | Fuerza bruta o abuso del registro y del inicio de sesión | Suplantación / denegación de servicio | Límites de solicitudes de Supabase Auth; mensaje genérico ante credenciales inválidas; la recuperación no revela si el correo existe | RNF-SEG-10 |
| A-07 | Filtración de la clave *secret* | Elevación de privilegios | Solo en variables de entorno del servidor (sin el prefijo `NEXT_PUBLIC_`); `server-only`; `.env*` en `.gitignore`; búsqueda de secretos en CI; se usa solo en `deleteAccount` | RNF-SEG-05 |
| A-08 | Activación de la cámara o grabación sin consentimiento | Divulgación | Permiso solo tras un clic; indicadores visibles; `Permissions-Policy` limita la cámara y el micrófono al propio origen; se liberan las pistas al salir; no se usa `autoplay` con audio | RNF-PRO-01/02, RF-GRA-10 |
| A-09 | Fuga del video por la red | Divulgación | No hay ningún código que suba medios; `connect-src 'self'` en la CSP; verificación del tráfico de red en la Fase 5 | RNF-SEG-07 |
| A-10 | Incrustar la aplicación en otro sitio para engañar al usuario (*clickjacking*) | Manipulación | `frame-ancestors 'none'` | RNF-SEG-08 |
| A-11 | Archivo malicioso al importar | Manipulación | Solo `.txt` ≤ 1 MB; se lee como texto y se muestra como texto; nunca se ejecuta ni se sube | RN-08 |
| A-12 | Dependencias vulnerables | Elevación de privilegios | `npm audit` en CI; versiones fijadas con el *lockfile*; revisión mensual (Fase 7) | RNF-SEG-09 |
| A-13 | Información sensible en los registros | Divulgación | No se registran contraseñas, tokens, contenido de guiones ni correos completos | RNF-SEG-11 |
| A-14 | El usuario no puede saber qué se hizo con su cuenta | Repudio | Supabase Auth guarda su propio registro de auditoría (inicios de sesión y cambios de contraseña). No se añade una auditoría propia: está fuera del alcance | — |

## 3. Autenticación y sesiones

| Aspecto | Diseño |
|---|---|
| Método | Correo y contraseña con confirmación de correo (D-07) |
| Política de contraseñas | Longitud mínima de 8 y la regla de caracteres más parecida a la RN-14, configuradas **en Supabase Auth** (se aplican aunque alguien llame a la API directamente), más validación con Zod en el servidor |
| Confirmación y recuperación | Plantillas de correo con un enlace a `/auth/confirm?token_hash=…&type=…`; el servidor verifica el token con `verifyOtp` y crea la sesión |
| Redirecciones permitidas | Lista de URL de redirección configurada en Supabase (local, vista previa y producción). El parámetro `next` solo acepta rutas internas que empiecen por `/` y no por `//` (evita redirecciones abiertas) |
| Sesión | Cookies gestionadas por `@supabase/ssr`, refrescadas en `proxy.ts`; verificación del usuario en el servidor (ADR-07) |
| Cierre de sesión | `signOut()` en el servidor: invalida el token de refresco y borra las cookies |

## 4. Cabeceras HTTP de seguridad

Las define `next.config.ts` (cabeceras estáticas) y `proxy.ts` (CSP con un nonce por solicitud).

| Cabecera | Valor propuesto |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'nonce-{n}' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` (Vercel la añade en sus dominios; se verificará en la Fase 6) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(self), microphone=(self), fullscreen=(self), geolocation=(), payment=(), usb=()` |

**Notas:**
- `style-src 'unsafe-inline'` es necesario porque varios componentes aplican estilos en línea (por ejemplo, el `transform` del teleprompter). Es un riesgo bajo porque `script-src` no lo permite.
- La CSP con nonce obliga a renderizar las páginas de forma dinámica. Es aceptable porque las páginas protegidas ya son dinámicas por la sesión.
- `next-themes` admite un nonce para su script de inicialización.
- Como el navegador no se conecta directamente a Supabase (arquitectura, §8), `connect-src 'self'` es suficiente.

## 5. Gestión de secretos y configuración

| Variable | Ámbito | ¿Es secreta? | Dónde se guarda |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente y servidor | No | `.env.local` / Vercel |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Cliente y servidor | No (protegida por RLS) | `.env.local` / Vercel |
| `SUPABASE_SECRET_KEY` | **Solo servidor** | **Sí** | `.env.local` (no se sube a Git) / Vercel (tipo *Sensitive*) |
| `NEXT_PUBLIC_SITE_URL` | Cliente y servidor | No | Para construir las URL de redirección |
| Credenciales SMTP de Brevo | Supabase | **Sí** | **Solo en el panel de Supabase Auth**; nunca en el repositorio ni en Vercel |

- En el repositorio solo existe `.env.example`, con los nombres de las variables y sin valores.
- Cada entorno (DEV/TEST y PROD) tiene sus propias claves (D-13).
- Si se sospecha una filtración: se rota la clave en Supabase y se actualiza en Vercel. El procedimiento quedará en el manual de despliegue (Fase 6).

## 6. Datos personales (Ley N.° 29733)

| Principio o medida | Diseño |
|---|---|
| Minimización | Solo se recoge el correo. No se usa analítica de terceros, *cookies* de seguimiento ni almacenamiento de imagen o voz |
| Consentimiento e información | Página `/privacidad` y casilla obligatoria en el registro (D-14). Explica: qué se guarda, para qué, dónde (Supabase y Vercel, con servidores posiblemente fuera del Perú), cuánto tiempo y cómo eliminar la cuenta |
| Cancelación | Eliminar la cuenta borra el usuario y, en cascada, todos sus datos (RF-AUT-06) |
| Seguridad | Controles de las secciones 2 a 5 |
| Pendiente | **No he verificado** qué obligaciones concretas tiene un proyecto académico o personal según la Ley 29733 y su reglamento (por ejemplo, la inscripción de bancos de datos ante la autoridad). Se recomienda consultarlo con un docente o con la autoridad antes de una difusión masiva. El texto del aviso de privacidad **no es asesoría legal** |

## 7. Pruebas de seguridad previstas (detalle en la Fase 5)

- Pruebas de RLS con dos usuarios reales del proyecto DEV/TEST: lectura, inserción, modificación y borrado cruzados, llamando directamente a la API de Supabase con el token de cada usuario.
- Cargas útiles XSS en el título, el contenido y el nombre de categoría.
- Comprobación de las cabeceras HTTP en producción (Fase 6).
- `npm audit` y búsqueda de secretos en el historial de Git.
- Inspección del tráfico de red durante una grabación completa (RNF-SEG-07).
- Comprobación de redirecciones abiertas con el parámetro `next`.
