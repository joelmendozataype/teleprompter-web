# Plan y casos de prueba — Fase 5

| Campo | Valor |
|---|---|
| Fase | 5 — Pruebas (verificación y validación) |
| Versión | 1.1 (borrador para revisión) |
| Fecha | 2026-12-12 |
| Entradas | ERS y catálogos de la Fase 2, diseño de la Fase 3, código de la Fase 4 (iteraciones 1–4, aprobada) |
| Salidas | Resultados ([03-informe-resultados.md](03-informe-resultados.md)) y guía de pruebas manuales ([02-guia-pruebas-manuales.md](02-guia-pruebas-manuales.md)) |

## 1. Objetivo y alcance

Comprobar que cada requisito aprobado (48 RF y 40 RNF) tiene al menos un caso de prueba **ejecutado**, con su resultado registrado. Un caso que no se haya podido ejecutar queda como **No ejecutado** o **Bloqueado**, con el motivo; nunca se marca como aprobado.

Fuera de alcance: M5 (reconocimiento de voz, fuera del MVP) y las pruebas de aceptación en producción (Fase 6, en Vercel).

## 2. Niveles y métodos

| Clave | Método | Herramienta | Quién lo ejecuta |
|---|---|---|---|
| UN | Prueba unitaria | Vitest | Automático (CI) |
| RLS | Prueba de aislamiento contra Supabase DEV/TEST | Vitest + cliente de Supabase | Automático (local) |
| E2E | Prueba de extremo a extremo en el navegador | Playwright (+ axe-core) | Automático (local) |
| MED | Medición con un script | Playwright / Node | Automático (local) |
| INS | Inspección (código, configuración, cabeceras, repositorio) | grep, curl, Git | Desarrollador |
| MAN | Prueba manual en el navegador | Panel del navegador o Chrome | Desarrollador |
| USR | Prueba manual con dispositivos, navegadores o personas que solo tiene el responsable del proyecto | Guía de la Sección 6 | Responsable del proyecto |

## 3. Entornos

| Entorno | Detalle |
|---|---|
| Base de datos | Supabase DEV/TEST (`teleprompter-dev`, D-13). Nunca el proyecto de producción |
| Aplicación | `next dev` para pruebas funcionales; **`next build` + `next start`** para las mediciones de rendimiento (RNF-REN), para no medir el modo de desarrollo |
| Usuario de prueba | Creado con `scripts/create-test-user.mjs` (credenciales en `.env.test.local`, ignorado por Git). Para eliminar cuenta se crea un usuario desechable |
| Escritorio de referencia (RNF-REN) | Intel Core i5-1135G7 (4 núcleos / 8 hilos), 15,7 GB de RAM, Intel Iris Xe, pantalla 1920×1080 a 60 Hz, Windows 11 Pro 10.0.26300, Chrome 158.0.8127.109 |
| Móvil de referencia (RNF-REN) | Android de gama media con Chrome estable: **lo define el responsable** (modelo, RAM, versión de Android y de Chrome) al ejecutar la guía |
| Navegadores disponibles en el equipo | Chrome 158 y Edge (instalados). Firefox y Safari **no** están en este equipo: sus casos son USR |
| Cámara | Automático: cámara y micrófono simulados de Chrome (`--use-fake-device-for-media-stream`). Cámara real: USR |
| Correo | Los flujos que envían correo necesitan el SMTP propio (D-10, Brevo), aún no configurado: casos **Bloqueados** hasta entonces |

## 4. Criterios

**Entrada:** Fase 4 aprobada; CI en verde; base DEV/TEST migrada.

**Suspensión:** caída de Supabase o de la red durante una ejecución (se repite la ejecución y se registra).

**Salida (H5, «Pruebas aprobadas»):**
1. Todos los casos esenciales (prioridad E del requisito) están ejecutados y aprobados, o tienen un defecto abierto aceptado expresamente por el responsable.
2. No hay defectos abiertos de severidad alta.
3. Los casos USR y Bloqueados tienen fecha o condición para ejecutarse (por ejemplo, en la Fase 6 tras configurar el SMTP).

**Severidad de defectos:** Alta (impide una función esencial o expone datos), Media (la función tiene un error con alternativa), Baja (estética o de texto).

## 5. Casos de prueba

Formato: **CP-xx** · requisito · lo que se comprueba (resumen del criterio de aceptación) · método.

