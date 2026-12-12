# Historias de Usuario — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [ERS](01-ERS.md) |

**Formato:** "Como *rol*, quiero *acción*, para *beneficio*". Los criterios de aceptación usan el formato Dado / Cuando / Entonces y resumen los escenarios principales; el detalle exhaustivo está en los criterios de los RF enlazados.
**Estimación:** en puntos de historia (1, 2, 3, 5, 8). Es relativa y orientativa, para planificar las iteraciones de la Fase 4.
**Prioridad:** la del RF más prioritario que cubre la historia.

---

## Épica 1 — Cuenta y acceso

### HU-01 Registrarme
Como **visitante**, quiero **crear una cuenta con mi correo y una contraseña**, para **guardar mis guiones y acceder a ellos desde cualquier dispositivo**.
- **Dado** un correo no registrado y una contraseña válida, **cuando** envío el formulario, **entonces** veo que recibiré un correo de confirmación.
- **Dado** un correo ya registrado o una contraseña débil, **cuando** envío el formulario, **entonces** veo un error específico y no se crea la cuenta.
- **Dado** que no confirmé mi correo, **cuando** intento iniciar sesión, **entonces** se me indica que confirme el correo primero.

RF: RF-AUT-01 · Prioridad: Esencial · Estimación: 3

### HU-02 Iniciar y cerrar sesión
Como **usuario registrado**, quiero **iniciar y cerrar sesión**, para **acceder a mis guiones de forma segura y proteger mi cuenta en equipos compartidos**.
- **Dadas** credenciales correctas, **cuando** inicio sesión, **entonces** llego a "Mis guiones".
- **Dadas** credenciales incorrectas, **entonces** veo "Correo o contraseña incorrectos".
- **Dado** que cerré sesión, **cuando** abro una ruta protegida, **entonces** se me redirige a iniciar sesión.

RF: RF-AUT-02, RF-AUT-03, RF-AUT-05 · Prioridad: Esencial · Estimación: 3

### HU-03 Recuperar mi contraseña
Como **usuario registrado**, quiero **restablecer mi contraseña si la olvido**, para **no perder el acceso a mis guiones**.
- **Cuando** pido la recuperación, **entonces** veo el mismo mensaje exista o no el correo.
- **Dado** el enlace del correo, **cuando** creo una contraseña válida, **entonces** puedo iniciar sesión con ella.

RF: RF-AUT-04 · Prioridad: Importante · Estimación: 2

### HU-04 Eliminar mi cuenta
Como **usuario registrado**, quiero **eliminar mi cuenta y todos mis datos**, para **ejercer control sobre mi información personal**.
- **Cuando** confirmo escribiendo la palabra clave, **entonces** se eliminan mi cuenta, mis guiones y mis categorías, y se cierra la sesión.

RF: RF-AUT-06 · Prioridad: Importante · Estimación: 3

## Épica 2 — Gestión de guiones

### HU-05 Crear un guion
Como **expositor**, quiero **crear un guion escribiendo o pegando texto**, para **tenerlo listo para leer**.
- **Dados** un título y un contenido válidos, **cuando** guardo, **entonces** el guion aparece en "Mis guiones".
- **Dado** texto copiado de Word o de una web, **cuando** lo pego, **entonces** se inserta como texto plano y conserva los saltos de línea.
- **Dado** el título o el contenido vacío, **cuando** guardo, **entonces** veo el error junto al campo.

RF: RF-GUI-01, RF-GUI-04, RF-GUI-09 · Prioridad: Esencial · Estimación: 3

### HU-06 Importar un archivo de texto
Como **docente**, quiero **importar un archivo .txt**, para **no copiar a mano guiones que ya tengo escritos**.
- **Dado** un `.txt` UTF-8 de 1 MB o menos, **cuando** lo importo, **entonces** su contenido aparece en el editor y el título es el nombre del archivo.
- **Dado** un archivo de otro tipo o demasiado grande, **entonces** se rechaza con un mensaje claro.

RF: RF-GUI-10 · Prioridad: Importante · Estimación: 2

### HU-07 Editar un guion
Como **usuario**, quiero **modificar un guion y saber si tengo cambios sin guardar**, para **mejorarlo sin perder trabajo**.
- **Cuando** modifico el texto, **entonces** el estado cambia a "Cambios sin guardar".
- **Cuando** intento salir sin guardar, **entonces** se me pide confirmación.
- **Cuando** pulso Ctrl/Cmd+S, **entonces** se guarda.

RF: RF-GUI-02, RF-GUI-04 · Prioridad: Esencial · Estimación: 3

