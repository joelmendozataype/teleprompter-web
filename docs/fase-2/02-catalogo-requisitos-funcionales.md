# Catálogo de Requisitos Funcionales — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [ERS](01-ERS.md) |

**Convenciones:**
- Formato del ID: `RF-<grupo>-<n.°>`.
- **Prioridad:** E = Esencial, I = Importante, D = Deseable.
- **Verificación:** P = Prueba, D = Demostración, I = Inspección, A = Análisis.
- **Origen:** de dónde sale el requisito. "Prompt M*n*" es el módulo del prompt del proyecto; D-xx es una decisión aprobada o pendiente; RN-xx es una regla de negocio de la ERS.

Todos los requisitos dicen lo que **debe** hacer el sistema.

---

## 1. Cuentas y acceso (AUT)

> Se derivan de la decisión D-01 (Supabase + Auth), aprobada. RF-AUT-01 y RF-AUT-04 suponen la opción A de D-07; RF-AUT-06 se incluye por D-09 (aprobada).

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RF-AUT-01 | El sistema debe permitir que un visitante cree una cuenta con correo electrónico y contraseña, y debe enviarle un correo para confirmar la dirección | E | (1) Con un correo válido y una contraseña que cumple la RN-14, se crea la cuenta y se informa que llegará un correo de confirmación. (2) Con un correo ya registrado, un formato inválido o una contraseña débil, se muestra un error específico y no se crea la cuenta. (3) Hasta confirmar el correo no se puede iniciar sesión | P | D-01, D-07 |
| RF-AUT-02 | El sistema debe permitir que un usuario con correo confirmado inicie sesión con su correo y contraseña | E | (1) Con credenciales correctas se entra a "Mis guiones". (2) Con credenciales incorrectas se muestra un mensaje genérico ("Correo o contraseña incorrectos") que no revela si el correo existe | P | D-01 |
| RF-AUT-03 | El sistema debe permitir que el usuario cierre sesión | E | Tras cerrar sesión, se vuelve a la página de inicio, y al abrir una ruta protegida se redirige al inicio de sesión | P | D-01 |
| RF-AUT-04 | El sistema debe permitir recuperar la contraseña mediante un enlace enviado al correo registrado | I | (1) Al pedir la recuperación siempre se muestra el mismo mensaje, exista o no el correo. (2) El enlace lleva a un formulario para crear una nueva contraseña que cumpla la RN-14. (3) Después se puede iniciar sesión con la nueva contraseña | P | D-01, D-07 |
| RF-AUT-05 | El sistema debe restringir a usuarios autenticados las pantallas de guiones, categorías, teleprompter, grabación y cuenta | E | Al abrir cualquiera de esas rutas sin sesión, se redirige a iniciar sesión; después de iniciar sesión, se vuelve a la ruta pedida | P | RN-13, D-08 |
| RF-AUT-06 | El sistema debe permitir que el usuario elimine su cuenta y todos sus datos (guiones y categorías) | I | (1) Se pide confirmación escribiendo una palabra clave. (2) Después no quedan filas del usuario en la base de datos y no se puede iniciar sesión con esas credenciales | P | D-09 (aprobada), Ley 29733 |

