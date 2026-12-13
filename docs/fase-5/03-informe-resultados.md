# Informe de resultados de pruebas — Fase 5

| Campo | Valor |
|---|---|
| Fase | 5 — Pruebas (verificación y validación) |
| Versión | 0.2 (aprobada el 2026-12-12; actualizada en la Fase 6) |
| Fecha | 2026-12-12 |
| Documentos relacionados | [Plan y casos de prueba](01-plan-pruebas.md) · [Guía de pruebas manuales](02-guia-pruebas-manuales.md) · [Registro de implementación](../fase-4/01-registro-implementacion.md) · [Matriz de trazabilidad](../fase-2/06-matriz-trazabilidad.md) |
| Rama | `feat/fase-5` (sobre `feat/iteracion-4`) |

Este informe recoge **solo pruebas ejecutadas** y su resultado real. Lo que no se ha ejecutado figura como **Pendiente**, con el motivo y cuándo se hará. No se declara la aplicación terminada: quedan pruebas USR, las que dependen de producción (Fase 6) y un requisito de rendimiento no cumplido (DF-15).

## 1. Entorno de ejecución

| Elemento | Valor |
|---|---|
| Equipo | Escritorio de referencia del plan (i5-1135G7, 15,7 GB, Iris Xe, 1920×1080, Windows 11 Pro 10.0.26300) |
| Navegadores | Chrome 158.0.8127.109 y Edge 159.0.4402.55, controlados por Playwright 1.66 |
| Cámara y micrófono | Simulados por Chrome/Edge (`--use-fake-device-for-media-stream`) |
| Base de datos | Supabase DEV/TEST (D-13). Cada prueba E2E crea un usuario temporal confirmado y lo elimina al terminar (`tests/e2e/fixtures.ts`) |
| Servidor | `next dev` para las funcionales; `next build` + `next start` (escuchando solo en 127.0.0.1) para las mediciones |
| Latencia equipo → Supabase | ≈ 0,23 s por petición HTTPS (media de 5, `curl` a `/auth/v1/health`) |

## 2. Resumen

| Resultado | Casos |
|---|---|
| ✅ Superada | 58 |
| ⚠️ Superada en parte (el resto, pendiente) | 10 |
| ❌ No superada | 1 (CP-69) |
| ⏳ Pendiente (USR o Fase 6) | 7 |
| **Total del plan** | **76** |

| Suite | Resultado |
|---|---|
| Unitarias (`npm test`) | 129/129 (10 archivos) |
| Cobertura de líneas (módulos de lógica) | 88,34 % (273/309) |
| RLS (`npm run test:rls`) | 11/11 |
| E2E Chrome: `auth`, `scripts`, `teleprompter`, `recording`, `reliability-security` | 6 + 8 + 6 + 5 + 3, todas superadas (las de grabación con reintento, OB-02); en la v0.2, +2 de `auth` (enlaces de correo) |
| E2E Chrome: `a11y-responsive`, `keyboard` (repetidas tras mover rutas) | 9/9 |
| E2E Edge: las 5 suites funcionales | 28/28 (1 superada en el reintento, OB-05) |
| Mediciones (`perf.spec.ts`, `PERF=1`) | CP-67, CP-70 y CP-71 dentro del objetivo; CP-69 fuera (DF-15) |
| Comprobaciones estáticas | `tsc`, ESLint y Prettier sin errores |

## 3. Resultado por caso

Métodos: UN unitaria · RLS · E2E · MED medición · INS inspección · MAN manual en el navegador · USR a cargo del responsable.

### 3.1 Autenticación y cuenta

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-01 | ⚠️ En parte | Enlace de confirmación (`auth.spec.ts`, «CP-01 (enlace)»): con el mismo `token_hash` que lleva la plantilla, la cuenta se activa, entra en «Mis guiones» y el enlace no se puede reutilizar; sin confirmar no se puede entrar. Falta la entrega del correo por Brevo (Guía §8) |
| CP-02 | ✅ | `auth.spec.ts` |
| CP-03 | ✅ | `auth.spec.ts` |
| CP-04 | ✅ | `auth.spec.ts` |
| CP-05 | ✅ | `auth.spec.ts` |
| CP-06 | ⚠️ En parte | Enlace de recuperación (`auth.spec.ts`, «CP-06 (enlace)»): lleva a «Nueva contraseña»; se entra con la nueva y la anterior se rechaza. Falta la entrega del correo por Brevo (Guía §8) |
| CP-07 | ✅ | `auth.spec.ts`; además, `/guiones/<id>/leer` sin sesión responde 307 a `/iniciar-sesion?next=…` tras mover la ruta |
| CP-08 | ✅ | `auth.spec.ts`: palabra incorrecta rechazada; con «ELIMINAR» se borra, no quedan filas y no se puede entrar |

