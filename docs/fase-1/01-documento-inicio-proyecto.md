# Documento de Inicio del Proyecto — Teleprompter Web

| Campo | Valor |
|---|---|
| Proyecto | Teleprompter Web (nombre provisional) |
| Fase | 1 — Adquisición y planificación |
| Versión del documento | 1.0 |
| Fecha | 2026-12-12 |
| Estado | **APROBADO** por el responsable del proyecto el 2026-12-12 (decisiones D-01 a D-07 aprobadas tal como se propusieron) |
| Elaborado por | Equipo de ingeniería (asistido por IA) |

> Este documento solo cubre la Fase 1. No contiene código ni decisiones de diseño definitivas. Las decisiones marcadas como **[DECISIÓN PENDIENTE]** necesitan tu aprobación antes de pasar a la Fase 2.

---

## 0. Verificación del marco normativo

Antes de usar las normas como referencia, verifiqué su existencia, su edición y su estado. Separo lo **confirmado** de lo que **falta verificar**, para no atribuir a ninguna norma contenidos que no pude comprobar.

### 0.1 NTP-ISO/IEC 12207:2016

| Aspecto | Resultado | Estado |
|---|---|---|
| Denominación | NTP-ISO/IEC 12207:2016 — Ingeniería de software y sistemas. Procesos del ciclo de vida del software. 3.ª edición | Confirmado (fuentes secundarias peruanas) |
| Aprobación | Resolución Directoral N.° 013-2016-INACAL/DN; reemplaza a la NTP-ISO/IEC 12207:2006 | Confirmado (fuentes secundarias) |
| Obligatoriedad | Uso obligatorio en las entidades del Sistema Nacional de Informática (R. M. N.° 041-2017-PCM) | Confirmado (fuentes secundarias). **No es obligatoria para un proyecto personal o académico**: se usa como marco de referencia voluntario |
| Norma internacional de origen | Por la fecha y la edición, todo indica que adopta la ISO/IEC 12207:2008 | **Sin confirmar**: no pude acceder al texto de la NTP |
| Vigencia internacional | ISO/IEC 12207:2008 fue reemplazada por ISO/IEC/IEEE 12207:2017; según el catálogo de ISO, en 2026 se publicó una 2.ª edición de la ISO/IEC/IEEE 12207 | Confirmado (catálogo ISO). No se sabe si INACAL ya adoptó la edición nueva |

**Consecuencia para el proyecto:** la Sección 8 usa la estructura de procesos de la ISO/IEC 12207:2008 (grupos de procesos de contexto del sistema y procesos específicos del software) como **correspondencia preliminar**. No cito numerales. Antes de cerrar la Fase 2 hay que contrastar esta correspondencia con el texto oficial de la NTP. La NTP se puede consultar en el INACAL o, quizás, en la biblioteca de la UNH.

### 0.2 ISO/IEC/IEEE 29148 (ingeniería de requisitos)

- Edición publicada vigente: **ISO/IEC/IEEE 29148:2018** (2.ª edición), revisada y confirmada por ISO en 2024.
- Hay una 3.ª edición en desarrollo (borrador DIS 29148:2026) que **todavía no está publicada**. Para la Fase 2 se usará la edición 2018.

### 0.3 ISO/IEC 25010:2023 (calidad del producto)

- Edición vigente: **ISO/IEC 25010:2023** (2.ª edición). Modelo de **9 características**: adecuación funcional, eficiencia de desempeño, compatibilidad, capacidad de interacción (reemplaza a "usabilidad"), fiabilidad, seguridad (*security*), mantenibilidad, flexibilidad (reemplaza a "portabilidad") y protección (*safety*, característica nueva).
- Los nombres exactos de las subcaracterísticas solo se pudieron consultar en resúmenes y vistas previas. Se usarán las características principales y se verificarán las subcaracterísticas antes de la Fase 5.
- Nota: tu prompt lista 8 características; la norma tiene 9. La que falta es **protección (*safety*)**, que en este producto tiene poco peso: aplica sobre todo a no activar cámara ni micrófono sin consentimiento.

