# Registro de Implementación — Fase 4

| Campo | Valor |
|---|---|
| Fase | 4 — Implementación y construcción |
| Versión | 0.5 (en curso) |
| Fecha | 2026-12-12 |
| Entradas | Fase 3 v1.0 (aprobada) |

## 1. Plan de iteraciones

| Iteración | Alcance | RF | Estado |
|---|---|---|---|
| 0 | Entorno, repositorio, herramientas, CI | — | ✅ Completada |
| 1 | Base, autenticación, cuenta, guiones, categorías, ayuda, privacidad | RF-AUT-01–06, RF-GUI-01–10, RF-UX-01–03 | 🟡 Verificada contra Supabase DEV salvo los flujos que dependen del correo (§3.2) |
| 2 | Teleprompter y control de lectura | RF-TEL-01–12, RF-CTL-01–05 | 🟡 Implementada y verificada, salvo la pantalla completa (RF-TEL-10, §3.4) |
| 3 | Grabación, revisión, descarga y ayuda de permisos | RF-GRA-01–11, RF-UX-04 | 🟡 Implementada; verificada en Chromium con una cámara simulada (§3.5). Falta una cámara real y otros navegadores |
| 4 | Pulido de UX, responsive, accesibilidad | RNF-INT-* | 🟡 Verificada con pruebas automáticas en Chromium (§3.6). RNF-INT-02 necesita la prueba con 5 personas (Fase 5) |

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
| Aislamiento y reglas en la base (RLS) | `npm run test:rls` | ✅ **11 pruebas aprobadas** contra Supabase DEV (ver §3.1) |

### 3.1 Pruebas de RLS (`tests/rls/rls.test.ts`)

Crean dos usuarios temporales, operan como cada uno con la clave publicable y los eliminan al final. Todas aprobadas el 2026-12-12:

- A ve su guion; B no ve guiones ni categorías de A; B no puede modificar, eliminar ni crear a nombre de A; B no puede usar la categoría de A (error 23503); un visitante sin sesión es rechazado (42501). → RN-01, RNF-SEG-02/03
- Nombre de categoría duplicado sin distinguir mayúsculas rechazado (RN-05); al borrar la categoría el guion queda sin categoría (RN-06); título de 151 caracteres rechazado (RN-02); al eliminar el usuario se eliminan sus guiones (RF-AUT-06, en la base).

### 3.2 Prueba manual en el navegador (localhost, Supabase DEV)

Con un usuario de prueba confirmado creado por `scripts/create-test-user.mjs` (credenciales en `.env.test.local`, ignorado por git):

| Caso | Resultado |
|---|---|
| Ruta protegida sin sesión → redirige a `/iniciar-sesion?next=/guiones` | ✅ |
| Contraseña incorrecta → «Correo o contraseña incorrectos.» | ✅ |
| Inicio de sesión → `/guiones` (estado vacío) | ✅ |
| Crear categoría; duplicado «CLASES» rechazado con mensaje | ✅ |
| Crear guion, guardar, asignar categoría; contadores y filtro correctos | ✅ |
| Eliminar categoría con 1 guion: aviso y guion pasa a «Sin categoría» | ✅ (se corrigió el plural del aviso, defecto DF-01) |
| Cerrar sesión → la ruta protegida vuelve a redirigir | ✅ |
| Errores en consola del navegador o del servidor | ✅ Ninguno |

**No probado todavía** (requiere enviar correos reales): registro con confirmación por correo, recuperación de contraseña y eliminación de cuenta desde la interfaz. El correo integrado de Supabase solo entrega a miembros de la organización; se probarán tras configurar Brevo (D-10) o con el correo del responsable.

### 3.3 Defectos y observaciones

| N.° | Descripción | Estado |
|---|---|---|
| DF-01 | Aviso de eliminar categoría decía «Sus 1 guion … quedarán» | ✅ Corregido |
| OB-01 | Al eliminar una categoría, la fecha «editado» de sus guiones se actualiza (el disparador `set_updated_at` se ejecuta con el `SET NULL`) | Abierta: se decidirá si se acepta o se ajusta el disparador |

### 3.4 Iteración 2 — Teleprompter (2026-12-12)

Código en `src/features/teleprompter/` (motor `scroll-engine.ts`, `preferences.ts`, `contrast.ts`, `keyboard.ts`, `use-teleprompter.ts`, `use-fullscreen.ts` y `components/`). Página: `src/app/(app)/guiones/[id]/leer/page.tsx`.