### 3.2 Guiones y categorías

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-10 | ✅ | `scripts.spec.ts` (incluye doble clic en «Guardar»: un solo guion, DF-14) + unitarias de esquemas |
| CP-11, CP-13 | ✅ | `scripts.spec.ts` (tras corregir DF-09) |
| CP-12 | ✅ | `scripts.spec.ts` (tras corregir DF-08) |
| CP-14, CP-15 | ✅ | `scripts.spec.ts` |
| CP-16 | ✅ | `scripts.spec.ts` |
| CP-17 | ✅ | `scripts.spec.ts` |
| CP-18 | ✅ | `scripts.spec.ts` (portapapeles con HTML y texto plano) |
| CP-19 | ✅ | `scripts.spec.ts` |

### 3.3 Teleprompter

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-20 | ✅ | `teleprompter.spec.ts` (sin cabecera de la app, DF-10) |
| CP-21 a CP-24 | ✅ | `teleprompter.spec.ts` + `scroll-engine.test.ts` |
| CP-25, CP-26, CP-27, CP-29 | ✅ | `teleprompter.spec.ts` + unitarias de preferencias y contraste |
| CP-28 | ⏳ Pendiente (USR) | Guía §4 |
| CP-30 | ✅ | `teleprompter.spec.ts` |
| CP-31 | ✅ | `teleprompter.spec.ts` |
| CP-32, CP-33 | ✅ | `teleprompter.spec.ts` + `keyboard`/atajos unitarias |

### 3.4 Grabación

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-40 | ✅ | `recording.spec.ts`: 0 llamadas a `getUserMedia` y 0 `MediaRecorder` hasta «Activar cámara»; activar no inicia la grabación |
| CP-41 | ✅ | Vista previa en < 3 s y `muted` (Chrome; Edge en 5/5 repeticiones, OB-05) |
| CP-42 | ✅ | Indicador «GRABANDO mm:ss»; el archivo decodifica imagen y audio |
| CP-43 | ✅ | 2,5 s de pausa no cuentan: duración del video entre 3 y 5,5 s para ≈ 4 s grabados |
| CP-44 | ✅ | El texto avanza al grabar, se para al pausar y al detener; Espacio pausa solo el texto |
| CP-45 | ✅ | Reproductor con `controls` |
| CP-46 | ✅ | Descarga `lectura_AAAA-MM-DD_HH-mm.mp4` de > 10 kB (tras corregir DF-12) |
| CP-47 | ✅ | Formato visible antes de grabar; `/ayuda#compatibilidad` |
| CP-48 | ✅ | Todas las pistas en `ended` tras desactivar, descartar y salir |
| CP-49 | ⏳ Pendiente (USR, cámara real) | Guía §3 |
| CP-50 | ✅ | Aviso al salir (diálogo del navegador), confirmación en «Grabar de nuevo» y «Descartar» |
| CP-51 | ⚠️ En parte | UN (`mapMediaError`) ✅; MAN permiso denegado ✅ (iteración 3); cámara ocupada real pendiente (Guía §3) |
| CP-52 | ✅ | Error simulado de `MediaRecorder`: sin datos → aviso y vuelta a la vista previa; con datos → aviso y revisión de lo grabado (tras corregir DF-11). 8/8 repeticiones |
| CP-53 | ⚠️ En parte | E2E: «Cámara activa» visible con la cámara activa; «GRABANDO mm:ss» sobre el color `--recording`. En pantalla completa, pendiente (Guía §4) |

