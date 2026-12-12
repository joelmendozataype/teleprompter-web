# Casos de Uso — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [ERS](01-ERS.md) |

> El **diagrama UML de casos de uso** se hará en la Fase 3, junto con los demás diagramas, como pide el prompt del proyecto. Aquí se describen los casos de uso de forma textual.

## 1. Actores

| Actor | Tipo | Descripción |
|---|---|---|
| Visitante | Principal | Persona sin sesión iniciada |
| Usuario registrado | Principal | Persona con cuenta confirmada y sesión iniciada. Hereda las capacidades del visitante que tienen sentido con sesión (por ejemplo, recuperar la contraseña) |
| Supabase (Auth y base de datos) | Secundario (sistema) | Autentica, envía correos de cuenta y guarda los datos |
| Navegador / dispositivo | Secundario (sistema) | Da acceso a la cámara, el micrófono, la grabación, la pantalla completa y el almacenamiento local |

## 2. Lista de casos de uso

| ID | Caso de uso | Actor principal | RF | Nivel de detalle |
|---|---|---|---|---|
| CU-01 | Registrarse | Visitante | RF-AUT-01 | Completo |
| CU-02 | Iniciar sesión | Visitante | RF-AUT-02, RF-AUT-05 | Resumido |
| CU-03 | Cerrar sesión | Usuario registrado | RF-AUT-03 | Resumido |
| CU-04 | Recuperar contraseña | Visitante | RF-AUT-04 | Resumido |
| CU-05 | Eliminar cuenta | Usuario registrado | RF-AUT-06 | Resumido |
| CU-06 | Crear guion | Usuario registrado | RF-GUI-01, RF-GUI-04, RF-GUI-08, RF-GUI-09 | Completo |
| CU-07 | Importar archivo de texto | Usuario registrado | RF-GUI-10 | Resumido (extiende CU-06 y CU-08) |
| CU-08 | Editar guion | Usuario registrado | RF-GUI-02, RF-GUI-04, RF-GUI-08 | Resumido |
| CU-09 | Eliminar guion | Usuario registrado | RF-GUI-03 | Resumido |
| CU-10 | Consultar guiones | Usuario registrado | RF-GUI-05, RF-GUI-06, RF-GUI-08 | Resumido |
| CU-11 | Gestionar categorías | Usuario registrado | RF-GUI-07 | Completo |
| CU-12 | Leer guion con el teleprompter | Usuario registrado | RF-TEL-01 a 12, RF-CTL-01 a 05 | Completo |
| CU-13 | Grabar video leyendo el guion | Usuario registrado | RF-GRA-01 a 06, 09, 10, RF-UX-04 | Completo |
| CU-14 | Revisar y descargar grabación | Usuario registrado | RF-GRA-07, 08, 11 | Completo |

**Relaciones:** CU-13 **incluye** el comportamiento del teleprompter de CU-12. CU-07 **extiende** a CU-06 y CU-08 (punto de extensión: "Importar .txt"). CU-14 se ejecuta siempre a continuación de CU-13.

RF-UX-01 (tema), RF-UX-02 (navegación) y RF-UX-03 (errores) son transversales: aplican a todos los casos de uso.

---

## 3. Casos de uso completos

### CU-01 Registrarse

| Campo | Contenido |
|---|---|
| Actor principal | Visitante |
| Actores secundarios | Supabase Auth |
| Precondiciones | El visitante no tiene sesión iniciada |
| Postcondición de éxito | Existe una cuenta sin confirmar y se envió el correo de confirmación |
| Disparador | El visitante elige "Crear cuenta" |

**Flujo principal**
1. El sistema muestra el formulario: correo, contraseña y confirmación de la contraseña.
2. El visitante completa los datos y envía el formulario.
3. El sistema valida el formato del correo, la RN-14 y que las dos contraseñas coincidan.
4. El sistema pide a Supabase Auth que cree la cuenta.
5. Supabase Auth crea la cuenta y envía el correo de confirmación.
6. El sistema informa: "Revisa tu correo para confirmar tu cuenta".
7. El visitante abre el enlace del correo; Supabase confirma la cuenta y el sistema muestra "Cuenta confirmada, ya puedes iniciar sesión".

**Flujos alternativos y excepciones**
- 3a. Algún dato es inválido → el sistema marca el campo con el error y vuelve al paso 2.
- 5a. El correo ya está registrado → el sistema lo informa con un mensaje comprensible y propone iniciar sesión o recuperar la contraseña.
- 5b. Supabase no responde o se superó el límite de solicitudes → se muestra un error comprensible y se pide intentar más tarde (RNF-FIA-03).
- 7a. El enlace caducó → el sistema permite pedir otro correo.

---

### CU-06 Crear guion

| Campo | Contenido |
|---|---|
| Actor principal | Usuario registrado |
| Actores secundarios | Supabase (base de datos) |
| Precondiciones | Sesión iniciada |
| Postcondición de éxito | El guion queda guardado y asociado al usuario |
| Disparador | El usuario elige "Nuevo guion" |

