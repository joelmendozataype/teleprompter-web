# Plantillas de correo de Supabase Auth

Se pegan en *Supabase → Authentication → Emails → Templates* de cada proyecto (DEV/TEST y PROD), después de configurar el SMTP de Brevo (sin SMTP propio, Supabase no permite editarlas).

| Plantilla de Supabase | Asunto | Archivo |
|---|---|---|
| Confirm signup | Confirma tu cuenta de Teleprompter Web | `confirmar-registro.html` |
| Reset password | Crea una contraseña nueva para Teleprompter Web | `recuperar-contrasena.html` |

Los enlaces usan `token_hash` y llevan a `/auth/confirm` ([route.ts](../../src/app/auth/confirm/route.ts)), que verifica el token en el servidor. Así funcionan aunque el correo se abra en otro navegador o dispositivo (con el enlace por defecto, PKCE, solo funciona en el navegador donde se pidió).

`{{ .SiteURL }}` es la *Site URL* configurada en *Authentication → URL Configuration*: `http://localhost:3000` en DEV y la URL de Vercel en PROD.