### 3.5 Usabilidad, compatibilidad y rendimiento

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-60 | ✅ | `a11y-responsive.spec.ts` (5 anchos) |
| CP-61 | ✅ | axe sin infracciones graves ni críticas (2 temas), `keyboard.spec.ts` |
| CP-62 | ⏳ Pendiente (USR, 5 personas) | Guía §7 |
| CP-63 | ⏳ Pendiente (USR) | Guía §6 (en la iteración 4 se revisaron capturas, sin inspección formal) |
| CP-64 | ✅ | INS: búsqueda de textos en inglés en `src` sin hallazgos; `<html lang="es">` |
| CP-65 | ✅ | E2E de guiones y categorías comprueban «Guardando…/Guardado», «Eliminando…/Se eliminó…» |
| CP-66 | ⚠️ En parte | Chrome ✅ y Edge ✅ (28/28); Firefox, Safari y Chrome Android pendientes (Guía §2) |
| CP-67 | ⚠️ En parte | Escritorio: 60 fps de media, fotograma máx. 33 ms, 0 bloqueos > 100 ms (60 s, Chrome sin ventana). Móvil pendiente (Guía §5) |
| CP-68 | ⏳ Pendiente (Fase 6) | LCP en producción |
| CP-69 | ❌ No superada | Ver §4, DF-15 |
| CP-70 | ⚠️ En parte | Escritorio: 30 min continuos → MP4 de 30:01 (93,7 MB), se reproduce al final; montón JS estable (7–14 MB). Móvil pendiente |
| CP-71 | ✅ | 150 000 caracteres: carga en 1,03 s; 60 fps, 0 bloqueos > 100 ms |

### 3.6 Fiabilidad, seguridad y mantenibilidad

| Caso | Resultado | Evidencia |
|---|---|---|
| CP-80 | ✅ | `reliability-security.spec.ts` (tras corregir DF-13): sin red → aviso de conexión, el texto se conserva, «Cambios sin guardar»; al volver la red, reintento guardado. Ejecutar con `--workers=1` (OB-04) |
| CP-81 | ✅ | Ejecutada al inicio de la Fase 6: compilación de producción con `NEXT_PUBLIC_SUPABASE_URL` hacia un puerto que rechaza conexiones. Las páginas públicas cargan (≤ 0,6 s), las protegidas redirigen a iniciar sesión, el inicio de sesión muestra «No pudimos conectar con el servidor…» en 0,2 s y no hay errores de JavaScript. No se probó un servidor que acepte la conexión y no responda |
| CP-82 | ✅ | Ruta y guion inexistentes: pantalla en español con enlace de vuelta, sin trazas. Error no controlado: se vio «Algo salió mal» + «Reintentar», sin trazas, al reproducir DF-13 |
| CP-83 | ✅ | RLS 11/11 |
| CP-84 | ✅ | RLS (restricciones de la base) + unitarias de esquemas |
| CP-85 | ✅ | E2E: `<script>`, `<img onerror>` y `onmouseover` en guion y categoría no se ejecutan en 4 pantallas; se ven como texto. INS: sin `dangerouslySetInnerHTML` ni `innerHTML` en `src` |
| CP-86 | ✅ | Los valores reales de la clave secreta y de la contraseña de pruebas no aparecen en `.next/static`, en los archivos versionados ni en el historial de Git; `.env*.local` ignorados; `.env.example` solo con marcadores (`TU-PROYECTO`, `xxx`) |
| CP-87 | ⚠️ En parte | Cookie `sb-…-auth-token`: `SameSite=Lax`, `Path=/`. `Secure` se comprobará con HTTPS (Fase 6). OB-03 |
| CP-88 | ✅ | E2E: ninguna petición con cuerpo durante grabar, reproducir y descargar. INS: el esquema solo tiene `categories` y `scripts` (texto); no se usa Storage |
| CP-89 | ✅ | `next start`: CSP con nonce y `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (cámara y micrófono solo `self`), HSTS; sin `X-Powered-By` |
| CP-90 | ⏳ Pendiente (Fase 6) | HTTPS en producción |
| CP-91 | ⚠️ En parte | `npm audit` en CI superado en `75dd15b`; se repite en el CI de esta rama |
| CP-92 | ⏳ Pendiente | Se documentan los límites del panel de Supabase al configurar Brevo (Fase 6), porque cambian con SMTP propio |
| CP-93 | ✅ | `strict: true`; `no-explicit-any` como error; sin `any` en `src` ni `tests` |
| CP-94 | ✅ | 88,34 % de líneas. `src/lib` queda en 36 % (funciones de una línea y `env.ts`); no bloquea el criterio global |
| CP-95 | ✅ | Páginas y componentes solo usan `getCurrentUser` y la sesión de Auth; las consultas a tablas están en `repository.ts`/`actions.ts` |
| CP-96 | ⚠️ En parte | El CI hace instalación limpia (`npm ci`) y compila en cada envío; la instalación siguiendo el README en Vercel se valida en la Fase 6 |
| CP-97 | ✅ | Una migración (`20261212000000_initial_schema.sql`) con las 2 tablas y RLS activada en ambas |

## 4. Mediciones de rendimiento

Ejecutadas con `PERF=1 E2E_BASE_URL=http://127.0.0.1:3100 E2E_CHANNEL=chrome npx playwright test tests/e2e/perf.spec.ts --workers=1` sobre `next start`.