---

## 1. Necesidad y problema

**Necesidad:** personas que exponen o graban videos necesitan leer un guion mirando hacia la cámara, sin memorizarlo y sin bajar la vista hacia papeles u otra ventana.

**Problema que resuelve:**
1. Leer un texto mientras se graba obliga a usar herramientas separadas (editor de texto, cámara, grabador) que no se coordinan.
2. Los teleprompters físicos o comerciales cuestan dinero o requieren instalar software.
3. Al leer desde un documento común, el texto no avanza solo y no se puede ajustar el ritmo de lectura.

**Propuesta de valor:** una aplicación web gratuita, que funcione en el navegador sin instalación, para escribir el guion, leerlo con desplazamiento automático y grabarse con cámara y micrófono en la misma pantalla.

## 2. Interesados (stakeholders)

| Interesado | Rol | Interés principal | Influencia |
|---|---|---|---|
| Responsable del proyecto (tú) | Patrocinador, dueño del producto y aprobador de entregables | Producto funcional y documentado, alineado con la NTP-ISO/IEC 12207 | Alta |
| Estudiantes universitarios | Usuario final | Exposiciones y videos académicos | Media |
| Docentes | Usuario final y posible evaluador académico | Clases grabadas, revisión del proyecto | Media |
| Expositores y profesionales | Usuario final | Presentaciones y conferencias | Baja |
| Creadores de contenido | Usuario final | Videos con buena lectura frente a la cámara | Baja |
| Proveedores (Vercel, Supabase, GitHub) | Plataforma externa | Uso conforme a sus términos y límites | Media (imponen restricciones) |

## 3. Objetivos

**Objetivo general:** desarrollar y publicar en Vercel una aplicación web de teleprompter para crear y administrar guiones, leerlos con desplazamiento automático y grabar video con audio en el navegador.

**Objetivos específicos (medibles):**

| ID | Objetivo específico | Indicador de cumplimiento |
|---|---|---|
| OE-01 | Gestionar guiones (crear, editar, eliminar, consultar y categorizar) | Todas las operaciones CRUD pasan sus pruebas funcionales |
| OE-02 | Mostrar el guion con desplazamiento automático configurable | Velocidad, fuente, interlineado, colores, espejo y pantalla completa operativos |
| OE-03 | Grabar video con audio en el navegador y descargarlo | Grabación reproducible y descargable en Chrome, Edge, Firefox y Safari actuales |
| OE-04 | Ofrecer controles de lectura (tiempo, progreso, teclado y desplazamiento manual) | Pruebas funcionales aprobadas |
| OE-05 | Garantizar una interfaz responsive, accesible y con modo claro y oscuro | Uso verificado en 3 tamaños de pantalla (móvil, tableta y escritorio) |
| OE-06 | Publicar la aplicación en Vercel con HTTPS | URL pública operativa y pruebas de aceptación en producción aprobadas |
| OE-07 | Documentar el ciclo de vida con trazabilidad entre requisitos, diseño, código y pruebas | Matriz de trazabilidad completa |

## 4. Alcance

### 4.1 Alcance del MVP (versión 1.0) — propuesto

| Módulo | Incluido en el MVP | Notas |
|---|---|---|
| M1. Gestión de guiones | Crear, editar, eliminar, guardar, consultar, categorías, pegar texto e **importar .txt** | Importar .docx o .pdf queda fuera del MVP (ver 4.3) |
| M2. Teleprompter | Todo: desplazamiento automático, velocidad, pausa y reanudación, reinicio, fuente, interlineado, colores, espejo, pantalla completa y resaltado de la zona de lectura | El "resaltado" del MVP es una **franja o guía de lectura** fija; el resaltado palabra por palabra depende del M5 |
| M3. Grabación de video | Todo, con grabación **local** en el navegador y descarga del archivo | Pausar la grabación solo donde `MediaRecorder.pause()` lo permita. Formato elegido en tiempo de ejecución (MP4 o WebM) |
| M4. Control de lectura | Todo: velocidad, tamaño, tiempo transcurrido, progreso, desplazamiento manual y atajos de teclado | |
| M5. Reconocimiento de voz | **No en el MVP** → versión 1.1 | Ver justificación en 4.2 |
| M6. Interfaz y UX | Todo | Interfaz en español |