**Pruebas unitarias:** 105 en total (55 nuevas: motor, formato de tiempo, preferencias, contraste WCAG y atajos). Cobertura de `src/features/teleprompter` (lógica): 92,9 % de sentencias. Se comprobó por cálculo que las 4 combinaciones predefinidas tienen contraste ≥ 7:1, como pedía el diseño.

**Prueba manual** (panel del navegador, localhost, guion de 30 párrafos):

| Caso | RF | Resultado |
|---|---|---|
| Vista a pantalla amplia, sin la navegación de la app; saltos de línea respetados | TEL-01 | ✅ |
| Espacio inicia; avance de 137 px en ≈ 4,2 s a nivel 3 / 48 px (esperado 32,4 px/s) | TEL-02, CTL-04 | ✅ |
| Pausa: posición y tiempo quietos 2 s; reanuda desde ahí | TEL-04, CTL-01 | ✅ |
| ↑↑ sube la velocidad a 5; + / − cambian la letra de 4 en 4 px | TEL-03, TEL-06, CTL-04 | ✅ (+, − y ? comprobados con eventos de teclado en la página: la herramienta de prueba no envía esas teclas) |
| M invierte solo el texto; los controles se leen normal | TEL-09 | ✅ |
| → avanza una línea (72 px); Inicio vuelve a 0 y pausa | CTL-03 (D-15), TEL-05 | ✅ |
| ? abre la ayuda de atajos; con la ayuda abierta los atajos no actúan; Esc la cierra | CTL-05 | ✅ |
| Al recargar se recuperan velocidad, letra y espejo | TEL-12 | ✅ |
| Combinación «Amarillo sobre negro»; color personalizado #333333 → advertencia de poco contraste, sin bloquear | TEL-08 | ✅ |
| Rueda del ratón mueve el texto 300 px; barra de progreso mueve la posición | CTL-03 | ✅ |
| Al final: 100 %, la última línea queda en la guía y se detiene solo | TEL-02, CTL-02 | ✅ |
| Guía de lectura: franja fija y texto atenuado fuera de ella | TEL-11 | ✅ |
| Pantalla completa | TEL-10 | ⚠️ **No verificado**: el panel de pruebas no permite la pantalla completa (la petición no tiene efecto). Debe comprobarse en Chrome, Firefox y Safari |
| Errores en consola o servidor | — | ✅ Ninguno |

**No probado todavía:** gesto táctil en un móvil real, ocultación de controles tras 3 s (depende del movimiento del ratón), navegadores distintos de Chromium. Se cubrirán en la Fase 5.

| N.° | Defecto u observación | Estado |
|---|---|---|
| DF-02 | Con pocos fotogramas por segundo (≤ 10, equipos lentos o panel en segundo plano), el límite de 100 ms entre fotogramas hacía que el texto avanzara más lento que la velocidad elegida y que el reloj se atrasara | ✅ Corregido: límite de 1 s, con prueba unitaria a 5 fotogramas por segundo |

### 3.5 Iteración 3 — Grabación (2026-12-12)

Código en `src/features/recording/`: `mime.ts` (formato, ADR-05), `file-name.ts` (nombre del archivo), `media-access.ts` (permisos y errores), `recorder.ts` (MediaRecorder, fragmentos de 1 s, duración sin pausas), `use-recording.ts` (máquina de estados del diseño §5.2) y `components/` (`recording.tsx`, `permission-help.tsx`, `browser-check.tsx`). Página: `src/app/(app)/guiones/[id]/grabar/page.tsx`. Se reutilizan del teleprompter el motor, los controles y los atajos (nuevo `use-shortcuts.ts`).

**Pruebas unitarias:** 127 en total (22 nuevas: orden de formatos, nombre del archivo, restricciones y errores de `getUserMedia`, reintento sin resolución ideal, liberación de pistas, grabador con un MediaRecorder simulado). Cobertura de `src/features/recording` (lógica): 84,6 % de sentencias.

**Prueba manual** (panel del navegador, Chromium, localhost). El panel bloquea la cámara y el micrófono, así que primero se probó el permiso denegado y después se sustituyó `getUserMedia`, solo en la página de prueba, por una fuente simulada (un lienzo animado y un tono de audio). **El MediaRecorder, la vista previa, la revisión y la descarga son los reales del navegador; la cámara no.**

