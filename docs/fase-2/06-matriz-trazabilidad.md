# Matriz de Trazabilidad de Requisitos — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [ERS](01-ERS.md) |

Esta matriz es un **documento vivo**. Las columnas Diseño, Código y Prueba se completan en las Fases 3, 4 y 5. Un "—" indica que esa columna todavía no corresponde.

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
| RF-AUT-06 | Protección de datos personales (prompt, Sección 5; Ley 29733) | D-09 aprobada |
| RF-TEL-12 | Arquitectura preliminar aprobada en la Fase 1 (preferencias en localStorage) | Fase 1 aprobada |
| RF-GRA-10, RF-GRA-11 | Consentimiento (prompt, Sección 5) y RN-11 (videos solo locales, aprobado en la Fase 1) | Fase 1 aprobada |

## 2. Trazabilidad hacia adelante: requisitos funcionales

| RF | Prior. | HU | CU | Diseño (F3) | Código (F4) | Prueba (F5) |
|---|---|---|---|---|---|---|
| RF-AUT-01 | E | HU-01 | CU-01 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-AUT-02 | E | HU-02 | CU-02 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-AUT-03 | E | HU-02 | CU-03 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-AUT-04 | I | HU-03 | CU-04 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-AUT-05 | E | HU-02 | CU-02 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-AUT-06 | I | HU-04 | CU-05 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-01 | E | HU-05 | CU-06 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-02 | E | HU-07 | CU-08 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-03 | E | HU-08 | CU-09 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-04 | E | HU-05, HU-07 | CU-06, CU-08 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-05 | E | HU-09 | CU-10 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-06 | E | HU-09 | CU-10 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-07 | E | HU-10 | CU-11 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-08 | E | HU-10 | CU-06, CU-08, CU-10 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-09 | E | HU-05 | CU-06 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-GUI-10 | I | HU-06 | CU-07 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-TEL-01 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `teleprompter-stage.tsx` | Manual F4 §3.4 |
| RF-TEL-02 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` | `scroll-engine.test.ts` + manual |
| RF-TEL-03 | E | HU-12 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts`, `use-teleprompter.ts` | `scroll-engine.test.ts` + manual |
| RF-TEL-04 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` | `scroll-engine.test.ts` + manual |
| RF-TEL-05 | E | HU-11 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` | `scroll-engine.test.ts` + manual |
| RF-TEL-06 | E | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `preferences.ts`, `use-teleprompter.ts` | `scroll-engine.test.ts`, `teleprompter-prefs.test.ts` + manual |
| RF-TEL-07 | E | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `preferences.ts` | `teleprompter-prefs.test.ts` |
| RF-TEL-08 | E | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `contrast.ts`, `reader-controls.tsx` | `teleprompter-prefs.test.ts` + manual |
| RF-TEL-09 | E | HU-14 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `teleprompter-stage.tsx` | Manual F4 §3.4 |
| RF-TEL-10 | E | HU-15 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `use-fullscreen.ts` | **No verificado** (F4 §3.4) |
| RF-TEL-11 | E | HU-15 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `teleprompter-stage.tsx` | Manual F4 §3.4 |
| RF-TEL-12 | I | HU-13 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `preferences.ts` | `teleprompter-prefs.test.ts` + manual |
| RF-CTL-01 | E | HU-16 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts` (formatElapsed) | `scroll-engine.test.ts` + manual |
| RF-CTL-02 | E | HU-16 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts`, `reader-controls.tsx` | `scroll-engine.test.ts` + manual |
| RF-CTL-03 | E | HU-17 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `scroll-engine.ts`, `teleprompter-stage.tsx` | `scroll-engine.test.ts` + manual |
| RF-CTL-04 | E | HU-18 | CU-12, CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `keyboard.ts`, `teleprompter.tsx` | `teleprompter-prefs.test.ts` + manual |
| RF-CTL-05 | I | HU-18 | CU-12 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `shortcuts-dialog.tsx` | Manual F4 §3.4 |
| RF-GRA-01 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `media-access.ts`, `use-recording.ts` | `recording.test.ts` + manual (con cámara simulada) |
| RF-GRA-02 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx` (CameraPreview) | Manual (cámara simulada) |
| RF-GRA-03 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recorder.ts`, `use-recording.ts` | `recording.test.ts` + manual |
| RF-GRA-04 | I | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recorder.ts` (pausa sin contar la duración) | `recording.test.ts` + manual |
| RF-GRA-05 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx`, `teleprompter-stage.tsx` (`translucent`) | Manual |
| RF-GRA-06 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `use-recording.ts` (RecordingSync), `recording.tsx` | Manual |
| RF-GRA-07 | E | HU-21 | CU-14 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx` (revisión) | Manual |
| RF-GRA-08 | E | HU-21 | CU-14 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `file-name.ts`, `recording.tsx` | `recording.test.ts` + manual |
| RF-GRA-09 | E | HU-20 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `mime.ts`, `browser-check.tsx`, página de ayuda | `recording.test.ts` + manual (solo Chromium) |
| RF-GRA-10 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `media-access.ts` (`stopStream`), `use-recording.ts` | `recording.test.ts` + manual |
| RF-GRA-11 | E | HU-21 | CU-13, CU-14 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `recording.tsx` (`useUnsavedGuard`, `ConfirmDialog`) | Manual |
| RF-UX-01 | E | HU-22 | Transversal | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `theme-toggle.tsx` | `a11y-responsive.spec.ts` (los dos temas) |
| RF-UX-02 | E | HU-23 | Transversal | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `app-header.tsx` | Manual + `a11y-responsive.spec.ts` (menú plegado a 360 px) |
| RF-UX-03 | E | HU-23 | Transversal | [F3-03 §8](../fase-3/03-diseno-detallado.md) | — | — |
| RF-UX-04 | E | HU-19 | CU-13 | [F3-03 §8](../fase-3/03-diseno-detallado.md) | `permission-help.tsx`, `media-access.ts` (`mapMediaError`), página de ayuda | `recording.test.ts` + manual (permiso denegado) |

**Comprobación de cobertura:** 48 de 48 RF tienen al menos una HU y un CU (o están marcados como transversales). Las 23 HU y los 14 CU se refieren a algún RF.

## 3. Trazabilidad de los requisitos no funcionales

| RNF | Característica ISO/IEC 25010:2023 | Verif. | RF / RN relacionados | Diseño (F3) | Prueba (F5) |
|---|---|---|---|---|---|
| RNF-REN-01 | Eficiencia de desempeño | A | RF-TEL-02 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | — |
| RNF-REN-02 | Eficiencia de desempeño | A | — | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | — |
| RNF-REN-03 | Eficiencia de desempeño | A | RF-GUI-01 a 05 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | — |
| RNF-REN-04 | Eficiencia de desempeño | P | RF-GRA-03 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | — |
| RNF-REN-05 | Eficiencia de desempeño | A | RN-03, RF-TEL-01 | F3-03 §3 (ScrollEngine), ADR-04, ADR-05 | — |
| RNF-COM-01 | Compatibilidad | P | Todos | F3-01 ADR-05, F3-03 §6.4 | — |
| RNF-COM-02 | Compatibilidad | P | RF-GRA-03, RF-GRA-09 | F3-01 ADR-05, F3-03 §6.4 | `recording.test.ts` (orden de formatos) + manual en Chromium; otros navegadores pendientes |
| RNF-COM-03 | Compatibilidad | P | RF-UX-04 | F3-01 ADR-05, F3-03 §6.4 | Manual: permiso denegado en Chromium ([registro F4 §3.5](../fase-4/01-registro-implementacion.md)); otros navegadores pendientes |
| RNF-INT-01 | Capacidad de interacción | P | Todos | F3-05 prototipos, F3-03 §6.6 | `a11y-responsive.spec.ts` (sin desbordamiento a 360, 740, 768, 1024 y 1280 px, vertical y horizontal) + revisión visual ([registro F4 §3.6](../fase-4/01-registro-implementacion.md)) |
| RNF-INT-02 | Capacidad de interacción | P | HU-05, HU-20, HU-21 | F3-05 prototipos, F3-03 §6.6 | — |
| RNF-INT-03 | Capacidad de interacción | I | Todos | F3-05 prototipos, F3-03 §6.6 | — |
| RNF-INT-04 | Capacidad de interacción | A, P | Todos | F3-05 prototipos, F3-03 §6.6 | `a11y-responsive.spec.ts` (axe, 2 temas) y `keyboard.spec.ts` (foco visible) ([registro F4 §3.6](../fase-4/01-registro-implementacion.md)) |
| RNF-INT-05 | Capacidad de interacción | I | RF-GUI-03, RF-GUI-07, RF-AUT-06, RF-GRA-11 | F3-05 prototipos, F3-03 §6.6 | Manual: confirmación al eliminar guion y categoría y al descartar grabación. Eliminar cuenta: diálogo en el código, sin ejecutar ([registro F4 §3.6](../fase-4/01-registro-implementacion.md)) |
| RNF-INT-06 | Capacidad de interacción | I | Todos (D-04) | F3-05 prototipos, F3-03 §6.6 | — |
| RNF-INT-07 | Capacidad de interacción | I | Todos | F3-05 prototipos, F3-03 §6.6 | Manual: estado en curso y resultado en guiones, categorías y formularios ([registro F4 §3.6](../fase-4/01-registro-implementacion.md)) |
| RNF-FIA-01 | Fiabilidad | P | RF-GUI-04 | F3-03 §4.1, §5.2, §6.6 | — |
| RNF-FIA-02 | Fiabilidad | P | RF-GRA-03 | F3-03 §4.1, §5.2, §6.6 | — |
| RNF-FIA-03 | Fiabilidad | P | RF-AUT-*, RF-GUI-* | F3-03 §4.1, §5.2, §6.6 | — |
| RNF-FIA-04 | Fiabilidad | P | Todos | F3-03 §4.1, §5.2, §6.6 | — |
| RNF-SEG-01 | Seguridad | I, A | — | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-02 | Seguridad | P, I | RN-01, RF-GUI-* | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-03 | Seguridad | P, I | RN-02 a RN-05 | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-04 | Seguridad | P, I | RF-GUI-01, 02, 07 | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-05 | Seguridad | I | — | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-06 | Seguridad | P, I | RF-AUT-02, 03, 05 | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-07 | Seguridad | A | RN-11, RF-GRA-* | F3-04 seguridad, F3-02 §2 (RLS) | Manual: ninguna petición de red envía el video ([registro F4 §3.5](../fase-4/01-registro-implementacion.md)) |
| RNF-SEG-08 | Seguridad | I, A | — | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-09 | Seguridad | A | — | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-10 | Seguridad | I | RF-AUT-01, 02, 04 | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-SEG-11 | Seguridad | I | RF-AUT-01, RF-AUT-06 | F3-04 seguridad, F3-02 §2 (RLS) | — |
| RNF-MAN-01 | Mantenibilidad | I | — | F3-03 §1, §7 | — |
| RNF-MAN-02 | Mantenibilidad | I | — | F3-03 §1, §7 | — |
| RNF-MAN-03 | Mantenibilidad | A | RF-TEL-02, RF-GRA-08, RF-GRA-09 | F3-03 §1, §7 | — |
| RNF-MAN-04 | Mantenibilidad | I | — | F3-03 §1, §7 | — |
| RNF-MAN-05 | Mantenibilidad | I | — | F3-03 §1, §7 | — |
| RNF-FLE-01 | Flexibilidad | D | — | F3-01 ADR-08, F3-04 §5 | — |
| RNF-FLE-02 | Flexibilidad | I | — | F3-01 ADR-08, F3-04 §5 | — |
| RNF-FLE-03 | Flexibilidad | I | RN-01 | F3-01 ADR-08, F3-04 §5 | — |
| RNF-PRO-01 | Protección | P | RN-12, RF-GRA-01, RF-GRA-10 | F3-04 A-08, F3-03 §5.2 | Manual: indicadores de cámara y grabación ([registro F4 §3.5](../fase-4/01-registro-implementacion.md)) |
| RNF-PRO-02 | Protección | I, P | RF-GRA-03 | F3-04 A-08, F3-03 §5.2 | Manual ([registro F4 §3.5](../fase-4/01-registro-implementacion.md)); `MediaRecorder.start` solo en `startRecording`, llamado desde «Grabar» |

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