## 2. Gestión de guiones (GUI) — Prompt M1

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RF-GUI-01 | El sistema debe permitir crear un guion con título, contenido y, opcionalmente, una categoría | E | (1) Con datos válidos (RN-02, RN-03) el guion se guarda y aparece en "Mis guiones". (2) Con el título vacío, el contenido vacío o un contenido de más de 150 000 caracteres, se muestra un error junto al campo y no se guarda | P | M1 "Crear guiones" |
| RF-GUI-02 | El sistema debe permitir editar el título, el contenido y la categoría de un guion propio | E | Los cambios guardados se ven al volver a abrir el guion; se aplican las mismas validaciones que en RF-GUI-01 | P | M1 "Editar guiones" |
| RF-GUI-03 | El sistema debe permitir eliminar un guion propio, previa confirmación | E | (1) Se muestra un diálogo de confirmación con el título del guion. (2) Si se cancela, no cambia nada. (3) Si se confirma, el guion desaparece de la lista y de la base de datos (RN-07) | P | M1 "Eliminar guiones" |
| RF-GUI-04 | El sistema debe guardar el guion cuando el usuario lo pida e indicar si hay cambios sin guardar | E | (1) Un botón "Guardar" y el atajo Ctrl/Cmd+S guardan el guion. (2) Se ve el estado: "Sin cambios", "Cambios sin guardar", "Guardando…" o "Guardado". (3) Si se intenta salir con cambios sin guardar, el sistema avisa | P | M1 "Guardar textos" |
| RF-GUI-05 | El sistema debe listar los guiones del usuario, del modificado más recientemente al más antiguo, con título, categoría y fecha de última modificación | E | (1) La lista muestra solo los guiones del usuario y en ese orden. (2) Si no hay guiones, se muestra un estado vacío con un botón "Crear guion" | P | M1 "Consultar guiones anteriores" |
| RF-GUI-06 | El sistema debe permitir abrir un guion de la lista para editarlo o para empezar la lectura o la grabación | E | Desde cada guion se llega en un clic al editor, al teleprompter y a la grabación | D | M1 "Consultar guiones anteriores" |
| RF-GUI-07 | El sistema debe permitir crear, renombrar y eliminar categorías | E | (1) Se cumple la RN-05 (nombres duplicados rechazados sin distinguir mayúsculas). (2) Al eliminar una categoría con guiones, se avisa cuántos guiones quedarán "Sin categoría" y se cumple la RN-06 | P | M1 "Organizar por categorías" |
| RF-GUI-08 | El sistema debe permitir asignar una categoría a un guion (o ninguna) y filtrar la lista por categoría | E | (1) Un guion tiene 0 o 1 categoría (RN-04). (2) Al filtrar por una categoría se ven solo sus guiones; también se puede filtrar por "Sin categoría" y por "Todas" | P | M1 "Organizar por categorías" |
| RF-GUI-09 | El sistema debe permitir pegar texto desde el portapapeles en el contenido del guion, como texto plano | E | Al pegar texto con formato (por ejemplo, desde Word o una web), se inserta sin etiquetas HTML ni estilos y se conservan los saltos de línea | P | M1 "Pegar contenido" |
| RF-GUI-10 | El sistema debe permitir importar el contenido de un archivo `.txt` | I | (1) Un `.txt` UTF-8 válido de hasta 1 MB carga su contenido en el editor; el título por defecto es el nombre del archivo sin la extensión. (2) Los archivos con otra extensión, de más de 1 MB o que no cumplan la RN-03 se rechazan con un mensaje claro (RN-08) | P | M1 "Importar contenido", D-03 |

## 3. Teleprompter (TEL) — Prompt M2

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RF-TEL-01 | El sistema debe mostrar el contenido del guion en una vista de lectura a pantalla amplia, respetando los saltos de línea | E | Se ve el texto completo del guion, sin otros elementos de la aplicación salvo los controles de lectura | D | M2 "Mostrar el texto" |
| RF-TEL-02 | El sistema debe desplazar el texto verticalmente y de forma automática a una velocidad constante | E | Al iniciar, el texto sube de forma continua; al llegar al final, el desplazamiento se detiene solo | P | M2 "Desplazamiento automático" |
| RF-TEL-03 | El sistema debe permitir ajustar la velocidad de desplazamiento entre los niveles 1 y 10, antes y durante la lectura | E | Cada cambio de nivel modifica la velocidad al instante y sin saltos visibles; el nivel actual está siempre a la vista (RN-09) | P | M2 "Controlar la velocidad", M4 "Ajustar la velocidad manualmente" |
| RF-TEL-04 | El sistema debe permitir pausar y reanudar el desplazamiento | E | Al pausar, el texto se detiene en la posición actual; al reanudar, sigue desde ahí | P | M2 "Pausar y reanudar" |
| RF-TEL-05 | El sistema debe permitir reiniciar la lectura | E | El texto vuelve al principio, el tiempo transcurrido se pone en 0 y el estado pasa a "pausado" | P | M2 "Reiniciar la lectura" |
| RF-TEL-06 | El sistema debe permitir cambiar el tamaño de la fuente entre 24 y 120 px | E | El cambio se aplica al instante y conserva aproximadamente la posición de lectura (RN-09) | P | M2 "Tamaño de fuente", M4 "Configurar el tamaño del texto" |
| RF-TEL-07 | El sistema debe permitir cambiar el interlineado entre 1,0 y 3,0 | E | El cambio se aplica al instante (RN-09) | P | M2 "Interlineado" |
| RF-TEL-08 | El sistema debe permitir cambiar el color del texto y del fondo, con combinaciones predefinidas y con colores personalizados | E | (1) Hay al menos 4 combinaciones predefinidas, todas con contraste ≥ 7:1. (2) Con colores personalizados de contraste menor a 4,5:1, se muestra una advertencia (no bloquea) | P | M2 "Cambiar colores" |
| RF-TEL-09 | El sistema debe permitir activar y desactivar el modo espejo horizontal | E | Con el modo activo, el texto se ve invertido horizontalmente y el desplazamiento funciona igual; los controles **no** se invierten | P | M2 "Modo espejo horizontal" |
| RF-TEL-10 | El sistema debe permitir entrar y salir de la pantalla completa | E | El botón y el atajo alternan la pantalla completa; la tecla Esc sale; si el navegador no tiene Fullscreen API (por ejemplo, Safari en iPhone), se oculta el botón y se informa | P | M2 "Pantalla completa" |
| RF-TEL-11 | El sistema debe mostrar una guía de lectura: una franja horizontal fija que resalta la zona del texto que se debe leer | E | (1) La franja está a una altura fija y el texto fuera de ella se ve atenuado. (2) Se puede activar y desactivar | D | M2 "Resaltar el texto que se lee" |
| RF-TEL-12 | El sistema debe recordar en el dispositivo las preferencias de lectura (velocidad, fuente, interlineado, colores, espejo, guía) | I | Al cerrar y volver a abrir el teleprompter en el mismo navegador, se recuperan los últimos valores (RN-10) | P | Arquitectura preliminar aprobada (Fase 1) |