### 4.2 Funcionalidad avanzada diferida: reconocimiento de voz (M5)

Propongo dejarlo para la versión 1.1 por lo siguiente (verificado en caniuse y en la especificación de la Web Speech API):
- **Firefox:** `SpeechRecognition` está desactivado por defecto en escritorio y no existe en Android.
- **Safari:** soporte parcial, con prefijo `webkitSpeechRecognition`; requiere Siri activado y no funciona en apps añadidas a la pantalla de inicio.
- **Chrome y Edge:** en Chrome el reconocimiento se procesa en servidores del proveedor del navegador, lo que tiene implicaciones de privacidad que hay que informar al usuario.
- Usar el micrófono a la vez para grabar y para reconocer voz necesita pruebas propias.

Si se aprueba, en la versión 1.1 se implementaría como **mejora progresiva**: solo se muestra en navegadores compatibles, viene desactivada por defecto y explica qué datos se envían.

### 4.3 Fuera del alcance (propuesto)

- Almacenar videos en la nube (los videos se descargan en el dispositivo del usuario).
- Edición de video (recortes, efectos, subtítulos).
- Importar .docx o .pdf (se evalúa en la versión 1.x).
- Colaboración o guiones compartidos entre usuarios.
- Control remoto desde otro dispositivo.
- Aplicaciones nativas (Android, iOS o escritorio).
- Monetización: el plan Hobby de Vercel **solo permite uso no comercial** (ver Sección 6).

## 5. Restricciones y supuestos

### 5.1 Restricciones

| ID | Restricción | Origen |
|---|---|---|
| R-01 | El despliegue debe hacerse en Vercel | Requisito del proyecto |
| R-02 | La cámara y el micrófono solo funcionan en contexto seguro (HTTPS o `localhost`) | Especificación de navegadores |
| R-03 | Vercel no ofrece MariaDB y su sistema de archivos de funciones no es persistente | Plataforma |
| R-04 | Funciones de Vercel en plan Hobby: duración máxima de 300 s | Documentación de Vercel (2026) |
| R-05 | Plan Hobby de Vercel: solo uso personal no comercial | Normas de uso justo de Vercel |
| R-06 | Supabase Free: 500 MB de base de datos por proyecto, 2 proyectos activos y **pausa tras 1 semana de baja actividad** | Página de precios de Supabase |
| R-07 | Los formatos de grabación dependen del navegador (MP4 en Safari; MP4 o WebM en Chromium según la plataforma) | MDN y caniuse |
| R-08 | Presupuesto: se asume **S/ 0** usando planes gratuitos | Supuesto (por confirmar) |
| R-09 | Equipo: un desarrollador (tú) asistido por IA | Contexto |

### 5.2 Supuestos

- S-01: tienes, o puedes crear, cuentas gratuitas en GitHub, Vercel y Supabase.
- S-02: los usuarios usan navegadores actualizados (dos últimas versiones de Chrome, Edge, Firefox y Safari).
- S-03: los guiones son texto plano o con formato mínimo, de hasta unas 20 000 palabras.
- S-04: el entorno de desarrollo es Windows 11 con Node.js 26.13.1, npm 11.20.0 y Git 2.56.1 (verificado en esta máquina).
- S-05: no se manejarán datos sensibles, aparte del correo electrónico para iniciar sesión (si se aprueba la autenticación).

## 6. Estudio de viabilidad

### 6.1 Viabilidad técnica — versiones verificadas en npm (2026-12-12)