| Caso | Métrica | Medido | Objetivo | Resultado |
|---|---|---|---|---|
| CP-67 | FPS medios (60 s) / bloqueos > 100 ms | 60 / 0 | ≥ 55 / 0 | ✅ |
| CP-71 | Carga del guion de 150 000 caracteres | 1 031 ms | ≤ 2 000 ms | ✅ |
| CP-69 | Crear (p50 / p95 / máx.) | 1 524 / **3 061** / 3 105 ms | p95 ≤ 2 000 | ❌ |
| CP-69 | Editar | 962 / 1 000 / 1 495 ms | p95 ≤ 2 000 | ✅ |
| CP-69 | Eliminar | 1 563 / **2 579** / 4 734 ms | p95 ≤ 2 000 | ❌ |
| CP-69 | Listar | 629 / 721 / 1 731 ms | p95 ≤ 2 000 | ✅ |
| CP-70 | Grabación de 30 min | 30:01, 93,7 MB, reproducible al final | ≥ 30 min reproducible | ✅ |

Notas:

- CP-67 se midió con Chrome sin ventana (Playwright); la tasa real con ventana y GPU puede diferir. Se repetirá en el móvil (Guía §5).
- CP-69 mide desde el clic hasta que la pantalla muestra el resultado: «Crear» incluye abrir la página del guion nuevo y «Eliminar» incluye volver a cargar la lista. Cada una encadena varias peticiones a Supabase (≈ 0,23 s cada una desde este equipo).

## 5. Defectos encontrados en la Fase 5

Numeración continua con el [registro de la Fase 4](../fase-4/01-registro-implementacion.md) (DF-01 a DF-07).

| ID | Severidad | Defecto | Causa | Corrección | Estado |
|---|---|---|---|---|---|
| DF-08 | Media | Al eliminar el último guion no aparecía el mensaje «Se eliminó…» | La página cambiaba a la tarjeta de lista vacía y desmontaba la lista con su mensaje | `ScriptList` se muestra siempre y recibe el estado vacío como `empty` | ✅ Corregido; CP-12 |
| DF-09 | Media | Al crear un guion nunca se veía «Guardado» | Tras crear se navegaba a la página nueva, que empezaba sin estado | Se navega con `?guardado=1`; el editor empieza en «Guardado» y limpia la URL | ✅ Corregido; CP-11 |
| DF-10 | Alta (accesibilidad) | En el teleprompter y la grabación, la cabecera de la app quedaba debajo de la capa a pantalla completa: el teclado y los lectores de pantalla llegaban a enlaces tapados (WCAG 2.4.11) | Las dos pantallas estaban en el grupo de rutas `(app)`, con cabecera | Se movieron a un grupo `(lectura)` sin cabecera, que también verifica la sesión en el servidor (ADR-07) | ✅ Corregido; CP-20, CP-61 |
| DF-11 | Alta (RNF-FIA-02) | Si `MediaRecorder` fallaba con datos, se pasaba a la revisión sin avisar; sin datos, el grabador no se detenía | `onError` llamaba a `finish` sin marca de fallo y no paraba el grabador | Estado `interrupted` con el aviso `REC_FAILED` en la revisión; se detiene el grabador en ambos casos | ✅ Corregido; CP-52 |
| DF-12 | Alta | Al pulsar «Descargar» aparecía el aviso «el video se perderá si sales», y al cancelarlo no se descargaba | El aviso de salida interceptaba todos los enlaces, incluido el enlace `blob:` de descarga | El aviso ignora enlaces con `download` y los que no son `http(s)` | ✅ Corregido; CP-46 |
| DF-13 | Alta (RNF-FIA-01) | Sin red, «Guardar» mostraba la pantalla «Algo salió mal» y se perdía el texto escrito | La llamada a la Server Action lanzaba una excepción que llegaba al límite de errores | `callAction` convierte el fallo de red en el error de conexión; se usa en guiones y categorías | ✅ Corregido; CP-80 + `call-action.test.ts` |
| DF-14 | Media | Guardar dos veces seguidas un guion nuevo creaba dos guiones | Tras crear, el editor volvía a «Guardado» antes de abrir la página nueva y el siguiente «Guardar» volvía a crear | El editor se queda en «Guardando…» (botón desactivado) hasta abrir la página del guion | ✅ Corregido; CP-10 y CP-69 |
| DF-15 | Media (RNF-REN-03) | Crear y eliminar superan 2 s en el percentil 95 (3,06 s y 2,58 s) | Varias peticiones encadenadas a Supabase por operación, medidas desde un equipo lejano a la región de Supabase | Pendiente: medir en Vercel (Fase 6), en la misma región que Supabase; si sigue fuera, reducir peticiones (p. ej., no volver a pedir el usuario en cada paso) | ❌ Abierto |
| DF-16 | Baja (trazabilidad) | La columna «Código (F4)» de la matriz estaba vacía para RF-AUT, RF-GUI y RF-UX-03 | No se completó en la iteración 1 | Completada en esta fase | ✅ Corregido |