**Flujo principal**
1. El sistema muestra el editor vacío, con el estado "Sin cambios".
2. El usuario escribe un título.
3. El usuario escribe o pega el contenido. Si lo pega, el sistema lo inserta como texto plano (RF-GUI-09).
4. Opcionalmente, el usuario elige una categoría.
5. El sistema muestra "Cambios sin guardar".
6. El usuario pulsa "Guardar" o Ctrl/Cmd+S.
7. El sistema valida RN-02 y RN-03 en el cliente y en el servidor.
8. El sistema guarda el guion y muestra "Guardado".
9. El sistema ofrece "Leer" y "Grabar" para ese guion.

**Puntos de extensión**
- En el paso 3: "Importar .txt" → CU-07.

**Flujos alternativos y excepciones**
- 7a. Datos inválidos → error junto al campo; no se guarda; se vuelve al paso 2 o 3.
- 8a. Fallo de red o de la base de datos → el texto se conserva en el editor, se muestra el error y se ofrece reintentar (RNF-FIA-01).
- 5a. El usuario intenta salir con cambios sin guardar → el sistema pide confirmación; si confirma, se descartan los cambios.

---

### CU-11 Gestionar categorías

| Campo | Contenido |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | Sesión iniciada |
| Postcondición de éxito | Las categorías del usuario quedan creadas, renombradas o eliminadas según lo pedido |

**Flujo principal (crear)**
1. El usuario abre "Categorías"; el sistema muestra sus categorías con el número de guiones de cada una.
2. El usuario escribe un nombre y pulsa "Crear".
3. El sistema valida la RN-05 y crea la categoría.

**Subflujo de renombrar**
- R1. El usuario edita el nombre de una categoría → el sistema valida la RN-05 y la actualiza.

**Subflujo de eliminar**
- E1. El usuario elige eliminar una categoría → el sistema avisa: "N guiones quedarán sin categoría".
- E2. El usuario confirma → el sistema elimina la categoría y deja sus guiones sin categoría (RN-06).

**Excepciones**
- 3a / R1a. El nombre está vacío, tiene más de 50 caracteres o está duplicado (sin distinguir mayúsculas) → error junto al campo.
- E2a. El usuario cancela → no cambia nada.

---

### CU-12 Leer guion con el teleprompter

| Campo | Contenido |
|---|---|
| Actor principal | Usuario registrado |
| Actores secundarios | Navegador (pantalla completa, localStorage) |
| Precondiciones | Sesión iniciada; existe al menos un guion propio con contenido |
| Postcondición de éxito | Las preferencias de lectura quedan guardadas en el dispositivo |
| Disparador | El usuario elige "Leer" en un guion |

**Flujo principal**
1. El sistema carga el guion y las preferencias guardadas (o los valores por defecto) y muestra la vista de lectura en pausa, al principio, con el tiempo en 00:00 y el progreso en 0 %.
2. Opcionalmente, el usuario ajusta el tamaño, el interlineado, los colores, el espejo, la guía o la velocidad; el sistema aplica cada cambio al instante y lo guarda en el dispositivo.
3. Opcionalmente, el usuario activa la pantalla completa.
4. El usuario inicia la lectura (botón o Espacio).
5. El sistema desplaza el texto, cuenta el tiempo y actualiza el progreso.
6. El usuario lee; puede cambiar la velocidad, pausar o reanudar, desplazar el texto a mano o reiniciar en cualquier momento.
7. El texto llega al final; el sistema detiene el desplazamiento y muestra el 100 %.
8. El usuario sale de la vista de lectura.

**Flujos alternativos y excepciones**
- 1a. El guion no existe o no pertenece al usuario → el sistema muestra "Guion no encontrado" y vuelve a "Mis guiones" (sin revelar si pertenece a otro usuario).
- 3a. El navegador no tiene Fullscreen API → no se muestra la opción y se informa (RF-TEL-10).
- 6a. El usuario desplaza el texto a mano durante la lectura → el avance automático sigue desde la nueva posición (RF-CTL-03).
- 6b. El usuario pulsa "?" → se muestra la ayuda de atajos (RF-CTL-05).

---

### CU-13 Grabar video leyendo el guion

| Campo | Contenido |
|---|---|
| Actor principal | Usuario registrado |
| Actores secundarios | Navegador (MediaDevices, MediaRecorder) |
| Precondiciones | Sesión iniciada; guion propio con contenido; contexto seguro (HTTPS o localhost) |
| Postcondición de éxito | Hay un video en la memoria del navegador, listo para revisar (CU-14); la cámara y el micrófono siguen activos hasta que el usuario los desactive o salga |
| Disparador | El usuario elige "Grabar" en un guion |