| Componente | Tecnología | Versión vigente | Licencia | Evaluación |
|---|---|---|---|---|
| Framework | Next.js (App Router) | 16.5.1 | MIT | ✅ Desarrollado por Vercel; integración nativa en el despliegue |
| UI | React | 19.3.1 | MIT | ✅ |
| Lenguaje | TypeScript | 7.0.2 (última) | Apache-2.0 | ⚠️ TS 7 es la reescritura nativa del compilador. **Hay que confirmar en la Fase 3 que Next.js 16.5 la soporta**; si no, se fija la última versión compatible |
| Estilos | Tailwind CSS | 4.3.5 | MIT | ✅ |
| Componentes | shadcn/ui (CLI) | 4.24.1 | MIT | ✅ Compatible con Tailwind v4 y React 19. El código de los componentes se copia al proyecto; no es una dependencia en tiempo de ejecución |
| Validación | Zod | 4.6.7 | MIT | ✅ Se propone para validar entradas en cliente y servidor |
| Base de datos | Supabase (PostgreSQL) + `@supabase/supabase-js` 2.120.0 + `@supabase/ssr` 0.12.7 | — | Apache-2.0 / MIT | ✅ Compatible con Vercel, con seguridad a nivel de fila (RLS) y Auth integrada |
| Cámara y micrófono | MediaDevices API (`getUserMedia`) | Estándar | — | ✅ Soporte amplio; requiere HTTPS |
| Grabación | MediaRecorder API | Estándar | — | ✅ Con detección de formato mediante `isTypeSupported()`. ⚠️ Hay reportes de fallos en iOS 18.4 beta: hay que probar en iPhone real |
| Voz | Web Speech API | Borrador de la W3C (Community Group) | — | ⚠️ Soporte irregular (ver 4.2) |

**Conclusión técnica: VIABLE.** Todo el núcleo del producto (teleprompter y grabación) funciona en el navegador. El servidor solo se necesita para guardar los guiones.

### 6.2 Viabilidad económica

| Concepto | Plan | Costo mensual | Límite relevante |
|---|---|---|---|
| Alojamiento | Vercel Hobby | US$ 0 | Uso no comercial; funciones de hasta 300 s |
| Base de datos y autenticación | Supabase Free | US$ 0 | 500 MB por proyecto; pausa tras 7 días de baja actividad |
| Repositorio | GitHub Free | US$ 0 | Sin límite práctico para este proyecto |
| Dominio propio | Opcional | ~US$ 10–15/año | No es necesario: Vercel da un subdominio `*.vercel.app` con HTTPS |

Un guion de texto pesa unos pocos KB, así que 500 MB alcanzan para decenas de miles de guiones. Como los videos se descargan localmente, **no hay costo de almacenamiento de objetos**.

**Conclusión económica: VIABLE a costo cero** para uso académico y personal. Si en el futuro se le da uso comercial, se necesitarían Vercel Pro (pago) y, opcionalmente, Supabase Pro (US$ 25/mes).

### 6.3 Viabilidad operativa

Los usuarios objetivo solo necesitan un navegador, una cámara y un micrófono. No hay que instalar nada. **VIABLE.**

## 7. Arquitectura preliminar (para validar en la Fase 3)

```
┌───────────────────────── Navegador del usuario ─────────────────────────┐
│  Next.js (React, cliente)                                                │
│  ├─ Módulo Guiones (UI)          ──┐                                     │
│  ├─ Módulo Teleprompter (motor de desplazamiento con requestAnimationFrame)│
│  ├─ Módulo Grabación (getUserMedia + MediaRecorder → Blob → descarga)   │
│  ├─ Preferencias de lectura (localStorage)                               │
│  └─ [v1.1] Reconocimiento de voz (Web Speech API)                        │
│        │  HTTPS                                                          │
└────────┼─────────────────────────────────────────────────────────────────┘
         ▼
┌──────── Vercel ─────────┐        ┌──────────── Supabase ─────────────┐
│ Next.js: páginas, Server│ HTTPS  │ Auth (sesiones)                   │
│ Actions / Route Handlers├───────►│ PostgreSQL: guiones, categorías   │
│ (validación con Zod)    │        │ Políticas RLS por usuario         │
└─────────────────────────┘        └───────────────────────────────────┘
   Los videos NUNCA salen del navegador (no se suben a ningún servidor)
```

