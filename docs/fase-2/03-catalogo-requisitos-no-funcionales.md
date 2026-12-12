# Catálogo de Requisitos No Funcionales — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [ERS](01-ERS.md) |
| Modelo de clasificación | ISO/IEC 25010:2023, características principales |

**Convenciones:** las mismas que en el [catálogo de RF](02-catalogo-requisitos-funcionales.md). Los requisitos se agrupan por característica de la ISO/IEC 25010:2023. La **adecuación funcional** no tiene RNF propios: la cubren los RF y sus criterios de aceptación.

**Dispositivos de referencia para las mediciones:** (a) escritorio: la computadora de desarrollo (Windows 11), con la versión estable de Chrome; (b) móvil: un celular Android de gama media, con la versión estable de Chrome. Las especificaciones exactas de cada equipo se registran en el plan de pruebas (Fase 5).

---

## 1. Eficiencia de desempeño (REN)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-REN-01 | El desplazamiento automático debe ser fluido | E | Al medirlo con el panel *Performance* durante 60 s de desplazamiento: media ≥ 55 fps en el escritorio de referencia y ≥ 30 fps en el móvil de referencia, sin bloqueos de más de 100 ms | A | M2, RG-05 |
| RNF-REN-02 | La aplicación debe cargar rápido | I | LCP ≤ 2,5 s en las páginas "Mis guiones" y "Teleprompter" (Lighthouse en modo móvil, en producción) | A | Calidad general |
| RNF-REN-03 | Las operaciones con guiones deben responder pronto | I | Crear, editar, eliminar y listar responden en ≤ 2 s en el percentil 95, con una conexión de 10 Mbps o más (20 mediciones por operación) | A | Calidad general |
| RNF-REN-04 | La grabación debe aguantar sesiones largas | E | Una grabación continua de 30 min en el escritorio de referencia y de 10 min en el móvil de referencia termina sin errores y se puede reproducir entera | P | RG-06 |
| RNF-REN-05 | El teleprompter debe manejar guiones largos | I | Un guion de 150 000 caracteres carga en la vista de lectura en ≤ 2 s y cumple el RNF-REN-01 | A | RN-03 |

## 2. Compatibilidad (COM)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-COM-01 | La aplicación debe funcionar en las 2 últimas versiones estables de Chrome, Edge, Firefox y Safari (macOS), y en Chrome (Android) y Safari (iOS) | E | Las pruebas funcionales esenciales pasan en cada navegador de la lista; las limitaciones que se encuentren quedan documentadas e informadas al usuario | P | Fase 1, S-02 |
| RNF-COM-02 | La grabación debe elegir un formato compatible en cada navegador | E | Se prefiere MP4 y, si no está disponible, WebM, según `MediaRecorder.isTypeSupported()`. En cada navegador de RNF-COM-01 se obtiene un archivo con imagen y audio | P | RG-01, R-07 |
| RNF-COM-03 | La aplicación debe convivir con otras aplicaciones que usen la cámara | I | Si la cámara está ocupada, se muestra el error de RF-UX-04 y no se bloquea la aplicación | P | RG-03 |

## 3. Capacidad de interacción (INT)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-INT-01 | El diseño debe ser responsive | E | Todas las pantallas se pueden usar, sin desplazamiento horizontal ni elementos cortados, a 360 px, 768 px y 1280 px de ancho, en orientación vertical y horizontal | P | M6 "Diseño responsive" |
| RNF-INT-02 | La interfaz debe poder usarse sin manual | E | En una prueba de usabilidad con al menos 5 personas del público objetivo, sin experiencia previa con la aplicación, al menos 4 completan sin ayuda: (a) crear un guion y (b) grabar y descargar un video leyéndolo, en ≤ 5 min por tarea | P | M6 "Interfaz intuitiva" |
| RNF-INT-03 | El diseño debe ser moderno, coherente y profesional | I | (1) Se usa un único sistema de diseño (componentes shadcn/ui y escala tipográfica y de espaciado definidas en la Fase 3). (2) Una inspección no encuentra componentes con estilos distintos para una misma función | I | M6 "Diseño moderno y profesional" |
| RNF-INT-04 | La interfaz debe ser accesible | I | (1) 0 infracciones graves o críticas de axe-core en todas las pantallas, en los dos temas. (2) Todo se puede manejar con el teclado, con el foco visible. (3) El contraste de la interfaz es ≥ 4,5:1 (WCAG 2.2 AA) | A, P | Capacidad de interacción (inclusividad) |
| RNF-INT-05 | La aplicación debe proteger al usuario de sus propios errores | E | Toda acción destructiva o irreversible (eliminar un guion, una categoría o la cuenta, o descartar una grabación) pide confirmación | I | RN-07, RF-GRA-11 |
| RNF-INT-06 | Toda la interfaz debe estar en español | E | Una inspección no encuentra textos visibles en otro idioma (salvo nombres propios de navegadores o formatos) | I | D-04 |
| RNF-INT-07 | El sistema debe informar el estado de las operaciones | I | Toda operación de más de 300 ms muestra un indicador de carga, y toda operación terminada muestra una confirmación o un error | I | Calidad general |