### 5.1 Autenticación y cuenta (M1/M6)

| Caso | Requisito | Comprobación | Método |
|---|---|---|---|
| CP-01 | RF-AUT-01 (1) | Registro con datos válidos: se crea la cuenta y se informa del correo de confirmación | USR (bloqueado: SMTP) |
| CP-02 | RF-AUT-01 (2) | Registro con formato inválido o contraseña débil: error específico, no se crea | E2E |
| CP-03 | RF-AUT-02 | Inicio de sesión correcto lleva a «Mis guiones»; incorrecto muestra el mensaje genérico | E2E |
| CP-04 | RF-AUT-03, RNF-SEG-06 (2) | Cerrar sesión vuelve al inicio y una ruta protegida redirige a iniciar sesión | E2E |
| CP-05 | RF-AUT-04 (1) | Recuperar contraseña: mismo mensaje exista o no el correo | E2E |
| CP-06 | RF-AUT-04 (2)(3) | El enlace del correo permite crear una contraseña nueva y entrar con ella | USR (bloqueado: SMTP) |
| CP-07 | RF-AUT-05, RNF-SEG-06 (3) | Cada ruta protegida sin sesión redirige a iniciar sesión y, tras entrar, vuelve a la ruta pedida | E2E |
| CP-08 | RF-AUT-06 | Eliminar cuenta (usuario desechable): pide la palabra clave; después no quedan filas y no se puede entrar | E2E + RLS |

### 5.2 Guiones y categorías (M1)

| Caso | Requisito | Comprobación | Método |
|---|---|---|---|
| CP-10 | RF-GUI-01 | Crear con datos válidos; título vacío, contenido vacío o > 150 000 caracteres muestran error junto al campo | E2E + UN |
| CP-11 | RF-GUI-02 | Editar título, contenido y categoría; los cambios se ven al reabrir | E2E |
| CP-12 | RF-GUI-03, RNF-INT-05 | Eliminar: diálogo con el título; cancelar no cambia nada; confirmar lo elimina | E2E |
| CP-13 | RF-GUI-04 | Guardar con botón y con Ctrl+S; estados del indicador; aviso al salir con cambios | E2E |
| CP-14 | RF-GUI-05 | Orden por última modificación; estado vacío con «Crear guion» | E2E |
| CP-15 | RF-GUI-06 | Desde cada guion, un clic al editor, al teleprompter y a la grabación | E2E |
| CP-16 | RF-GUI-07 | Crear, renombrar y eliminar categorías; duplicados rechazados sin distinguir mayúsculas; aviso del número de guiones | E2E |
| CP-17 | RF-GUI-08 | Asignar 0 o 1 categoría; filtros por categoría, «Sin categoría» y «Todas» | E2E |
| CP-18 | RF-GUI-09 | Pegar HTML con formato: se inserta texto plano con saltos de línea | E2E |
| CP-19 | RF-GUI-10 | Importar `.txt` válido (título = nombre del archivo); rechazar otra extensión, > 1 MB o contenido inválido | E2E |

### 5.3 Teleprompter y control de lectura (M2/M4)

| Caso | Requisito | Comprobación | Método |
|---|---|---|---|
| CP-20 | RF-TEL-01 | Texto completo con saltos de línea, sin la navegación de la app | E2E |
| CP-21 | RF-TEL-02, RF-CTL-02 | Desplazamiento continuo; se detiene solo al final; 100 % al llegar a la guía | UN + E2E |
| CP-22 | RF-TEL-03 | Niveles 1–10 antes y durante la lectura; nivel visible | UN + E2E |
| CP-23 | RF-TEL-04, RF-CTL-01 | Pausar detiene texto y reloj; reanudar sigue desde ahí | UN + E2E |
| CP-24 | RF-TEL-05 | Reiniciar: posición y tiempo a 0, estado pausado | UN + E2E |
| CP-25 | RF-TEL-06, RF-TEL-07 | Fuente 24–120 px e interlineado 1,0–3,0, al instante | UN + E2E |
| CP-26 | RF-TEL-08 | 4 combinaciones ≥ 7:1; advertencia con contraste < 4,5:1 | UN + E2E |
| CP-27 | RF-TEL-09 | Espejo invierte solo el texto | E2E |
| CP-28 | RF-TEL-10 | Pantalla completa con botón, F y Esc; sin Fullscreen API se oculta el botón | USR (el panel de pruebas no admite pantalla completa) |
| CP-29 | RF-TEL-11 | Guía fija con texto atenuado; activar y desactivar | E2E |
| CP-30 | RF-TEL-12 | Preferencias recuperadas al volver a abrir | UN + E2E |
| CP-31 | RF-CTL-03 | Desplazamiento manual (rueda, barra) en pausa y en marcha | E2E |
| CP-32 | RF-CTL-04 | Cada atajo hace su acción; no actúan dentro de un campo de texto | UN + E2E |
| CP-33 | RF-CTL-05 | Ayuda de atajos con botón y «?», se cierra con Esc | E2E |