**Patrón preliminar:** aplicación web por capas (presentación, lógica de dominio en el cliente y acceso a datos mediante el servidor de Next.js hacia Supabase), con módulos organizados por funcionalidad. La justificación detallada y los diagramas UML se harán en la Fase 3.

### [DECISIÓN PENDIENTE D-01] ¿Dónde se guardan los guiones?

| Opción | Descripción | Ventajas | Desventajas |
|---|---|---|---|
| **A. Supabase + Auth (recomendada)** | Cada usuario inicia sesión; sus guiones se guardan en PostgreSQL y RLS los protege | Acceso desde cualquier dispositivo; cumple el entregable "base de datos configurada"; permite demostrar seguridad (RLS, sesiones) | Más complejo; hay que gestionar cuentas y datos personales (correo); el proyecto gratuito se pausa si no se usa una semana |
| B. Solo local (IndexedDB) | Sin cuentas; los guiones viven en el navegador | Muy simple y privado; sin backend | Si se borran los datos del navegador, se pierden los guiones; no hay sincronización; no habría "base de datos configurada" |
| C. Híbrida | Se usa sin cuenta en modo local y se inicia sesión para sincronizar | La mejor experiencia | Es la más costosa de construir y probar; tiene problemas de sincronización |

Recomiendo la **opción A**, por las demás exigencias del proyecto (seguridad, base de datos y trazabilidad), y dejar la C como posible mejora futura.

## 8. Correspondencia preliminar con la NTP-ISO/IEC 12207:2016

> Se usan los nombres de procesos de la estructura de la ISO/IEC 12207:2008. **Está pendiente confirmarlos contra el texto oficial de la NTP** (ver 0.1). No se citan numerales. Esto **no implica certificación ni conformidad plena** con la norma.

| Fase del proyecto | Procesos de referencia (preliminar) | Tipo de actividad |
|---|---|---|
| 1. Adquisición y planificación | Adquisición; suministro; planificación del proyecto; gestión de riesgos | Gestión del proyecto |
| 2. Requisitos | Definición de requisitos de los interesados; análisis de requisitos del sistema y del software | Técnica |
| 3. Diseño | Diseño arquitectónico del sistema y del software; diseño detallado del software | Técnica |
| 4. Implementación | Implementación; construcción del software; gestión de la configuración (Git) | Técnica y soporte |
| 5. Pruebas | Integración del software; pruebas de calificación; verificación; validación; aseguramiento de la calidad | Verificación, validación y calidad |
| 6. Despliegue | Instalación del software; soporte a la aceptación del software | Técnica y operación |
| 7. Operación y mantenimiento | Operación del software; mantenimiento del software; resolución de problemas | Operación y mantenimiento |
| Transversal | Gestión de la documentación; evaluación y control del proyecto; gestión de decisiones; revisión | Gestión y soporte |

## 9. Registro inicial de riesgos

Escalas: Probabilidad (P) e Impacto (I) de 1 (bajo) a 3 (alto). Exposición = P × I.