## 4. Fiabilidad (FIA)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-FIA-01 | Un fallo de red al guardar no debe hacer perder el texto | E | Si se simula una desconexión al guardar, el texto sigue en el editor, se muestra un error y se puede reintentar | P | RF-GUI-04 |
| RNF-FIA-02 | Si la grabación falla, el usuario debe saberlo | E | Si `MediaRecorder` da un error o el dispositivo se desconecta, se detiene la grabación, se avisa, y lo grabado hasta ese momento se puede revisar y descargar siempre que se haya recibido algún fragmento | P | RG-06 |
| RNF-FIA-03 | Si la base de datos no está disponible, el usuario debe saberlo | E | Si Supabase no responde (proyecto pausado o caído), se muestra un mensaje comprensible y el resto de la interfaz no falla | P | RG-04, S-06 |
| RNF-FIA-04 | Los errores no controlados no deben dejar la pantalla en blanco | I | Un error no controlado muestra una pantalla de error con la opción de volver al inicio | P | Calidad general |

## 5. Seguridad (SEG)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-SEG-01 | Toda la comunicación debe usar HTTPS | E | En producción, HTTP redirige a HTTPS y la cabecera HSTS está presente | I, A | R-02, prompt Sección 5 |
| RNF-SEG-02 | Cada usuario solo debe poder acceder a sus propios datos (RLS) | E | (1) Todas las tablas tienen RLS activado. (2) Prueba: el usuario B no puede leer, modificar ni eliminar guiones ni categorías del usuario A, ni a través de la aplicación ni llamando directamente a la API de Supabase con su propio token | P, I | RN-01 |
| RNF-SEG-03 | Todas las entradas deben validarse en el servidor, no solo en el cliente | E | Las entradas que no cumplen RN-02 a RN-05 se rechazan aunque se envíen saltándose la interfaz; además, la base de datos tiene restricciones (CHECK, longitudes) | P, I | Prompt Sección 5 |
| RNF-SEG-04 | La aplicación no debe ser vulnerable a XSS | E | Un guion o una categoría que contenga `<script>`, `<img onerror>` u otro HTML se muestra como texto literal y no ejecuta código; no se usa `dangerouslySetInnerHTML` con contenido del usuario | P, I | Prompt Sección 5 |
| RNF-SEG-05 | Los secretos no deben quedar expuestos | E | (1) La clave `service_role` (o una equivalente con privilegios) nunca llega al navegador ni al repositorio. (2) `.env*` está en `.gitignore` y existe un `.env.example` sin valores reales. (3) La búsqueda de secretos en el historial de Git no da resultados | I | RG-09, regla 9 del prompt |
| RNF-SEG-06 | Las sesiones deben gestionarse de forma segura | E | (1) La sesión viaja en cookies con los atributos `Secure` y `SameSite`, gestionadas por la librería oficial de Supabase para SSR. (2) Cerrar sesión invalida la sesión en el cliente y en el servidor. (3) Las rutas protegidas se comprueban en el servidor | P, I | Prompt Sección 5 |
| RNF-SEG-07 | Los videos no deben salir del dispositivo | E | Una inspección del tráfico de red durante una grabación completa (grabar, reproducir y descargar) no muestra ninguna subida de datos multimedia | A | RN-11 |
| RNF-SEG-08 | La aplicación debe enviar cabeceras de seguridad | I | Las respuestas incluyen `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` y `Permissions-Policy` (cámara y micrófono solo para el propio origen), y no permiten que otro sitio incruste la aplicación (`frame-ancestors`) | I, A | Prompt Sección 5 |
| RNF-SEG-09 | Las dependencias no deben tener vulnerabilidades conocidas graves | E | `npm audit --omit=dev` no informa vulnerabilidades altas ni críticas sin resolver antes de cada despliegue a producción | A | Prompt Fase 7 |
| RNF-SEG-10 | Se debe frenar el abuso de la autenticación | I | Se usan los límites de solicitudes de Supabase Auth y quedan documentados los valores configurados | I | Prompt Sección 5 |
| RNF-SEG-11 | Se deben recoger solo los datos personales mínimos | E | La única información personal que se guarda es el correo electrónico; no se guardan videos, imágenes ni audio, ni se usa analítica de terceros | I | Prompt Sección 5, Ley 29733 |