### 5.4 Grabación (M3)

| Caso | Requisito | Comprobación | Método |
|---|---|---|---|
| CP-40 | RF-GRA-01, RNF-PRO-02 | No se pide permiso al entrar; solo tras «Activar cámara» | E2E |
| CP-41 | RF-GRA-02 | Vista previa en < 3 s y silenciada | E2E |
| CP-42 | RF-GRA-03 | Grabar muestra el indicador rojo con duración; Detener lleva a revisión; el archivo tiene imagen y sonido | E2E |
| CP-43 | RF-GRA-04 | Pausar y reanudar; el video final no incluye la pausa | E2E |
| CP-44 | RF-GRA-05, RF-GRA-06 | Guion legible al grabar; sincronización con grabar, pausar y detener; Espacio pausa solo el texto | E2E |
| CP-45 | RF-GRA-07 | Reproductor con controles | E2E |
| CP-46 | RF-GRA-08 | Descarga con el nombre `<titulo>_<AAAA-MM-DD_HH-mm>.<ext>` | E2E + UN |
| CP-47 | RF-GRA-09, RNF-COM-02 | Formato visible antes de grabar; página de compatibilidad | E2E |
| CP-48 | RF-GRA-10 | Las pistas se detienen al desactivar, descartar y salir | E2E |
| CP-49 | RF-GRA-10 (indicador del sistema) | El indicador de cámara del navegador o del sistema se apaga | USR (cámara real) |
| CP-50 | RF-GRA-11 | Confirmación al salir, grabar de nuevo y descartar sin descargar; aviso de que el video no se guarda en un servidor | E2E |
| CP-51 | RF-UX-04, RNF-COM-03 | Mensajes e instrucciones para permiso denegado, sin dispositivo, en uso y contexto no seguro | UN + MAN + USR (cámara ocupada real) |
| CP-52 | RNF-FIA-02 | Error de MediaRecorder: se detiene, avisa y deja revisar lo grabado si hubo fragmentos | E2E (error simulado) |
| CP-53 | RNF-PRO-01 | Con la cámara activa se ve «Cámara activa»; al grabar, el indicador rojo con la duración está siempre visible (también en pantalla completa) | E2E + USR (pantalla completa) |

### 5.5 Usabilidad, compatibilidad y rendimiento

| Caso | Requisito | Comprobación | Método |
|---|---|---|---|
| CP-60 | RNF-INT-01, RF-UX-02 | Sin desbordamiento a 360, 740, 768, 1024 y 1280 px; menú plegado < 768 px | E2E (`a11y-responsive.spec.ts`) |
| CP-61 | RNF-INT-04, RF-UX-01 | axe sin infracciones graves ni críticas en los dos temas; foco visible; tema del sistema y elección recordada | E2E |
| CP-62 | RNF-INT-02 | Prueba con 5 personas: crear un guion; grabar y descargar un video, ≤ 5 min por tarea | USR |
| CP-63 | RNF-INT-03 | Inspección de coherencia visual | INS + USR |
| CP-64 | RNF-INT-06 | No hay textos visibles en otro idioma | INS (búsqueda en el código) |
| CP-65 | RNF-INT-07 | Indicador en curso y resultado en las operaciones | MAN |
| CP-66 | RNF-COM-01 | Pruebas esenciales en Chrome y Edge (este equipo); Firefox, Safari (macOS e iOS) y Chrome Android | E2E (Chrome, Edge) + USR |
| CP-67 | RNF-REN-01 | 60 s de desplazamiento: media ≥ 55 fps en el escritorio y ≥ 30 fps en el móvil, sin bloqueos > 100 ms | MED (escritorio) + USR (móvil) |
| CP-68 | RNF-REN-02 | LCP ≤ 2,5 s en «Mis guiones» y «Teleprompter» (Lighthouse móvil, en producción) | Fase 6 (en producción) |
| CP-69 | RNF-REN-03 | Crear, editar, eliminar y listar ≤ 2 s en el percentil 95 (20 mediciones cada una) | MED |
| CP-70 | RNF-REN-04 | Grabación continua de 30 min en el escritorio (10 min en el móvil) que se reproduce entera | MED (escritorio, cámara simulada) + USR (móvil) |
| CP-71 | RNF-REN-05 | Guion de 150 000 caracteres carga en ≤ 2 s y cumple RNF-REN-01 | MED |

