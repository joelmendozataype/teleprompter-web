# Registro de Implementación — Fase 4

| Campo | Valor |
|---|---|
| Fase | 4 — Implementación y construcción |
| Versión | 0.1 (en curso) |
| Fecha | 2026-12-12 |
| Entradas | Fase 3 v1.0 (aprobada) |

## 1. Plan de iteraciones

| Iteración | Alcance | RF | Estado |
|---|---|---|---|
| 0 | Entorno, repositorio, herramientas, CI | — | ✅ Completada |
| 1 | Base, autenticación, cuenta, guiones, categorías, ayuda, privacidad | RF-AUT-01–06, RF-GUI-01–10, RF-UX-01–03 | 🟡 **Código completo; falta verificarlo contra Supabase** |
| 2 | Teleprompter y control de lectura | RF-TEL-01–12, RF-CTL-01–05 | ⏳ Pendiente |
| 3 | Grabación, revisión, descarga y ayuda de permisos | RF-GRA-01–11, RF-UX-04 | ⏳ Pendiente |
| 4 | Pulido de UX, responsive, accesibilidad | RNF-INT-* | ⏳ Pendiente |

## 2. Entorno verificado

| Herramienta | Versión |
|---|---|
| Sistema operativo | Windows 11 Pro |
| Node.js / npm | 26.13.1 / 11.20.0 |
| Git | 2.56.1 |
| Dependencias | Fijadas en `package.json` (versiones exactas en producción) y `package-lock.json` |

## 3. Resultados de la verificación local (iteraciones 0 y 1)

Ejecutado el 2026-12-12 en la máquina de desarrollo:

| Verificación | Comando | Resultado |
|---|---|---|
| Tipos (RNF-MAN-01) | `npm run typecheck` | ✅ 0 errores |
| Lint (RNF-MAN-02) | `npm run lint` | ✅ 0 problemas. Se comprobó que las reglas `no-explicit-any` y `react/no-danger` están activas |
| Formato | `prettier --check` | ✅ |
| Pruebas unitarias | `npm test` | ✅ 6 archivos, **50 pruebas aprobadas** (validaciones, importación de .txt, utilidades de texto, traducción de errores) |
| Compilación de producción | `npm run build` | ✅ 16 rutas + proxy |
| Funcionamiento contra Supabase | — | ❌ **No ejecutado**: falta el proyecto de Supabase (lo crea el responsable del proyecto) |

> Las pruebas de RLS, E2E y de integración con Supabase **no se han ejecutado**. No se declaran aprobados los RF de la iteración 1 hasta ejecutarlas.

## 4. Desviaciones respecto al diseño y decisiones de implementación

| N.° | Tema | Diseño | Implementación | Motivo |
|---|---|---|---|---|
| DV-01 | Creación del proyecto | `create-next-app` | Configuración manual equivalente | El generador no respondió en más de 3 min; la configuración manual permite fijar versiones exactas |
| DV-02 | ESLint | 10.17.0 | 10.17.0, con un aviso de npm de *peer dependency* forzada en plugins de `eslint-config-next` | Se verificó que el lint se ejecuta y aplica las reglas. Si aparece algún fallo, se vuelve a ESLint 9 (hoy marcado como obsoleto) |
| DV-03 | Componentes shadcn/ui | Generados por la CLI | Escritos a mano siguiendo el código fuente de shadcn/ui (Button, Input, Textarea, Label, Alert, Card, AlertDialog) sobre `radix-ui` | Evitar la CLI interactiva; mismo resultado y misma licencia (MIT) |
| DV-04 | Aviso de cambios sin guardar | `ConfirmDialog` | Los clics en enlaces internos usan `window.confirm` (diálogo nativo) | La interceptación del clic debe ser síncrona; un diálogo de React no puede bloquear la navegación. El cierre de pestaña usa `beforeunload` |
| DV-05 | Contraseña | RN-14 (mínimo 8) | Además, un **máximo de 72** caracteres | Límite de bcrypt, el algoritmo de hash de Supabase Auth |
| DV-06 | Tipos de la base de datos | Generados por la CLI de Supabase | Escritos a mano a partir de la migración | El proyecto de Supabase aún no existe; se regenerarán cuando exista |
| DV-07 | Página `/ayuda` | Compatibilidad y permisos | Versión inicial (primeros pasos y privacidad) | La tabla de compatibilidad se completará con datos verificados en la iteración 3 |
| DV-08 | `/guiones/[id]/leer` y `/grabar` | Teleprompter y grabación | **Páginas provisionales** que indican "en desarrollo" | Se implementan en las iteraciones 2 y 3 |

## 5. Pendiente del responsable del proyecto (bloquea la verificación de la iteración 1)

1. Crear **2 proyectos de Supabase** (DEV/TEST y PROD) y aplicar la migración (README, sección «Configurar Supabase»).
2. Crear una cuenta en **Brevo**, verificar un remitente y configurar el SMTP en Supabase.
3. Crear `.env.local` (copiando `.env.example`) con las claves del proyecto **DEV/TEST**. **No compartir las claves en el chat.**
4. ~~Decidir la visibilidad del repositorio~~ → **Público** (decidido el 2026-12-12). Ventajas: GitHub Actions sin límite de minutos y portafolio. Consecuencia: el código y la documentación son visibles para cualquiera; por eso es crítico que ningún secreto llegue al historial (RNF-SEG-05).

## 6. Control de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 2026-12-12 | Iteraciones 0 y 1 (código) |