**Flujo principal**
1. El sistema muestra la pantalla de grabación con una explicación del uso de la cámara y el micrófono, y el botón "Activar cámara". **No pide ningún permiso todavía.**
2. El usuario pulsa "Activar cámara".
3. El sistema pide al navegador acceso a la cámara y al micrófono.
4. El usuario concede el permiso en el diálogo del navegador.
5. El sistema muestra la vista previa (sin reproducir el audio), el indicador de cámara activa, el guion (incluye CU-12, pasos 1–2) y el formato de grabación elegido.
6. El usuario pulsa "Grabar".
7. El sistema empieza a grabar, muestra el indicador rojo con la duración e inicia el desplazamiento del guion (RF-GRA-06).
8. El usuario lee y, si quiere, pausa o reanuda la grabación (el texto se pausa o reanuda con ella) o pausa solo el texto.
9. El usuario pulsa "Detener".
10. El sistema termina la grabación, detiene el texto y pasa a CU-14.

**Flujos alternativos y excepciones**
- 3a. El contexto no es seguro → se muestra un error explicativo (RF-UX-04).
- 4a. El usuario niega el permiso (`NotAllowedError`) → el sistema muestra cómo concederlo en su navegador; el teleprompter sigue disponible sin cámara.
- 4b. No hay cámara o micrófono (`NotFoundError`) → mensaje específico.
- 4c. El dispositivo está en uso por otra aplicación (`NotReadableError`) → mensaje específico (RNF-COM-03).
- 5a. El navegador no admite ni MP4 ni WebM en MediaRecorder → se informa que no se puede grabar en este navegador, con la lista de navegadores compatibles (RF-GRA-09).
- 8a. El navegador no admite pausar la grabación → los botones de pausa de la grabación no se muestran (RF-GRA-04).
- 8b. Hay un error de grabación o se desconecta el dispositivo → se detiene, se avisa y se va a CU-14 con lo grabado, si hay algo (RNF-FIA-02).
- *a. En cualquier momento, el usuario pulsa "Desactivar cámara" o sale → el sistema libera los dispositivos (RF-GRA-10); si hay una grabación en curso o sin descargar, primero pide confirmación (RF-GRA-11).

---

### CU-14 Revisar y descargar grabación

| Campo | Contenido |
|---|---|
| Actor principal | Usuario registrado |
| Actores secundarios | Navegador |
| Precondiciones | CU-13 terminó con un video en memoria |
| Postcondición de éxito | El archivo de video está descargado en el dispositivo del usuario |

**Flujo principal**
1. El sistema muestra el reproductor con el video, el formato, la duración y los botones "Descargar", "Grabar de nuevo" y "Descartar".
2. El usuario reproduce el video.
3. El usuario pulsa "Descargar".
4. El sistema genera la descarga con el nombre `<titulo>_<AAAA-MM-DD_HH-mm>.<ext>` y marca el video como descargado.

**Flujos alternativos y excepciones**
- 3a. El usuario elige "Grabar de nuevo" o "Descartar", o intenta salir, sin haber descargado → el sistema advierte que el video se perderá porque no se guarda en ningún servidor (RF-GRA-11); si el usuario confirma, se libera la memoria del video.
- 2a. El navegador no puede reproducir el formato grabado → se informa, y la descarga sigue disponible.

---

## 4. Casos de uso resumidos

| ID | Flujo principal resumido | Excepciones principales |
|---|---|---|
| CU-02 Iniciar sesión | El visitante introduce su correo y su contraseña → el sistema autentica con Supabase → lleva a "Mis guiones" o a la ruta protegida que se pidió | Credenciales inválidas (mensaje genérico); correo sin confirmar; servicio no disponible |
| CU-03 Cerrar sesión | El usuario pulsa "Cerrar sesión" → el sistema invalida la sesión → muestra el inicio | Si hay cambios sin guardar o un video sin descargar → pide confirmación |
| CU-04 Recuperar contraseña | El visitante introduce su correo → el sistema siempre muestra el mismo mensaje → el usuario abre el enlace → define una nueva contraseña (RN-14) | Enlace caducado; contraseña inválida |
| CU-05 Eliminar cuenta | El usuario abre Cuenta → "Eliminar cuenta" → escribe la palabra clave → el sistema elimina sus datos y la cuenta → cierra la sesión | Palabra clave incorrecta; fallo del servidor (no se elimina nada a medias) |
| CU-07 Importar archivo de texto | En el editor, el usuario elige "Importar .txt" → selecciona el archivo → el sistema valida la RN-08 → carga el contenido (y el título, si estaba vacío) → continúa CU-06 o CU-08 desde el paso de guardar | Extensión no permitida; más de 1 MB; no es UTF-8; más de 150 000 caracteres. Si el editor ya tenía contenido, pide confirmación antes de reemplazarlo |
| CU-08 Editar guion | El usuario abre un guion → modifica el título, el contenido o la categoría → guarda → el sistema valida y actualiza | Igual que CU-06: validación, fallo de red, salida con cambios sin guardar; guion inexistente o ajeno |
| CU-09 Eliminar guion | El usuario elige eliminar → el sistema muestra una confirmación con el título → el usuario confirma → el sistema lo elimina | Cancelación; fallo del servidor |
| CU-10 Consultar guiones | El usuario abre "Mis guiones" → el sistema lista sus guiones por fecha de modificación → el usuario filtra por categoría, si quiere → elige "Editar", "Leer" o "Grabar" | Lista vacía (botón "Crear guion"); servicio no disponible |