### HU-08 Eliminar un guion
Como **usuario**, quiero **eliminar los guiones que ya no uso**, para **mantener mi lista ordenada**.
- **Cuando** elimino y confirmo, **entonces** el guion desaparece definitivamente.
- **Cuando** cancelo, **entonces** no cambia nada.

RF: RF-GUI-03 · Prioridad: Esencial · Estimación: 1

### HU-09 Consultar mis guiones
Como **estudiante**, quiero **ver mis guiones anteriores, empezando por el más reciente, y abrirlos**, para **reutilizarlos en nuevas exposiciones**.
- **Cuando** entro a "Mis guiones", **entonces** veo solo mis guiones con título, categoría y fecha, del más reciente al más antiguo.
- **Dado** un guion, **cuando** elijo "Editar", "Leer" o "Grabar", **entonces** voy a esa pantalla en un clic.
- **Dado** que no tengo guiones, **entonces** veo un botón "Crear guion".

RF: RF-GUI-05, RF-GUI-06 · Prioridad: Esencial · Estimación: 3

### HU-10 Organizar mis guiones por categorías
Como **creador de contenido**, quiero **agrupar mis guiones en categorías y filtrar por ellas**, para **encontrarlos rápido**.
- **Cuando** creo una categoría con un nombre que ya existe (aunque cambien las mayúsculas), **entonces** se rechaza.
- **Cuando** elimino una categoría, **entonces** sus guiones pasan a "Sin categoría".
- **Cuando** filtro por una categoría, **entonces** veo solo sus guiones.

RF: RF-GUI-07, RF-GUI-08 · Prioridad: Esencial · Estimación: 5

## Épica 3 — Teleprompter y control de lectura

### HU-11 Leer con desplazamiento automático
Como **expositor**, quiero **que el texto avance solo y poder pausarlo, reanudarlo o reiniciarlo**, para **leer sin tocar la pantalla**.
- **Cuando** pulso iniciar, **entonces** el texto sube de forma continua y se detiene al final.
- **Cuando** pauso y reanudo, **entonces** el texto sigue desde la misma posición.
- **Cuando** reinicio, **entonces** vuelve al principio y el tiempo se pone en 0.

RF: RF-TEL-01, RF-TEL-02, RF-TEL-04, RF-TEL-05 · Prioridad: Esencial · Estimación: 5

### HU-12 Ajustar la velocidad
Como **expositor**, quiero **cambiar la velocidad mientras leo**, para **adaptarla a mi ritmo**.
- **Cuando** subo o bajo el nivel (de 1 a 10), **entonces** la velocidad cambia al instante y sin saltos.

RF: RF-TEL-03 · Prioridad: Esencial · Estimación: 2

### HU-13 Personalizar la apariencia del texto
Como **usuario**, quiero **cambiar el tamaño, el interlineado y los colores del texto, y que se recuerden**, para **leer cómodamente a la distancia a la que estoy**.
- **Cuando** cambio el tamaño, el interlineado o los colores, **entonces** el cambio se ve al instante.
- **Dado** un contraste bajo con colores personalizados, **entonces** veo una advertencia.
- **Cuando** vuelvo a abrir el teleprompter en el mismo navegador, **entonces** se conservan mis preferencias.

RF: RF-TEL-06, RF-TEL-07, RF-TEL-08, RF-TEL-12 · Prioridad: Esencial · Estimación: 3

### HU-14 Usar el modo espejo
Como **creador de contenido con un teleprompter de cristal**, quiero **invertir el texto horizontalmente**, para **leerlo correctamente en el reflejo**.
- **Cuando** activo el modo espejo, **entonces** el texto se invierte y los controles no.

RF: RF-TEL-09 · Prioridad: Esencial · Estimación: 1

### HU-15 Leer en pantalla completa con guía de lectura
Como **expositor**, quiero **usar la pantalla completa y una franja que marque dónde leer**, para **concentrarme y no perder la línea**.
- **Cuando** activo la pantalla completa, **entonces** el teleprompter ocupa toda la pantalla, y Esc sale de ella.
- **Dado** un navegador sin soporte de pantalla completa, **entonces** no se ofrece el botón y se informa.
- **Cuando** activo la guía, **entonces** se resalta una franja fija y el resto del texto se atenúa.

RF: RF-TEL-10, RF-TEL-11 · Prioridad: Esencial · Estimación: 3

### HU-16 Ver el tiempo y el progreso
Como **expositor con tiempo limitado**, quiero **ver el tiempo transcurrido y el porcentaje leído**, para **controlar la duración de mi exposición**.
- **Mientras** el texto avanza, **entonces** el tiempo corre; **al pausar**, se detiene.
- **Cuando** muevo el texto a mano, **entonces** el progreso se actualiza.