## 6. Observaciones

| ID | Observación | Estado |
|---|---|---|
| OB-02 | (De la Fase 4) La cámara simulada de Chrome desaparece a veces tras grabar. En esta fase las pruebas de grabación necesitaron reintento en algunas ejecuciones | Abierta: comprobar con cámara real (Guía §3) |
| OB-03 | La cookie de sesión no es `HttpOnly`: la biblioteca `@supabase/ssr` la crea así por diseño, para que el cliente del navegador pueda leer la sesión. La CSP con nonce limita el riesgo de lectura por scripts inyectados (CP-85) | Aceptada; revisar `Secure` en la Fase 6 |
| OB-04 | CP-80 falla si varios navegadores cortan la red a la vez (la emulación de Chrome deja colgado el reintento). Solo con `--workers=1` es fiable. Con un navegador, el reintento funcionó 8/8 | Aceptada (limitación de la herramienta) |
| OB-05 | En Edge, la primera activación de la cámara simulada tardó 7,0 s; las 5 repeticiones siguientes, < 3 s | Abierta: comprobar con cámara real |
| OB-01 | (De la Fase 4) `updated_at` cambia al eliminar una categoría | Abierta |

## 7. Cambios en el código durante la Fase 5

- Correcciones DF-08 a DF-14 (ver §5).
- Nuevo `src/lib/call-action.ts` y su prueba unitaria.
- Rutas `leer` y `grabar` movidas a `src/app/(lectura)/`; `load-script.ts` movido a `src/features/scripts/`.
- Pruebas nuevas: `tests/e2e/fixtures.ts` (cuentas temporales), `auth`, `scripts`, `teleprompter`, `recording`, `reliability-security` y `perf` (`*.spec.ts`).
- `playwright.config.ts` carga también `.env.test.local`.

## 8. Conclusión de V&V

- **Verificación:** todas las pruebas automatizables (CP-81 incluida, desde la versión 0.2) se superan tras corregir 7 defectos de la aplicación (DF-08 a DF-14). Queda abierto **DF-15** (RNF-REN-03) para medirlo en producción.
- **Validación:** pendiente. Faltan las pruebas USR (otros navegadores, móvil, cámara real, usabilidad con 5 personas) y las que dependen de producción (correo, HTTPS, LCP).
- **Criterio de salida del plan:** **no se cumple todavía**. Hay un caso no superado y pruebas pendientes. Lo que falta se cierra en la Fase 6 y con la guía manual.

## 9. Control de cambios

| Versión | Fecha | Cambios |
|---|---|---|
| 0.1 | 2026-12-12 | Primera versión |
| 0.2 | 2026-12-12 | Fase 6: CP-81 ejecutada; enlaces de CP-01 y CP-06 verificados con `token_hash` (plantillas de `supabase/templates`) |