| Caso | RF | Resultado |
|---|---|---|
| Al entrar no se pide la cámara; se explica el uso y se muestra el formato (MP4 en este Chromium) | GRA-01, GRA-09, RN-12 | ✅ |
| Permiso denegado: mensaje, pasos por navegador y «Reintentar» | UX-04 | ✅ |
| Se piden 1280×720, 30 fps, audio con cancelación de eco | GRA-01 | ✅ |
| Vista previa silenciada y en reproducción; indicador de cámara; guion en la mitad superior | GRA-02, GRA-05, PRO-01 | ✅ |
| «Grabar» inicia la grabación y el texto; indicador rojo con duración | GRA-03, GRA-06, PRO-01 | ✅ |
| Pausar: el texto y la duración se detienen; reanudar: siguen | GRA-04, GRA-06 | ✅ |
| Espacio pausa solo el texto; la grabación continúa | GRA-06 | ✅ |
| «Detener»: revisión con video MP4 de 6 s que se reproduce (se decodificaron audio y video) | GRA-03, GRA-07 | ✅ |
| Enlace de descarga local (`blob:`) con nombre `prueba-larga-del-teleprompter_2026-12-12_17-37.mp4` | GRA-08 | ✅ (no se guardó el archivo en disco) |
| Salir sin descargar pide confirmación; «Descartar» sin descargar pide confirmación | GRA-11 | ✅ |
| «Descartar», «Desactivar cámara» y salir de la pantalla detienen las pistas (`readyState = ended`) | GRA-10 | ✅ |
| Ninguna petición de red envía el video (solo GET a la app y una lectura local `blob:`) | SEG-07, RN-11 | ✅ |
| Ayuda: tabla en vivo del navegador y pasos de permisos | GRA-09, UX-04 | ✅ |

**No probado todavía:** cámara y micrófono reales, el indicador del sistema operativo al apagar la cámara, Firefox (WebM), Safari (MP4) y móviles, pantalla completa al grabar, error del grabador a mitad de grabación (`recordingError`). La tabla de compatibilidad por navegador de la ayuda queda pendiente de esas pruebas (Fase 5); no se publican resultados no comprobados.

### 3.6 Iteración 4 — Usabilidad, responsive y accesibilidad (2026-12-12)

**Pruebas E2E nuevas** (`tests/e2e/`, Playwright con el Chrome instalado: `E2E_CHANNEL=chrome`, y el usuario de prueba de `.env.test.local`):

| Prueba | Qué comprueba | RNF | Resultado |
|---|---|---|---|
| `a11y-responsive.spec.ts` | 12 pantallas (5 públicas, 7 de la app) × 2 temas × 5 tamaños (360×740, 740×360, 768×1024, 1024×768, 1280×800): axe-core con WCAG 2.0, 2.1 y 2.2 A/AA, y sin desbordamiento horizontal | INT-01, INT-04 (1)(3) | ✅ 0 infracciones graves o críticas; 0 desbordamientos |
| Ídem, grabación con cámara simulada | Vista previa, grabando y revisión a 360, 740 y 1280 px | INT-01, INT-04 | ✅ |
| `keyboard.spec.ts` | Recorre cada pantalla con Tab (2 temas) y compara cada elemento enfocado con una copia sin foco: el indicador debe cambiar su aspecto | INT-04 (2) | ✅ Todos los elementos muestran el foco. Se comprobó que la prueba falla si se quitan los estilos de foco |

**Revisión visual** (capturas a 360×740 y 740×360, tema oscuro): Mis guiones, editar, categorías, cuenta, teleprompter y grabación. Sin elementos cortados; el menú se pliega a 360 px.

**Comprobación manual** de RNF-INT-07: crear, renombrar y eliminar categoría y eliminar guion muestran «Creando…/Guardando…/Eliminando…» y después el resultado.