| ID | Riesgo | P | I | Exp. | Mitigación |
|---|---|---|---|---|---|
| RG-01 | Formatos de grabación incompatibles entre navegadores (WebM o MP4) | 3 | 3 | 9 | Elegir el formato con `isTypeSupported()`, mostrar al usuario el formato usado y probar en Chrome, Edge, Firefox y Safari (macOS e iOS) |
| RG-02 | Fallos de MediaRecorder en iOS/Safari | 2 | 3 | 6 | Pruebas en un iPhone real desde la Fase 5; mensajes de compatibilidad claros |
| RG-03 | El usuario niega o bloquea los permisos de cámara o micrófono | 3 | 2 | 6 | Pantalla de explicación previa; instrucciones para cada navegador; el teleprompter funciona sin cámara |
| RG-04 | Proyecto de Supabase Free pausado por inactividad | 3 | 2 | 6 | Documentar cómo reactivarlo; mensaje de error comprensible; evaluar una tarea de actividad periódica (sujeta a los términos del proveedor) |
| RG-05 | Desplazamiento entrecortado en móviles de gama baja | 2 | 2 | 4 | Animar con `requestAnimationFrame` y `transform`; pruebas de rendimiento |
| RG-06 | Grabaciones largas que agotan la memoria del navegador (el Blob se guarda en RAM) | 2 | 3 | 6 | Grabar por fragmentos (`timeslice`); advertir sobre la duración; probar grabaciones de 10 a 30 min |
| RG-07 | Incompatibilidad de TypeScript 7 con Next.js 16.5 | 2 | 1 | 2 | Verificarlo en la Fase 3; fijar versiones en `package.json` |
| RG-08 | Cambios en los planes o límites gratuitos de Vercel o Supabase | 1 | 2 | 2 | Revisar los términos antes de desplegar; arquitectura sin dependencias exclusivas |
| RG-09 | Exposición de claves (clave `service_role` de Supabase) | 1 | 3 | 3 | Solo la clave pública en el cliente; RLS obligatorio; `.env` en `.gitignore`; variables de entorno en Vercel |
| RG-10 | El alcance crece (por ejemplo, adelantar el reconocimiento de voz) | 2 | 2 | 4 | Control de cambios: toda funcionalidad nueva se aprueba explícitamente |
| RG-11 | La correspondencia con la NTP 12207 resulta inexacta | 2 | 2 | 4 | Contrastar con el texto oficial de la NTP antes de cerrar la Fase 2 |
| RG-12 | Poco tiempo del desarrollador (carga académica) | 2 | 2 | 4 | Cronograma con holgura; entregables incrementales |

## 10. Cronograma estimado

Duración estimada: **10 semanas** con dedicación parcial, unas 10–15 h por semana. Las fechas son relativas a la aprobación de este documento (semana 1 = semana en que se apruebe). Incluye las revisiones y aprobaciones que pides en cada fase.

| Semana | Fase | Entregables principales | Hito |
|---|---|---|---|
| 1 | 1. Planificación | Este documento, aprobado | H1: Inicio aprobado |
| 1–2 | 2. Requisitos | ERS, catálogo de RF y RNF, historias de usuario, casos de uso, matriz de trazabilidad | H2: Requisitos aprobados |
| 3 | 3. Diseño | Documento de arquitectura, UML, modelo ER, diccionario de datos, prototipos de interfaz | H3: Diseño aprobado |
| 4–7 | 4. Implementación (iterativa) | Iteración 1: base, autenticación y guiones · Iteración 2: teleprompter y controles · Iteración 3: grabación · Iteración 4: UX, responsive y temas | H4: MVP funcional en entorno de vista previa |
| 7–8 | 5. Pruebas | Plan y casos de prueba, resultados, defectos, informe de verificación y validación | H5: Pruebas aprobadas |
| 9 | 6. Despliegue | Producción en Vercel, manual de despliegue, manual de usuario, aceptación en producción | H6: URL pública operativa |
| 10 | 7. Operación y mantenimiento | Plan de mantenimiento, registro de cambios, historial de versiones | H7: Cierre de la versión 1.0 |
| Posterior | Versión 1.1 | Reconocimiento de voz (si se aprueba) | — |

Las pruebas unitarias se escriben **durante** la Fase 4; la Fase 5 consolida y ejecuta el conjunto completo.

## 11. Criterios de aceptación

### 11.1 Criterios de salida de la Fase 1

- [x] El alcance del MVP está aprobado (Sección 4).
- [x] Se tomó la decisión D-01 sobre la persistencia.
- [x] Se aceptaron el registro de riesgos y el cronograma.
- [x] Se confirmó el presupuesto de costo cero y el uso no comercial.

### 11.2 Criterios de aceptación del producto (versión 1.0, preliminares; se detallarán en la ERS)