### 5.6 Fiabilidad, seguridad y mantenibilidad

| Caso | Requisito | Comprobación | Método |
|---|---|---|---|
| CP-80 | RNF-FIA-01 | Sin red al guardar: el texto sigue, hay error y se puede reintentar | E2E (red cortada en el navegador) |
| CP-81 | RNF-FIA-03 | Supabase no responde: mensaje comprensible, la interfaz no falla | MAN (URL de Supabase no accesible en un servidor de prueba) |
| CP-82 | RNF-FIA-04, RF-UX-03 | Error no controlado y ruta inexistente: pantalla de error con vuelta al inicio; sin trazas ni inglés | INS + MAN |
| CP-83 | RNF-SEG-02 | RLS en todas las tablas; el usuario B no lee, modifica ni elimina datos de A | RLS (`tests/rls`) |
| CP-84 | RNF-SEG-03 | Entradas inválidas rechazadas saltándose la interfaz (API de Supabase directa) y por restricciones de la base | RLS + UN |
| CP-85 | RNF-SEG-04 | `<script>` e `<img onerror>` en guion y categoría se muestran como texto; no hay `dangerouslySetInnerHTML` | E2E + INS |
| CP-86 | RNF-SEG-05, RNF-FLE-02 | La clave secreta no está en el paquete del navegador ni en el historial de Git; `.env*` ignorado; `.env.example` sin valores | INS |
| CP-87 | RNF-SEG-06 (1) | Cookies de sesión con `SameSite` (y `Secure` en HTTPS) | INS (local) + Fase 6 (HTTPS) |
| CP-88 | RNF-SEG-07, RNF-SEG-11 | Ninguna subida de multimedia durante grabar, reproducir y descargar; solo se guarda el correo | E2E (red) + INS (esquema) |
| CP-89 | RNF-SEG-08 | Cabeceras CSP, nosniff, Referrer-Policy, Permissions-Policy y `frame-ancestors` | INS (curl) |
| CP-90 | RNF-SEG-01 | HTTP → HTTPS y HSTS | Fase 6 (en producción) |
| CP-91 | RNF-SEG-09 | `npm audit --omit=dev` sin altas ni críticas | INS (CI) |
| CP-92 | RNF-SEG-10 | Límites de Supabase Auth documentados | INS (panel de Supabase) |
| CP-93 | RNF-MAN-01, 02 | `strict`, sin `any` explícito; ESLint y Prettier en CI | INS (CI) |
| CP-94 | RNF-MAN-03 | Cobertura de líneas ≥ 70 % en los módulos de lógica | UN (cobertura) |
| CP-95 | RNF-MAN-04, 05 | Estructura por módulos; la UI no accede a la base salvo por la capa de datos; README completo | INS |
| CP-96 | RNF-FLE-01 | Instalación limpia siguiendo el README (`npm ci`, compilar, ejecutar) | INS (clon nuevo) + Fase 6 (despliegue) |
| CP-97 | RNF-FLE-03 | Esquema, RLS y cambios en migraciones SQL del repositorio | INS |

## 6. Pruebas a cargo del responsable (USR)

Se detallan, paso a paso, en [02-guia-pruebas-manuales.md](02-guia-pruebas-manuales.md): navegadores y dispositivos que no están en este equipo, cámara real, pantalla completa, móvil de referencia y la prueba de usabilidad con 5 personas.

## 7. Control de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-12-12 | Primera versión |
| 1.1 | 2026-12-12 | Añadido CP-53 (RNF-PRO-01 no tenía caso de prueba; se detectó al completar la matriz de trazabilidad) |
