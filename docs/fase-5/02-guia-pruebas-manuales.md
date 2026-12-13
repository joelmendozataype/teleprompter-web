# Guía de pruebas manuales (USR) — Fase 5

| Campo | Valor |
|---|---|
| Fase | 5 — Pruebas (verificación y validación) |
| Versión | 0.1 (borrador para revisión) |
| Fecha | 2026-12-12 |
| Documento padre | [Plan y casos de prueba](01-plan-pruebas.md) |
| Resultados | Se anotan en la tabla de cada sección y se copian al [informe de resultados](03-informe-resultados.md) |

Estas pruebas necesitan algo que no está en el equipo de desarrollo: otros navegadores, un teléfono, una cámara real, pantalla completa real o personas. Ninguna se ha ejecutado todavía; el informe las marca como **Pendiente (USR)** hasta que el responsable las haga y anote el resultado.

## 0. Preparación

1. Arranca la app en el equipo de desarrollo: `npm run dev` (http://localhost:3000).
   - Para el teléfono, la cámara necesita un **contexto seguro** (HTTPS o `localhost`). Con la IP local (`http://192.168.x.x:3000`) el navegador bloquea la cámara: es el comportamiento esperado de CP-51 (contexto no seguro). Las pruebas de grabación en el teléfono se hacen **en la Fase 6**, con la URL HTTPS de Vercel. Las demás (lectura, guiones) pueden hacerse ya con la IP local.
2. Usa la cuenta de pruebas de DEV o crea una con el administrador de Supabase (el registro por correo depende de Brevo, Fase 6).
3. Ten a mano un guion largo (pega 3 o 4 párrafos y repítelos hasta superar una pantalla).
4. Anota en cada tabla: fecha, navegador y versión (menú *Ayuda → Acerca de*), dispositivo y resultado: **Superada**, **No superada** (con qué pasó y una captura) o **No aplicable**.

## 1. Móvil de referencia (CP-67, CP-70, RNF-REN)

Anota el teléfono que vas a usar; será el «móvil de referencia» de los requisitos de rendimiento.

| Dato | Valor |
|---|---|
| Modelo | |
| RAM | |
| Versión de Android | |
| Versión de Chrome | |

## 2. Navegadores y dispositivos (CP-66, RNF-COM-01)

Recorrido esencial, igual en cada navegador:

1. Inicia sesión.
2. Crea un guion, edítalo y guárdalo (debe aparecer «Guardado»).
3. Ábrelo en el teleprompter: Iniciar, subir y bajar velocidad, pausar, reiniciar, modo espejo.
4. Cambia el tema claro/oscuro y recarga: debe recordarse.
5. Grabación (solo con HTTPS o `localhost`): Activar cámara → aceptar el permiso → Grabar 10 s → Detener → reproducir → Descargar. Abre el archivo descargado con el reproductor del sistema: debe tener imagen y sonido.
6. Cierra sesión.

| Navegador / dispositivo | Pasos 1–4 | Paso 5 (formato que mostró) | Observaciones |
|---|---|---|---|
| Firefox (Windows o macOS) | | | |
| Safari (macOS) | | | |
| Safari (iPhone/iPad) — Fase 6 por HTTPS | | | |
| Chrome Android (móvil de referencia) | | | |

## 3. Cámara real (CP-49, CP-51)

En Chrome del equipo de desarrollo, con la webcam real:

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Entra en «Grabar» de un guion | No se enciende la luz de la cámara ni aparece el icono de cámara del navegador | |
| Pulsa «Activar cámara» y acepta | Se enciende la luz y la vista previa aparece en menos de 3 s | |
| Pulsa «Desactivar cámara» | La luz y el icono del navegador se apagan en 1–2 s | |
| Graba, detén y pulsa «Descartar» → confirmar | La luz se apaga | |
| Con la cámara activa, pulsa «Salir» | La luz se apaga | |
| Abre la cámara en otra aplicación (p. ej., la app Cámara de Windows) y luego pulsa «Activar cámara» en la app | Mensaje de cámara en uso con instrucciones (en algunos equipos Windows sí deja compartirla: anótalo) | |
| Bloquea el permiso en el candado de la barra de direcciones y pulsa «Activar cámara» | Mensaje de permiso denegado con los pasos para volver a permitirlo | |
| Graba 2 minutos seguidos | La grabación se reproduce entera con audio sincronizado (OB-02: anota si la cámara «desaparece») | |

## 4. Pantalla completa (CP-28)

En Chrome o Edge del escritorio (el panel de pruebas de Claude no admite pantalla completa):

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Teleprompter → botón de pantalla completa | El texto ocupa toda la pantalla | |
| Tecla F | Entra o sale de pantalla completa | |
| Tecla Esc | Sale de pantalla completa | |
| CP-53: en «Grabar», con la ventana del navegador en pantalla completa (F11), graba 10 s | El indicador rojo «GRABANDO mm:ss» se ve todo el tiempo | |
| En iPhone (Safari, Fase 6) | El botón no aparece si el navegador no tiene la función | |

## 5. Rendimiento en el móvil (CP-67, CP-70)

1. **Fluidez (CP-67):** en Chrome Android, abre el guion largo en el teleprompter, pulsa Iniciar con velocidad 5 y míralo 60 s. El texto debe avanzar sin saltos visibles. Para medirlo: conecta el teléfono por USB, abre `chrome://inspect` en el escritorio → *inspect* → pestaña *Performance* → grabar 60 s → anotar los FPS medios (objetivo ≥ 30) y si hay tareas largas > 100 ms.
2. **Grabación de 10 min (CP-70, Fase 6 por HTTPS):** graba 10 min seguidos y comprueba que el video descargado dura 10 min y se reproduce hasta el final.

| Caso | Resultado medido | Resultado |
|---|---|---|
| CP-67 móvil: FPS medios / bloqueos > 100 ms | | |
| CP-70 móvil: duración del video / reproduce hasta el final | | |

## 6. Coherencia visual (CP-63)

Recorre todas las pantallas en los dos temas y anota cualquier diferencia de estilo: botones de distinto tamaño para la misma acción, colores o tipografías fuera del conjunto, márgenes que no coinciden, textos cortados.

| Pantalla | Observaciones |
|---|---|
| | |

## 7. Prueba de usabilidad con 5 personas (CP-62, RNF-INT-02)

**Participantes:** 5 personas que no hayan usado la app, sin ayuda durante las tareas. Pide su consentimiento para anotar tiempos y comentarios, sin datos personales (usa P1–P5).

**Preparación:** una cuenta de prueba ya iniciada en un equipo con cámara (o el teléfono en la Fase 6). Cronómetro.

**Instrucción que se lee a cada persona:** «Te voy a pedir dos tareas. Hazlas como lo harías tú; no puedo ayudarte. Si te atascas, dilo en voz alta.»

| Tarea | Instrucción | Se cumple si | Límite |
|---|---|---|---|
| T1 | «Crea un guion con este texto y guárdalo» (se le da un texto de 3 líneas) | El guion aparece en «Mis guiones» | 5 min |
| T2 | «Grábate leyendo ese guion y descarga el video» | Hay un archivo de video descargado | 5 min |

| Persona | T1: tiempo / ¿completada? | T2: tiempo / ¿completada? | Dificultades observadas |
|---|---|---|---|
| P1 | | | |
| P2 | | | |
| P3 | | | |
| P4 | | | |
| P5 | | | |

**Criterio (RNF-INT-02):** al menos 4 de 5 personas completan cada tarea en ≤ 5 min sin ayuda. Las dificultades repetidas se registran como defectos o mejoras.

## 8. Correo (CP-01, CP-06) — después de configurar Brevo (Fase 6)

| Paso | Resultado esperado | Resultado |
|---|---|---|
| Regístrate con un correo real tuyo | Mensaje «revisa tu correo»; llega el correo de confirmación (revisa spam) | |
| Abre el enlace | Se confirma la cuenta y puedes entrar | |
| «¿Olvidaste tu contraseña?» con ese correo | Llega el correo de recuperación | |
| Abre el enlace y crea una contraseña nueva | Puedes entrar con la nueva y no con la anterior | |

## 9. Control de cambios

| Versión | Fecha | Cambios |
|---|---|---|
| 0.1 | 2026-12-12 | Primera versión |