1. Todas las funcionalidades del MVP están implementadas y tienen al menos un caso de prueba ejecutado y aprobado.
2. La grabación con audio se reproduce y se descarga en las versiones actuales de Chrome, Edge, Firefox y Safari. Cualquier limitación de un navegador queda documentada e informada al usuario.
3. La cámara y el micrófono nunca se activan sin una acción explícita del usuario.
4. Ningún usuario puede leer ni modificar los guiones de otro usuario (comprobado con pruebas de RLS).
5. La interfaz es usable en pantallas de 360 px, 768 px y 1280 px o más de ancho, en modo claro y oscuro.
6. La aplicación está publicada en Vercel con HTTPS y aprobó las pruebas de aceptación en producción.
7. Toda la documentación entregable está completa y la matriz de trazabilidad no tiene huecos.

## 12. Entregables de la Fase 1

| Entregable solicitado | Dónde está |
|---|---|
| Documento de inicio del proyecto | Este documento |
| Descripción del producto | Secciones 1 y 3 |
| Alcance del proyecto | Sección 4 |
| Estudio de viabilidad | Sección 6 |
| Identificación de interesados | Sección 2 |
| Cronograma | Sección 10 |
| Registro inicial de riesgos | Sección 9 |

## 13. Decisiones que requieren tu aprobación

| ID | Decisión | Propuesta |
|---|---|---|
| D-01 | Persistencia y autenticación | Opción A: Supabase + Auth + RLS |
| D-02 | Reconocimiento de voz (M5) | Diferirlo a la versión 1.1 |
| D-03 | Formatos de importación | Pegar texto e importar `.txt` en el MVP |
| D-04 | Idioma de la interfaz | Solo español en la versión 1.0 |
| D-05 | Presupuesto y plan | US$ 0: Vercel Hobby (no comercial) y Supabase Free |
| D-06 | Cronograma | 10 semanas, 10–15 h por semana |
| D-07 | Método de inicio de sesión (si se aprueba D-01) | Se decide en la Fase 2 (correo y contraseña, o enlace mágico) |

## 14. Fuentes consultadas

- ISO — ISO/IEC 12207:2008 (retirada) e ISO/IEC/IEEE 12207 (ediciones 2017 y 2026): https://www.iso.org/standard/43447.html · https://www.iso.org/es/contents/data/standard/06/37/63712.html · https://www.iso.org/es/contents/data/standard/09/02/90219.html
- Tesis U. Continental (referencia a la NTP-ISO/IEC 12207:2016): https://repositorio.continental.edu.pe/bitstream/20.500.12394/4107/3/INV_FIN_103_TE_Sosa_Carhuamaca_2017.pdf
- SINEACE — Directiva que aplica la NTP-ISO/IEC 12207:2016: https://cdn.www.gob.pe/uploads/document/file/1481520/Resoluci%C3%B3n%20de%20Secretar%C3%ADa%20T%C3%A9cnica%20N%C2%B0%20022-2020-SINEACE-P-ST.pdf.pdf
- ISO/IEC/IEEE 29148:2018: https://www.iso.org/standard/72089.html · borrador de la 3.ª ed.: https://www.iso.org/standard/94091.html
- ISO/IEC 25010:2023: https://www.iso.org/standard/78176.html
- Vercel — plan Hobby y normas de uso justo: https://vercel.com/docs/plans/hobby · https://vercel.com/docs/limits/fair-use-guidelines · límites de funciones: https://vercel.com/docs/functions/limitations
- Supabase — precios y pausa de proyectos: https://supabase.com/pricing · https://supabase.com/kb/faqs/platform/free-project-pausing
- Web Speech API — soporte: https://caniuse.com/speech-recognition · especificación: https://wicg.github.io/speech-api
- MediaRecorder `isTypeSupported()`: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static
- shadcn/ui con Tailwind v4: https://ui.shadcn.com/docs/tailwind-v4
- Versiones de paquetes: registro npm, consultado con `npm view` el 2026-12-12.

## 15. Control de cambios del documento

| Versión | Fecha | Cambio | Autor |
|---|---|---|---|
| 0.1 | 2026-12-12 | Primer borrador para revisión | Equipo de ingeniería |
| 1.0 | 2026-12-12 | Aprobado sin observaciones. Criterios de salida de la Fase 1 cumplidos | Responsable del proyecto |
