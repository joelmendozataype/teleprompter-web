# Matriz de Trazabilidad de Requisitos — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [ERS](01-ERS.md) |

Esta matriz es un **documento vivo**. Las columnas Diseño, Código y Prueba se completan en las Fases 3, 4 y 5. Un "—" indica que esa columna todavía no corresponde. En «Prueba (F5)»: ✅ superada, ⚠️ superada en parte, ❌ no superada, ⏳ pendiente (detalle en el informe de resultados de la Fase 5).

---

## 1. Trazabilidad hacia atrás: funcionalidades del prompt → requisitos

Comprueba que **cada funcionalidad pedida tiene al menos un requisito** y que no hay requisitos sin un origen justificado.

| Módulo del prompt | Funcionalidad pedida | Requisito(s) | Estado |
|---|---|---|---|
| M1 | Crear guiones | RF-GUI-01 | ✅ Cubierta |
| M1 | Editar guiones | RF-GUI-02 | ✅ |
| M1 | Eliminar guiones | RF-GUI-03 | ✅ |
| M1 | Guardar textos | RF-GUI-04 | ✅ |
| M1 | Consultar guiones anteriores | RF-GUI-05, RF-GUI-06 | ✅ |
| M1 | Organizar por categorías | RF-GUI-07, RF-GUI-08 | ✅ |
| M1 | Importar o pegar contenido | RF-GUI-09 (pegar), RF-GUI-10 (.txt, D-03) | ✅ Importación limitada a .txt por D-03 |
| M2 | Mostrar el texto de lectura | RF-TEL-01 | ✅ |
| M2 | Desplazamiento vertical automático | RF-TEL-02 | ✅ |
| M2 | Controlar la velocidad | RF-TEL-03 | ✅ |
| M2 | Pausar y reanudar | RF-TEL-04 | ✅ |
| M2 | Reiniciar la lectura | RF-TEL-05 | ✅ |
| M2 | Tamaño de fuente | RF-TEL-06 | ✅ |
| M2 | Interlineado | RF-TEL-07 | ✅ |
| M2 | Colores del texto y del fondo | RF-TEL-08 | ✅ |
| M2 | Modo espejo horizontal | RF-TEL-09 | ✅ |
| M2 | Pantalla completa | RF-TEL-10 | ✅ |
| M2 | Resaltar el texto que se lee | RF-TEL-11 | ✅ Como guía de lectura (resaltado palabra por palabra → versión 1.1, depende de M5) |
| M3 | Acceder a la cámara | RF-GRA-01 | ✅ |
| M3 | Acceder al micrófono con autorización | RF-GRA-01, RNF-PRO-02 | ✅ |
| M3 | Vista previa de la cámara | RF-GRA-02 | ✅ |
| M3 | Iniciar y detener grabaciones | RF-GRA-03 | ✅ |
| M3 | Pausar y reanudar cuando sea posible | RF-GRA-04 | ✅ |
| M3 | Ver el guion durante la grabación | RF-GRA-05 | ✅ |
| M3 | Sincronizar la lectura con la grabación | RF-GRA-06 | ✅ |
| M3 | Reproducir el video | RF-GRA-07 | ✅ |
| M3 | Descargar el archivo | RF-GRA-08 | ✅ |
| M3 | Informar los formatos compatibles | RF-GRA-09, RNF-COM-02 | ✅ |
| M4 | Ajustar la velocidad manualmente | RF-TEL-03 | ✅ Compartido con M2 |
| M4 | Configurar el tamaño del texto | RF-TEL-06 | ✅ Compartido con M2 |
| M4 | Tiempo transcurrido | RF-CTL-01 | ✅ |
| M4 | Progreso de lectura | RF-CTL-02 | ✅ |
| M4 | Desplazamiento manual | RF-CTL-03 | ✅ |
| M4 | Controles de teclado | RF-CTL-04, RF-CTL-05 | ✅ |
| M5 | Reconocer palabras / ubicar la posición / ajustar el desplazamiento / activar y desactivar | — | ⏸️ **Diferida a la versión 1.1 (D-02, aprobada)** |
| M6 | Diseño moderno y profesional | RNF-INT-03 | ✅ |
| M6 | Interfaz intuitiva | RNF-INT-02 | ✅ |
| M6 | Diseño responsive | RNF-INT-01 | ✅ |
| M6 | Compatibilidad con computadoras, tabletas y celulares | RNF-INT-01, RNF-COM-01 | ✅ |
| M6 | Modo claro y oscuro | RF-UX-01 | ✅ |
| M6 | Navegación sencilla | RF-UX-02 | ✅ |
| M6 | Mensajes de error comprensibles | RF-UX-03 | ✅ |
| M6 | Indicaciones para conceder permisos | RF-UX-04 | ✅ |
| Sección 5 | Seguridad (validación, credenciales, acceso, datos personales, BD, sesiones, HTTPS, permisos, vulnerabilidades web, archivos) | RNF-SEG-01 a 11, RNF-PRO-01 y 02, RF-GRA-10 | ✅ |