| N.° | Defecto u observación | Estado |
|---|---|---|
| DF-03 | Texto blanco sobre el rojo de grabación: contraste 3,94:1 (< 4,5:1). Afectaba al indicador «GRABANDO» y al botón «Grabar» | ✅ Corregido: `--recording` pasa a `oklch(0.56 0.22 27)`, 5,2:1 con blanco y 3,8:1 sobre el fondo oscuro |
| DF-04 | En pantallas estrechas el botón «Atajos» de la grabación no tenía nombre accesible (el texto se ocultaba con `hidden`) | ✅ Corregido: el texto queda solo para lectores de pantalla (`sr-only`) en móvil |
| DF-05 | Eliminar un guion y crear, renombrar o eliminar una categoría no mostraban progreso ni resultado visibles (solo `aria-busy`) | ✅ Corregido: `OperationStatus` con estado en curso y resultado, anunciado a lectores de pantalla |
| DF-06 | Móvil en horizontal: en la grabación el guion ocupaba solo la mitad de un área ya baja (≈ 1 línea) | ✅ Corregido: en pantallas de menos de 500 px de alto ocupa todo el alto |
| DF-07 | Matriz de trazabilidad: en la iteración 3 la columna «Prueba (F5)» de 5 RNF tenía archivos de código en vez de pruebas | ✅ Corregido |
| OB-02 | Con la cámara simulada de Chrome, en ≈ 1 de cada 3 repeticiones la cámara desaparece de la lista de dispositivos del navegador tras una grabación y no vuelve en al menos 20 s; la app muestra correctamente «No se encontró una cámara». No ocurrió en 45 ciclos sin la app. Se probó un reintento a los 500 ms y no ayudó, así que se retiró | Abierta: la prueba se reintenta con un navegador nuevo; comprobar con una cámara real en la Fase 5 |

**No verificado:** RNF-INT-02 (prueba con 5 personas), RNF-INT-03 (inspección de coherencia visual por una persona), navegadores distintos de Chromium y móviles reales, lectores de pantalla reales (NVDA, VoiceOver), eliminar cuenta (se borraría el usuario de prueba).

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
| DV-09 | Permisos de tablas | Solo RLS + `revoke` a `anon` | Se añade `grant select, insert, update, delete … to authenticated` en la migración | El proyecto se creó sin permisos automáticos para tablas nuevas; RLS sigue filtrando las filas |
| DV-10 | Enlace de los correos | Plantilla propia con `token_hash` | `/auth/confirm` acepta además `?code=` (plantilla por defecto, flujo PKCE) | Supabase no permite editar plantillas sin SMTP propio. Limitación: con la plantilla por defecto, el enlace solo funciona en el mismo navegador |
| DV-11 | Montaje del teleprompter | — | Se monta solo en el navegador (`next/dynamic` sin SSR) | Lee las preferencias de `localStorage` al iniciar; así el HTML del servidor y el del cliente no difieren |
| DV-12 | Atajos en la grabación | — | Se reutilizan los del teleprompter; Espacio pausa solo el texto, no la grabación | Cumple RF-GRA-06 (4): pausar el texto sin cortar el video. La grabación se pausa con su botón |
| DV-13 | Compatibilidad en la ayuda | Tabla por navegador | Comprobación en vivo del navegador actual; la tabla por navegador se publicará tras la Fase 5 | Regla de no presentar datos no verificados |
| DV-14 | Navegador de las pruebas E2E | Chromium de Playwright | Opción `E2E_CHANNEL=chrome` para usar el Chrome instalado | Evita descargar otro navegador en el equipo de desarrollo; en CI se puede usar el de Playwright |

## 5. Estado de la configuración externa

1. ✅ Proyecto Supabase **DEV/TEST** `teleprompter-dev` creado (2026-12-12): migración aplicada, contraseña mínima 8 con letras y dígitos, URL del sitio y redirección `http://localhost:3000/**`.
2. ⏳ Proyecto Supabase **PROD**: se crea en la Fase 6.
3. ⏳ **Brevo** (SMTP) y plantillas de correo con `token_hash`: pendiente; necesario para probar los flujos de correo y para producción.
4. ✅ `.env.local` completado (la clave secreta la pegó el responsable; no se compartió en el chat).
5. ~~Decidir la visibilidad del repositorio~~ → **Público** (decidido el 2026-12-12). Ventajas: GitHub Actions sin límite de minutos y portafolio. Consecuencia: el código y la documentación son visibles para cualquiera; por eso es crítico que ningún secreto llegue al historial (RNF-SEG-05).

## 6. Control de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 2026-12-12 | Iteraciones 0 y 1 (código) |
| 0.2 | 2026-12-12 | Verificación contra Supabase DEV: RLS (11 pruebas) y prueba manual; DV-09, DV-10, DF-01, OB-01 |
| 0.3 | 2026-12-12 | Iteración 2 (teleprompter): 55 pruebas unitarias nuevas, prueba manual, DF-02, DV-11 |
| 0.4 | 2026-12-12 | Iteración 3 (grabación): 22 pruebas unitarias nuevas, prueba manual con cámara simulada, DV-12, DV-13 |
| 0.5 | 2026-12-12 | Iteración 4: pruebas E2E de accesibilidad, responsive y teclado; DF-03 a DF-07, OB-02, DV-14 |