## 4. Control de lectura (CTL) — Prompt M4

> "Ajustar la velocidad manualmente" y "Configurar el tamaño del texto", del M4, ya están en RF-TEL-03 y RF-TEL-06; la matriz de trazabilidad lo indica.

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RF-CTL-01 | El sistema debe mostrar el tiempo transcurrido de lectura en formato mm:ss (hh:mm:ss a partir de una hora) | E | El contador avanza solo mientras el desplazamiento está activo, se detiene al pausar y vuelve a 00:00 al reiniciar | P | M4 "Tiempo transcurrido" |
| RF-CTL-02 | El sistema debe mostrar el progreso de la lectura como un porcentaje y una barra | E | Indica 0 % al principio y 100 % cuando el final del texto llega a la guía de lectura; se actualiza también con el desplazamiento manual | P | M4 "Progreso de lectura" |
| RF-CTL-03 | El sistema debe permitir desplazar el texto a mano (rueda del ratón, gesto táctil o barra de desplazamiento), con la lectura en pausa o en marcha | E | (1) Se puede mover el texto a mano. (2) Si la lectura estaba en marcha, el desplazamiento automático continúa desde la nueva posición | P | M4 "Desplazamiento manual" |
| RF-CTL-04 | El sistema debe ofrecer atajos de teclado en el teleprompter y en la grabación: **Espacio** pausa o reanuda; **↑/↓** sube o baja la velocidad; **+/−** sube o baja la fuente; **Inicio** reinicia; **M** activa el espejo; **F** activa la pantalla completa; **Esc** sale de la pantalla completa | E | Cada atajo hace su acción; los atajos no se activan mientras se escribe en un campo de texto | P | M4 "Controles de teclado" |
| RF-CTL-05 | El sistema debe mostrar una ayuda con la lista de atajos | I | La ayuda se abre desde un botón y con la tecla "?", y se cierra con Esc | D | M4 "Controles de teclado" |