**Requisitos que no salen directamente de una funcionalidad del prompt (con su justificación):**

| Requisito | Justificación | Aprobación |
|---|---|---|
| RF-AUT-01 a 05 | Derivados de D-01 (Supabase + Auth) | D-01 y D-07 aprobadas |
| RF-AUT-06 | Protección de datos personales (prompt, Sección 5; Ley 29733) | CP-08 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-12 | Arquitectura preliminar aprobada en la Fase 1 (preferencias en localStorage) | CP-30 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-10, RF-GRA-11 | Consentimiento (prompt, Sección 5) y RN-11 (videos solo locales, aprobado en la Fase 1) | Fase 1 aprobada |

## 2. Trazabilidad hacia adelante: requisitos funcionales

| RF | Prior. | HU | CU | Diseño (F3) | Código (F4) | Prueba (F5) |
|---|---|---|---|---|---|---|
| RF-AUT-01 | E | HU-01 | CU-01 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `sign-up-form.tsx`, `auth/actions.ts`, `auth/schemas.ts` | CP-01 ⚠️, CP-02 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-AUT-02 | E | HU-02 | CU-02 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `sign-in-form.tsx`, `auth/actions.ts` | CP-03 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-AUT-03 | E | HU-02 | CU-03 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `auth/actions.ts` (`signOut`), `cuenta/page.tsx` | CP-04 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-AUT-04 | I | HU-03 | CU-04 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `reset-request-form.tsx`, `update-password-form.tsx`, `app/auth/confirm/route.ts` | CP-05 ✅, CP-06 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-AUT-05 | E | HU-02 | CU-02 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `src/proxy.ts`, `lib/supabase/proxy.ts`, `(app)/layout.tsx`, `(lectura)/layout.tsx` | CP-07 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-AUT-06 | I | HU-04 | CU-05 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `account/actions.ts`, `delete-account-form.tsx` | CP-08 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-01 | E | HU-05 | CU-06 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-editor.tsx`, `scripts/actions.ts`, `scripts/schemas.ts`, `scripts/repository.ts` | CP-10 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-02 | E | HU-07 | CU-08 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-editor.tsx`, `scripts/actions.ts` | CP-11 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-03 | E | HU-08 | CU-09 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-list.tsx`, `scripts/actions.ts` | CP-12 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-04 | E | HU-05, HU-07 | CU-06, CU-08 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-editor.tsx`, `use-unsaved-guard.ts` | CP-13 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-05 | E | HU-09 | CU-10 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-list.tsx`, `scripts/repository.ts` | CP-14 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-06 | E | HU-09 | CU-10 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-list.tsx`, `guiones/[id]/page.tsx` | CP-15 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-07 | E | HU-10 | CU-11 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `category-manager.tsx`, `categories/actions.ts`, `categories/schemas.ts` | CP-16 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-08 | E | HU-10 | CU-06, CU-08, CU-10 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `category-filter.tsx`, `script-editor.tsx` | CP-17 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-09 | E | HU-05 | CU-06 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `script-editor.tsx` (`<textarea>`: el navegador pega solo texto plano) | CP-18 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GUI-10 | I | HU-06 | CU-07 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `txt-importer.ts`, `script-editor.tsx` | CP-19 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-01 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `teleprompter-stage.tsx` | CP-20 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-02 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` | CP-21 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-03 | E | HU-12 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts`, `use-teleprompter.ts` | CP-22 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-04 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` | CP-23 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-05 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` | CP-24 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-06 | E | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `preferences.ts`, `use-teleprompter.ts` | CP-25 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-07 | E | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `preferences.ts` | CP-25 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-08 | E | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `contrast.ts`, `reader-controls.tsx` | CP-26 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-09 | E | HU-14 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `teleprompter-stage.tsx` | CP-27 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-10 | E | HU-15 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `use-fullscreen.ts` | CP-28 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-11 | E | HU-15 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `teleprompter-stage.tsx` | CP-29 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-TEL-12 | I | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `preferences.ts` | CP-30 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-CTL-01 | E | HU-16 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` (formatElapsed) | CP-23 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-CTL-02 | E | HU-16 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts`, `reader-controls.tsx` | CP-21 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-CTL-03 | E | HU-17 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts`, `teleprompter-stage.tsx` | CP-31 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-CTL-04 | E | HU-18 | CU-12, CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `keyboard.ts`, `teleprompter.tsx` | CP-32 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-CTL-05 | I | HU-18 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `shortcuts-dialog.tsx` | CP-33 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-01 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `media-access.ts`, `use-recording.ts` | CP-40 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-02 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx` (CameraPreview) | CP-41 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-03 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recorder.ts`, `use-recording.ts` | CP-42 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-04 | I | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recorder.ts` (pausa sin contar la duración) | CP-43 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-05 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx`, `teleprompter-stage.tsx` (`translucent`) | CP-44 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-06 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `use-recording.ts` (RecordingSync), `recording.tsx` | CP-44 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-07 | E | HU-21 | CU-14 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx` (revisión) | CP-45 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-08 | E | HU-21 | CU-14 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `file-name.ts`, `recording.tsx` | CP-46 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-09 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `mime.ts`, `browser-check.tsx`, página de ayuda | CP-47 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-10 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `media-access.ts` (`stopStream`), `use-recording.ts` | CP-48 ✅, CP-49 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-GRA-11 | E | HU-21 | CU-13, CU-14 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx` (`useUnsavedGuard`, `ConfirmDialog`) | CP-50 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-UX-01 | E | HU-22 | Transversal | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `theme-toggle.tsx` | CP-61 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-UX-02 | E | HU-23 | Transversal | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `app-header.tsx` | CP-60 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-UX-03 | E | HU-23 | Transversal | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` | CP-82 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RF-UX-04 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `permission-help.tsx`, `media-access.ts` (`mapMediaError`), página de ayuda | CP-51 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |

**Comprobación de cobertura:** 48 de 48 RF tienen al menos una HU y un CU (o están marcados como transversales). Las 23 HU y los 14 CU se refieren a algún RF.

## 3. Trazabilidad de los requisitos no funcionales

| RNF | Característica ISO/IEC 25010:2023 | Verif. | RF / RN relacionados | Diseño (F3) | Prueba (F5) |
|---|---|---|---|---|---|
| RNF-REN-01 | Eficiencia de desempeño | A | RF-TEL-02 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | CP-67 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-REN-02 | Eficiencia de desempeño | A | — | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | CP-68 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-REN-03 | Eficiencia de desempeño | A | RF-GUI-01 a 05 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | CP-69 ❌ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-REN-04 | Eficiencia de desempeño | P | RF-GRA-03 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | CP-70 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-REN-05 | Eficiencia de desempeño | A | RN-03, RF-TEL-01 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | CP-71 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-COM-01 | Compatibilidad | P | Todos | F3-01 ADR-05, F3-03 §6.4 | CP-66 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-COM-02 | Compatibilidad | P | RF-GRA-03, RF-GRA-09 | F3-01 ADR-05, F3-03 §6.4 | CP-47 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-COM-03 | Compatibilidad | P | RF-UX-04 | F3-01 ADR-05, F3-03 §6.4 | CP-51 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-01 | Capacidad de interacción | P | Todos | F3-05 prototipos, F3-03 §6.6 | CP-60 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-02 | Capacidad de interacción | P | HU-05, HU-20, HU-21 | F3-05 prototipos, F3-03 §6.6 | CP-62 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-03 | Capacidad de interacción | I | Todos | F3-05 prototipos, F3-03 §6.6 | CP-63 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-04 | Capacidad de interacción | A, P | Todos | F3-05 prototipos, F3-03 §6.6 | CP-61 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-05 | Capacidad de interacción | I | RF-GUI-03, RF-GUI-07, RF-AUT-06, RF-GRA-11 | F3-05 prototipos, F3-03 §6.6 | CP-12 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-06 | Capacidad de interacción | I | Todos (D-04) | F3-05 prototipos, F3-03 §6.6 | CP-64 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-INT-07 | Capacidad de interacción | I | Todos | F3-05 prototipos, F3-03 §6.6 | CP-65 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FIA-01 | Fiabilidad | P | RF-GUI-04 | F3-03 §4.1, §5.2, §6.6 | CP-80 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FIA-02 | Fiabilidad | P | RF-GRA-03 | F3-03 §4.1, §5.2, §6.6 | CP-52 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FIA-03 | Fiabilidad | P | RF-AUT-*, RF-GUI-* | F3-03 §4.1, §5.2, §6.6 | CP-81 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FIA-04 | Fiabilidad | P | Todos | F3-03 §4.1, §5.2, §6.6 | CP-82 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-01 | Seguridad | I, A | — | F3-04 seguridad, F3-02 §2 (RLS) | CP-90 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-02 | Seguridad | P, I | RN-01, RF-GUI-* | F3-04 seguridad, F3-02 §2 (RLS) | CP-83 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-03 | Seguridad | P, I | RN-02 a RN-05 | F3-04 seguridad, F3-02 §2 (RLS) | CP-84 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-04 | Seguridad | P, I | RF-GUI-01, 02, 07 | F3-04 seguridad, F3-02 §2 (RLS) | CP-85 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-05 | Seguridad | I | — | F3-04 seguridad, F3-02 §2 (RLS) | CP-86 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-06 | Seguridad | P, I | RF-AUT-02, 03, 05 | F3-04 seguridad, F3-02 §2 (RLS) | CP-04 ✅, CP-07 ✅, CP-87 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-07 | Seguridad | A | RN-11, RF-GRA-* | F3-04 seguridad, F3-02 §2 (RLS) | CP-88 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-08 | Seguridad | I, A | — | F3-04 seguridad, F3-02 §2 (RLS) | CP-89 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-09 | Seguridad | A | — | F3-04 seguridad, F3-02 §2 (RLS) | CP-91 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-10 | Seguridad | I | RF-AUT-01, 02, 04 | F3-04 seguridad, F3-02 §2 (RLS) | CP-92 ⏳ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-SEG-11 | Seguridad | I | RF-AUT-01, RF-AUT-06 | F3-04 seguridad, F3-02 §2 (RLS) | CP-88 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-MAN-01 | Mantenibilidad | I | — | F3-03 §1, §7 | CP-93 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-MAN-02 | Mantenibilidad | I | — | F3-03 §1, §7 | CP-93 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-MAN-03 | Mantenibilidad | A | RF-TEL-02, RF-GRA-08, RF-GRA-09 | F3-03 §1, §7 | CP-94 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-MAN-04 | Mantenibilidad | I | — | F3-03 §1, §7 | CP-95 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-MAN-05 | Mantenibilidad | I | — | F3-03 §1, §7 | CP-95 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FLE-01 | Flexibilidad | D | — | F3-01 ADR-08, F3-04 §5 | CP-96 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FLE-02 | Flexibilidad | I | — | F3-01 ADR-08, F3-04 §5 | CP-86 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-FLE-03 | Flexibilidad | I | RN-01 | F3-01 ADR-08, F3-04 §5 | CP-97 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-PRO-01 | Protección | P | RN-12, RF-GRA-01, RF-GRA-10 | F3-04 A-08, F3-03 §5.2 | CP-53 ⚠️ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |
| RNF-PRO-02 | Protección | I, P | RF-GRA-03 | F3-04 A-08, F3-03 §5.2 | CP-40 ✅ ([F5-03 §3](../fase-5/03-informe-resultados.md)) |

## 4. Trazabilidad de riesgos (Fase 1) → requisitos

| Riesgo | Requisitos que lo mitigan |
|---|---|
| RG-01 Formatos de grabación incompatibles | RF-GRA-09, RNF-COM-02 |
| RG-02 MediaRecorder en iOS/Safari | RNF-COM-01, RNF-FIA-02 |
| RG-03 Permisos denegados | RF-UX-04, RF-GRA-01, RNF-COM-03 |
| RG-04 Supabase pausado | RNF-FIA-03 |
| RG-05 Desplazamiento entrecortado | RNF-REN-01 |
| RG-06 Memoria en grabaciones largas | RNF-REN-04, RNF-FIA-02 |
| RG-09 Exposición de claves | RNF-SEG-05 |
| RG-10 Crecimiento del alcance | Sección 1 de esta matriz (origen de cada requisito) |