## 6. Mantenibilidad (MAN)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-MAN-01 | El código debe estar escrito en TypeScript estricto | E | `strict: true`; la compilación de tipos termina sin errores; no se usa `any` explícito sin justificarlo en un comentario | I | Prompt Fase 4 |
| RNF-MAN-02 | El código debe seguir un estilo uniforme | E | ESLint y el formateador terminan sin errores, y se comprueban en integración continua | I | Prompt Fase 4 |
| RNF-MAN-03 | La lógica de dominio debe estar cubierta por pruebas unitarias | E | Cobertura de líneas ≥ 70 % en los módulos de lógica (motor de desplazamiento, validaciones, formato de tiempo y nombre de archivo, elección del formato de grabación) | A | Prompt Fase 5 |
| RNF-MAN-04 | El código debe estar organizado por módulos y responsabilidades | I | La estructura de carpetas coincide con los módulos que se definan en la Fase 3; la UI no accede a la base de datos directamente salvo por la capa de datos definida | I | Prompt Fase 4 |
| RNF-MAN-05 | El proyecto debe estar documentado | E | Hay un README con instalación, variables de entorno, scripts y estructura, y comentarios en la lógica que no es evidente | I | Prompt Fase 4 |

## 7. Flexibilidad (FLE)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-FLE-01 | El proyecto debe poder instalarse y desplegarse de forma reproducible | E | Siguiendo el README, una persona puede clonar, instalar (`npm ci`) y ejecutar el proyecto en local, y desplegarlo en Vercel, sin pasos no documentados | D | Prompt Fase 6 |
| RNF-FLE-02 | La configuración debe hacerse por variables de entorno | E | Las URL y las claves no están escritas en el código; cambiar de proyecto de Supabase solo requiere cambiar variables | I | Prompt Fase 4 |
| RNF-FLE-03 | El esquema de la base de datos debe estar versionado | I | El esquema, las políticas RLS y los cambios están en archivos SQL de migración dentro del repositorio | I | Prompt Fase 4 |

## 8. Protección (*safety*) (PRO)

| ID | Requisito | Prior. | Criterio de aceptación | Verif. | Origen |
|---|---|---|---|---|---|
| RNF-PRO-01 | El usuario siempre debe saber cuándo se usan la cámara y el micrófono | E | (1) Mientras la cámara está activa, se ve un indicador en la aplicación. (2) Mientras se graba, un indicador rojo con la duración está siempre visible, también en pantalla completa | P | RN-12, prompt Sección 5 (consentimiento) |
| RNF-PRO-02 | No debe haber grabación sin acción explícita | E | Ninguna ruta del código inicia `MediaRecorder.start()` si el usuario no ha pulsado "Grabar" (inspección y prueba) | I, P | Prompt Sección 5 |

---

## Resumen

| Característica (ISO/IEC 25010:2023) | Código | Total |
|---|---|---|
| Eficiencia de desempeño | REN | 5 |
| Compatibilidad | COM | 3 |
| Capacidad de interacción | INT | 7 |
| Fiabilidad | FIA | 4 |
| Seguridad | SEG | 11 |
| Mantenibilidad | MAN | 5 |
| Flexibilidad | FLE | 3 |
| Protección | PRO | 2 |
| **Total** | | **40** |