## 5. Grabación de video (GRA) — Prompt M3

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RF-GRA-01 | El sistema debe pedir acceso a la cámara y al micrófono **solo** cuando el usuario pulse "Activar cámara", tras mostrar una explicación de para qué se usan | E | (1) Al entrar en la pantalla de grabación no se pide ningún permiso. (2) La solicitud del navegador aparece solo después de pulsar el botón (RN-12) | P | M3 "Acceder a cámara y micrófono con autorización" |
| RF-GRA-02 | El sistema debe mostrar una vista previa en vivo de la cámara | E | Tras conceder el permiso se ve la imagen de la cámara en menos de 3 s; la vista previa **no** reproduce el audio del micrófono, para evitar eco | D | M3 "Vista previa de la cámara" |
| RF-GRA-03 | El sistema debe permitir iniciar y detener la grabación de video con audio | E | (1) "Grabar" inicia la grabación y muestra un indicador rojo con la duración. (2) "Detener" termina la grabación y lleva a la revisión (RF-GRA-07). (3) El archivo resultante tiene imagen y sonido | P | M3 "Iniciar y detener grabaciones" |
| RF-GRA-04 | El sistema debe permitir pausar y reanudar la grabación cuando el navegador lo admita | I | (1) Si el navegador admite `MediaRecorder.pause()`, se ven los botones de pausar y reanudar y el video final no incluye lo ocurrido durante la pausa. (2) Si no lo admite, se ocultan y se informa | P | M3 "Pausar y reanudar cuando sea posible" |
| RF-GRA-05 | El sistema debe mostrar el guion con desplazamiento automático durante la grabación, junto a la vista previa o encima de ella | E | El guion se ve y se puede leer mientras se graba, con las preferencias de RF-TEL-03 a RF-TEL-11 | D | M3 "Visualizar el guion durante la grabación" |
| RF-GRA-06 | El sistema debe sincronizar el teleprompter con la grabación | E | (1) Al iniciar la grabación, el texto empieza a desplazarse desde la posición actual. (2) Pausar la grabación pausa el texto, y reanudarla lo reanuda. (3) Detener la grabación detiene el texto. (4) Durante la grabación también se puede pausar solo el texto sin pausar la grabación | P | M3 "Sincronizar la lectura con la grabación" |
| RF-GRA-07 | El sistema debe permitir reproducir el video recién grabado | E | El reproductor carga el video, con controles de reproducción, pausa, posición y volumen | P | M3 "Reproducir el video generado" |
| RF-GRA-08 | El sistema debe permitir descargar el video grabado | E | (1) Se descarga un archivo llamado `<titulo-del-guion>_<AAAA-MM-DD_HH-mm>.<mp4\|webm>`. (2) El archivo se reproduce en el reproductor del sistema operativo correspondiente | P | M3 "Descargar el archivo de video" |
| RF-GRA-09 | El sistema debe informar el formato con el que se graba y los navegadores compatibles | E | (1) Antes de grabar se ve el formato elegido (MP4 o WebM), según lo que admita el navegador (`isTypeSupported`, MP4 como preferido). (2) Hay una página de ayuda que lista la compatibilidad | D | M3 "Informar formatos compatibles" |
| RF-GRA-10 | El sistema debe liberar la cámara y el micrófono al pulsar "Desactivar cámara", al salir de la pantalla de grabación o al cerrar la pestaña | E | Después de esas acciones, el indicador de cámara activa del navegador o del sistema se apaga | P | RN-12 (consentimiento del prompt, Sección 5) |
| RF-GRA-11 | El sistema debe avisar antes de descartar una grabación que no se ha descargado | E | (1) Al salir, grabar de nuevo o cerrar la pestaña con un video sin descargar, se pide confirmación. (2) Se advierte que el video no se guarda en ningún servidor (RN-11) | P | RN-11 |

## 6. Interfaz y experiencia de usuario (UX) — Prompt M6

> El diseño moderno, la interfaz intuitiva, el diseño responsive y la compatibilidad entre dispositivos son atributos de calidad: se especifican como RNF (ver el catálogo de RNF).

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RF-UX-01 | El sistema debe ofrecer modo claro y oscuro: por defecto sigue la preferencia del sistema y permite elegirlo a mano | E | (1) Sin elección manual, el tema coincide con `prefers-color-scheme`. (2) La elección manual se recuerda en el dispositivo | P | M6 "Modo claro y oscuro" |
| RF-UX-02 | El sistema debe ofrecer una navegación principal con acceso a Mis guiones, Categorías, Ayuda y Cuenta | E | (1) Cualquier pantalla principal está a 2 clics o menos desde cualquier otra. (2) En pantallas de menos de 768 px, la navegación se pliega en un menú | D | M6 "Navegación sencilla" |
| RF-UX-03 | El sistema debe mostrar los errores en lenguaje comprensible, en español, explicando qué pasó y qué puede hacer el usuario | E | Ningún error deja ver trazas técnicas, códigos internos ni mensajes en inglés del proveedor; cada mensaje propone una acción | I, P | M6 "Mensajes de error comprensibles" |
| RF-UX-04 | El sistema debe dar indicaciones para conceder o restablecer los permisos de cámara y micrófono, según el navegador y el error | E | Se muestran instrucciones específicas para cada caso: permiso denegado (`NotAllowedError`), sin dispositivo (`NotFoundError`), dispositivo en uso (`NotReadableError`) y contexto no seguro; con instrucciones para Chrome/Edge, Firefox y Safari | P | M6 "Indicaciones para conceder permisos" |

---

## Resumen

| Grupo | Total | Esencial | Importante | Deseable |
|---|---|---|---|---|
| AUT | 6 | 4 | 2 | 0 |
| GUI | 10 | 9 | 1 | 0 |
| TEL | 12 | 11 | 1 | 0 |
| CTL | 5 | 4 | 1 | 0 |
| GRA | 11 | 10 | 1 | 0 |
| UX | 4 | 4 | 0 | 0 |
| **Total** | **48** | **42** | **6** | **0** |