RF: RF-CTL-01, RF-CTL-02 · Prioridad: Esencial · Estimación: 2

### HU-17 Desplazar el texto a mano
Como **usuario**, quiero **retroceder o avanzar el texto con el ratón o con el dedo**, para **repetir o saltar una parte**.
- **Cuando** desplazo el texto a mano con la lectura en marcha, **entonces** el avance automático continúa desde la nueva posición.

RF: RF-CTL-03 · Prioridad: Esencial · Estimación: 3

### HU-18 Controlar con el teclado
Como **expositor**, quiero **controlar el teleprompter con el teclado y consultar los atajos**, para **no usar el ratón mientras presento**.
- **Cuando** pulso Espacio, ↑/↓, +/−, Inicio, M o F, **entonces** se ejecuta la acción correspondiente.
- **Dado** que estoy escribiendo en un campo, **entonces** los atajos no se activan.
- **Cuando** pulso "?", **entonces** veo la lista de atajos.

RF: RF-CTL-04, RF-CTL-05 · Prioridad: Esencial · Estimación: 2

## Épica 4 — Grabación

### HU-19 Activar la cámara con mi consentimiento
Como **usuario**, quiero **activar la cámara y el micrófono solo cuando lo decida y saber cuándo están activos**, para **proteger mi privacidad**.
- **Cuando** entro a la pantalla de grabación, **entonces** no se me pide ningún permiso hasta pulsar "Activar cámara".
- **Dado** que niego el permiso o no hay cámara, **entonces** veo instrucciones específicas para mi navegador.
- **Cuando** desactivo la cámara o salgo de la pantalla, **entonces** el indicador de cámara del navegador se apaga.

RF: RF-GRA-01, RF-GRA-02, RF-GRA-10, RF-UX-04 · Prioridad: Esencial · Estimación: 5

### HU-20 Grabarme mientras leo el guion
Como **estudiante**, quiero **grabar video con audio mientras el guion avanza al ritmo de la grabación**, para **producir mi video en una sola toma**.
- **Antes** de grabar, **entonces** veo el formato que se usará (MP4 o WebM).
- **Cuando** inicio la grabación, **entonces** se ve el indicador rojo con la duración y el texto empieza a avanzar.
- **Cuando** pauso o reanudo la grabación (si el navegador lo admite), **entonces** el texto también se pausa o se reanuda.
- **Cuando** detengo la grabación, **entonces** paso a la revisión.

RF: RF-GRA-03, RF-GRA-04, RF-GRA-05, RF-GRA-06, RF-GRA-09 · Prioridad: Esencial · Estimación: 8

### HU-21 Revisar y descargar mi grabación
Como **usuario**, quiero **reproducir el video y descargarlo**, para **comprobar el resultado y conservarlo**.
- **Cuando** reproduzco, **entonces** veo y escucho la grabación completa.
- **Cuando** descargo, **entonces** obtengo `<titulo>_<fecha-hora>.<ext>`.
- **Dado** un video sin descargar, **cuando** intento salir o grabar de nuevo, **entonces** se me advierte que se perderá.

RF: RF-GRA-07, RF-GRA-08, RF-GRA-11 · Prioridad: Esencial · Estimación: 3

## Épica 5 — Interfaz y experiencia

### HU-22 Elegir tema claro u oscuro
Como **usuario**, quiero **usar el modo claro u oscuro**, para **trabajar cómodo según la iluminación**.
- **Sin** elegir nada, **entonces** se usa el tema del sistema; mi elección manual se recuerda.

RF: RF-UX-01 · Prioridad: Esencial · Estimación: 1

### HU-23 Navegar y entender los errores
Como **usuario sin conocimientos técnicos**, quiero **moverme fácilmente por la aplicación y entender qué hacer cuando algo falla**, para **no quedarme bloqueado**.
- **Desde** cualquier pantalla principal, **entonces** llego a cualquier otra en 2 clics o menos; en el móvil, la navegación se pliega en un menú.
- **Cuando** ocurre un error, **entonces** veo un mensaje en español que explica qué pasó y qué puedo hacer.

RF: RF-UX-02, RF-UX-03 · Prioridad: Esencial · Estimación: 3

---

## Resumen

| Épica | Historias | Puntos |
|---|---|---|
| 1. Cuenta y acceso | HU-01 a HU-04 | 11 |
| 2. Gestión de guiones | HU-05 a HU-10 | 17 |
| 3. Teleprompter y control | HU-11 a HU-18 | 21 |
| 4. Grabación | HU-19 a HU-21 | 16 |
| 5. Interfaz | HU-22 a HU-23 | 4 |
| **Total** | **23** | **69** |
