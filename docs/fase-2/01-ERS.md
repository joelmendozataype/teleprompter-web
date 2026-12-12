# Especificación de Requisitos de Software (ERS) — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 2 — Análisis y especificación de requisitos |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Estado | **APROBADO** el 2026-12-12. D-07 = opción A, D-08 = opción A, D-09 = incluir RF-AUT-06 |
| Documento base | [Documento de inicio del proyecto v1.0 (aprobado)](../fase-1/01-documento-inicio-proyecto.md) |
| Norma de referencia | ISO/IEC/IEEE 29148:2018 (2.ª ed., confirmada por ISO en 2024) |

> **Sobre la norma:** la estructura de esta ERS sigue el esquema general de una ERS que propone la ISO/IEC/IEEE 29148:2018: introducción, descripción general, requisitos específicos, verificación y anexos. Según el índice público de la norma, el esquema de ejemplo está en el apartado 8.5.2. No tuve acceso al texto completo (es de pago), así que la ERS **sigue la estructura general sin afirmar conformidad plena**. Los métodos de verificación usados (inspección, análisis, demostración y prueba) son los habituales en ingeniería de requisitos.

## Documentos de esta fase

| N.° | Documento | Contenido |
|---|---|---|
| 01 | Este documento (ERS) | Introducción, descripción general, reglas de negocio, interfaces, restricciones y decisiones |
| 02 | [Catálogo de requisitos funcionales](02-catalogo-requisitos-funcionales.md) | 48 requisitos funcionales (RF) |
| 03 | [Catálogo de requisitos no funcionales](03-catalogo-requisitos-no-funcionales.md) | 40 RNF clasificados según la ISO/IEC 25010:2023 |
| 04 | [Historias de usuario](04-historias-de-usuario.md) | 23 historias con criterios de aceptación |
| 05 | [Casos de uso](05-casos-de-uso.md) | 14 casos de uso |
| 06 | [Matriz de trazabilidad](06-matriz-trazabilidad.md) | Necesidad → RF/RNF → HU → CU → diseño, código y prueba |

---

## 1. Introducción

### 1.1 Propósito

Esta ERS define qué debe hacer la versión 1.0 (MVP) del Teleprompter Web y con qué atributos de calidad. Es la base contractual entre el responsable del proyecto y el equipo de desarrollo, y sirve de referencia para el diseño (Fase 3), la construcción (Fase 4) y las pruebas (Fase 5).

### 1.2 Alcance del producto

Una aplicación web publicada en Vercel que permite a usuarios registrados:
1. Crear, editar, eliminar, consultar y categorizar guiones, que se guardan en Supabase (PostgreSQL).
2. Leer un guion con desplazamiento automático y opciones de visualización configurables.
3. Grabarse con cámara y micrófono mientras leen el guion, y luego reproducir y descargar el video sin que este salga del navegador.

El reconocimiento de voz (M5) **no forma parte de la versión 1.0** (decisión D-02). Lo demás que queda fuera del alcance está en la Sección 4.3 del documento de inicio.

### 1.3 Definiciones y abreviaturas

| Término | Definición |
|---|---|
| Guion | Texto que el usuario lee durante una exposición o grabación |
| Categoría | Etiqueta que crea el usuario para agrupar guiones |
| Vista de lectura | Pantalla del teleprompter donde el guion se desplaza |
| Guía de lectura | Franja horizontal fija que resalta la zona donde se debe leer |
| Modo espejo | Inversión horizontal del texto para usarlo con un cristal reflector |
| Sesión de grabación | Periodo entre "iniciar" y "detener" grabación |
| RLS | *Row Level Security*: políticas de PostgreSQL que limitan qué filas puede ver o modificar cada usuario |
| MVP | Producto mínimo viable (versión 1.0) |
| RF / RNF | Requisito funcional / requisito no funcional |
| RN | Regla de negocio |
| RD | Restricción de diseño |
| HU / CU | Historia de usuario / caso de uso |

### 1.4 Prioridades y métodos de verificación

**Prioridad**

| Nivel | Significado |
|---|---|
| **Esencial** | Sin él no se acepta la versión 1.0 |
| **Importante** | Debe estar en la versión 1.0; si hay un problema grave de tiempo, se puede negociar con aprobación |
| **Deseable** | Se implementa si el tiempo lo permite; si no, pasa a la versión 1.x |

**Método de verificación**

| Código | Método | Uso |
|---|---|---|
| **P** | Prueba | Ejecución con datos definidos y resultado esperado (unitaria, integración o E2E) |
| **D** | Demostración | Ejecución observada del funcionamiento, sin medición detallada |
| **I** | Inspección | Revisión de código, configuración o documentos |
| **A** | Análisis | Medición o razonamiento técnico (rendimiento, Lighthouse, auditoría) |

## 2. Descripción general

### 2.1 Perspectiva del producto

Es un producto nuevo e independiente. Se relaciona con:

| Sistema externo | Relación |
|---|---|
| Navegador web | Ejecuta la aplicación; da acceso a la cámara y el micrófono (MediaDevices API), a la grabación (MediaRecorder API), a la pantalla completa (Fullscreen API) y al almacenamiento local (localStorage) |
| Vercel | Aloja la aplicación Next.js, sirve las páginas y ejecuta las funciones del servidor |
| Supabase Auth | Registro, inicio de sesión, recuperación de contraseña y sesiones |
| Supabase PostgreSQL | Persistencia de guiones y categorías, protegida con RLS |
| Servicio SMTP (por definir) | Envío de correos de confirmación y recuperación en producción (ver D-07) |

### 2.2 Funciones del producto (resumen)

| Grupo | Código | Funciones |
|---|---|---|
| Cuentas y acceso | AUT | Registro, inicio y cierre de sesión, recuperación de contraseña, eliminación de cuenta |
| Gestión de guiones | GUI | CRUD de guiones, categorías, pegar texto, importar .txt |
| Teleprompter | TEL | Desplazamiento automático, apariencia, espejo, pantalla completa, guía de lectura |
| Control de lectura | CTL | Tiempo, progreso, desplazamiento manual, atajos de teclado |
| Grabación | GRA | Permisos, vista previa, grabar, pausar, sincronizar, reproducir, descargar, informar formato |
| Interfaz y UX | UX | Tema claro y oscuro, navegación, errores comprensibles, guía de permisos |

### 2.3 Características de los usuarios

| Clase de usuario | Descripción | Implicaciones |
|---|---|---|
| Visitante | Persona sin sesión iniciada | Solo puede ver la página de inicio, registrarse, iniciar sesión y recuperar la contraseña |
| Usuario registrado | Estudiante, docente, expositor o creador de contenido con conocimientos básicos de navegador; sin conocimientos técnicos | La interfaz debe usarse sin manual, con textos claros en español |

Los dispositivos van desde computadoras de escritorio hasta celulares de gama media, con conexiones que pueden ser inestables.

### 2.4 Limitaciones

- Solo es una aplicación web; no hay apps nativas.
- La cámara y el micrófono solo funcionan con HTTPS o en `localhost`.
- El formato del video depende del navegador (MP4 o WebM).
- Las grabaciones se guardan en la memoria del navegador hasta que se descargan; la duración máxima depende del dispositivo.
- Los límites de los planes gratuitos de Vercel Hobby y Supabase Free están en la Sección 5 del documento de inicio.

### 2.5 Supuestos y dependencias

Se mantienen los supuestos S-01 a S-05 del documento de inicio. Además:
- S-06: Supabase Auth y PostgreSQL están disponibles. Si Supabase está pausado o caído, la gestión de guiones no funciona, y el sistema debe informarlo con un mensaje comprensible (RNF-FIA-03).
- S-07: el usuario tiene un correo electrónico válido.

## 3. Reglas de negocio

| ID | Regla | Requisitos afectados |
|---|---|---|
| RN-01 | Cada guion y cada categoría pertenecen a un único usuario. Ningún usuario puede ver, modificar ni eliminar datos de otro | RF-GUI-*, RNF-SEG-02 |
| RN-02 | El título del guion es obligatorio: de 1 a 150 caracteres, sin contar espacios al inicio o al final | RF-GUI-01, RF-GUI-02 |
| RN-03 | El contenido del guion es obligatorio (al menos un carácter que no sea espacio) y tiene un máximo de 150 000 caracteres (cerca de 20 000–25 000 palabras, según el supuesto S-03) | RF-GUI-01, RF-GUI-02, RF-GUI-09, RF-GUI-10 |
| RN-04 | Un guion puede tener **ninguna o una** categoría | RF-GUI-08 |
| RN-05 | El nombre de una categoría tiene de 1 a 50 caracteres y es único para cada usuario, sin distinguir mayúsculas de minúsculas | RF-GUI-07 |
| RN-06 | Al eliminar una categoría, sus guiones **no se eliminan**: pasan a "Sin categoría" | RF-GUI-07 |
| RN-07 | Eliminar un guion es definitivo y requiere confirmación explícita (no hay papelera en la versión 1.0) | RF-GUI-03 |
| RN-08 | Solo se importan archivos `.txt` codificados en UTF-8, de 1 MB como máximo, cuyo contenido cumpla la RN-03 | RF-GUI-10 |
| RN-09 | Rangos de lectura: velocidad de 1 a 10 niveles, con pasos de 1 (la equivalencia en píxeles por segundo se define en la Fase 3); tamaño de fuente de 24 a 120 px, con pasos de 4 px; interlineado de 1,0 a 3,0, con pasos de 0,1 | RF-TEL-03, RF-TEL-06, RF-TEL-07 |
| RN-10 | Las preferencias de lectura (velocidad, fuente, interlineado, colores, espejo) se guardan **por dispositivo**, no por guion ni en la base de datos | RF-TEL-12 |
| RN-11 | Los videos **nunca** se envían a un servidor. Se guardan solo en la memoria del navegador hasta que el usuario los descarga o los descarta | RF-GRA-*, RNF-SEG-07 |
| RN-12 | La cámara y el micrófono solo se solicitan tras una acción explícita del usuario y se liberan al detener la vista previa o al salir de la pantalla de grabación | RF-GRA-01, RF-GRA-10, RNF-PRO-01 |
| RN-13 | Solo los usuarios autenticados pueden acceder a la gestión de guiones, al teleprompter y a la grabación (ver D-08) | RF-AUT-05 |
| RN-14 | La contraseña debe tener al menos 8 caracteres e incluir letras y números | RF-AUT-01, RF-AUT-04 |

## 4. Interfaces externas

### 4.1 Interfaces de usuario

| Pantalla | Propósito | Requisitos |
|---|---|---|
| P-01 Inicio (pública) | Presentación breve y acceso a registro o inicio de sesión | RF-UX-02 |
| P-02 Registro / inicio de sesión / recuperación | Formularios de cuenta | RF-AUT-01 a 04 |
| P-03 Mis guiones | Lista, filtro por categoría y acciones | RF-GUI-05, 08 |
| P-04 Editor de guion | Crear o editar, pegar, importar, asignar categoría | RF-GUI-01, 02, 09, 10 |
| P-05 Categorías | Crear, renombrar y eliminar categorías | RF-GUI-07 |
| P-06 Teleprompter | Vista de lectura con controles | RF-TEL-*, RF-CTL-* |
| P-07 Grabación | Vista previa de la cámara, guion superpuesto y controles de grabación | RF-GRA-* |
| P-08 Revisión de la grabación | Reproducir, descargar o descartar | RF-GRA-07, 08, 09 |
| P-09 Cuenta | Cerrar sesión y eliminar cuenta | RF-AUT-03, 06 |

Los prototipos de estas pantallas se harán en la Fase 3.

### 4.2 Interfaces de hardware

Cámara y micrófono del dispositivo, a través del navegador. Teclado físico (atajos) y pantalla táctil (desplazamiento manual).

### 4.3 Interfaces de software

| Interfaz | Uso |
|---|---|
| MediaDevices `getUserMedia()` | Obtener el flujo de cámara y micrófono |
| MediaRecorder | Grabar el flujo; `isTypeSupported()` para elegir el formato |
| Fullscreen API | Pantalla completa |
| File API / FileReader | Leer el archivo `.txt` importado |
| Clipboard (pegado estándar) | Pegar texto en el editor |
| localStorage | Preferencias de lectura y tema |
| Supabase JS / SSR | Autenticación y acceso a datos |

### 4.4 Interfaces de comunicación

Solo HTTPS (TLS) entre el navegador, Vercel y Supabase. Los correos de cuenta se envían por SMTP desde Supabase (D-07).

## 5. Restricciones de diseño

| ID | Restricción | Origen |
|---|---|---|
| RD-01 | Framework Next.js (App Router) con TypeScript | Fase 1, aprobada |
| RD-02 | Estilos con Tailwind CSS y componentes basados en shadcn/ui | Fase 1, aprobada |
| RD-03 | Persistencia y autenticación con Supabase (PostgreSQL + Auth) | D-01, aprobada |
| RD-04 | Despliegue en Vercel (plan Hobby, uso no comercial) | D-05, aprobada |
| RD-05 | Sin almacenamiento de archivos en el servidor ni en la nube | Fase 1 y RN-11 |
| RD-06 | Interfaz solo en español | D-04, aprobada |
| RD-07 | Control de versiones con Git y GitHub | Prompt del proyecto |
| RD-08 | Sin servicios externos fuera de los aprobados (Vercel, Supabase, GitHub y el SMTP que se decida en D-07) | Prompt del proyecto |

## 6. Cumplimiento de normas

| Norma o marco | Aplicación | Grado |
|---|---|---|
| NTP-ISO/IEC 12207:2016 | Marco de referencia del ciclo de vida | Referencia voluntaria; correspondencia pendiente de contrastar con el texto oficial |
| ISO/IEC/IEEE 29148:2018 | Estructura y atributos de los requisitos | Referencia; sin afirmar conformidad plena |
| ISO/IEC 25010:2023 | Clasificación de los RNF | Referencia |
| WCAG 2.2, nivel AA (W3C) | Criterio de accesibilidad (RNF-INT-04) | Objetivo verificable con herramientas automáticas y revisión manual |
| Ley N.° 29733, Ley de Protección de Datos Personales (Perú) | Tratamiento del correo del usuario; derecho a eliminar la cuenta (RF-AUT-06) | Por analizar en la Fase 3 (documento de seguridad). Su aplicabilidad exacta a un proyecto académico no está verificada |

## 7. Verificación

Cada requisito indica en su catálogo su método de verificación (P, D, I o A). El diseño detallado de los casos de prueba se hará en la Fase 5, pero **cada requisito ya tiene un criterio de aceptación medible** que servirá como resultado esperado.

## 8. Decisiones de esta fase que requieren aprobación

### D-07 Método de autenticación

Lo verifiqué en la documentación de Supabase: el **servicio de correo integrado solo sirve para desarrollo**. Está limitado a unos pocos correos por hora (la tabla de límites de Supabase indica 2 por hora) y no garantiza la entrega. Cualquier método que envíe correos (confirmación de registro, recuperación de contraseña o enlace mágico) necesita en producción un **servicio SMTP propio**.

| Opción | Ventajas | Desventajas |
|---|---|---|
| **A. Correo + contraseña, con confirmación de correo y SMTP propio (recomendada)** | Es el método más conocido para los usuarios; permite recuperar la contraseña; el correo se confirma | Hay que configurar un proveedor SMTP con plan gratuito (se elige en la Fase 3) |
| B. Enlace mágico (sin contraseña) | No se guardan contraseñas | Cada inicio de sesión depende de que llegue el correo; también necesita SMTP; es más lento para el usuario |
| C. Inicio de sesión con Google (OAuth) | No necesita SMTP ni contraseñas | Hay que crear un proyecto en Google Cloud; excluye a quien no tenga cuenta de Google; comparte datos con un tercero |

**Recomendación: opción A.** Si se eligiera C, habría que reescribir RF-AUT-01, RF-AUT-04 y la RN-14.

### D-08 ¿Se puede usar la aplicación sin cuenta?

| Opción | Descripción |
|---|---|
| **A. No: todo requiere sesión (recomendada)** | Es coherente con D-01 y no amplía el alcance aprobado |
| B. Modo rápido sin cuenta | Pegar texto y leer o grabar sin guardar. Sería una funcionalidad nueva, no aprobada en la Fase 1 |

**Recomendación: opción A.** El modo rápido puede evaluarse para la versión 1.x.

### D-09 Eliminación de cuenta (RF-AUT-06)

El requisito "Protección de información personal" del proyecto, y el derecho de cancelación de la Ley N.° 29733, justifican que el usuario pueda eliminar su cuenta y todos sus datos. **No estaba en la lista de funcionalidades del prompt original**, por eso pido aprobación explícita. Recomendación: incluirlo con prioridad Importante.

## 9. Criterios de salida de la Fase 2

- [x] ERS, catálogos, historias de usuario, casos de uso y matriz de trazabilidad revisados.
- [x] Decisiones D-07, D-08 y D-09 tomadas.
- [x] Cada funcionalidad del prompt aparece en al menos un requisito (comprobado en la matriz, Sección 1).
- [x] Cada requisito tiene ID, descripción, prioridad, criterio de aceptación y método de verificación.

## 10. Control de cambios

| Versión | Fecha | Cambio | Autor |
|---|---|---|---|
| 0.1 | 2026-12-12 | Primer borrador | Equipo de ingeniería |
| 1.0 | 2026-12-12 | Aprobado sin observaciones; D-07, D-08 y D-09 resueltas según la recomendación | Responsable del proyecto |

## 11. Fuentes

- ISO/IEC/IEEE 29148:2018: https://www.iso.org/standard/72089.html · índice público (DIN): https://www.din.de/de/mitwirken/normenausschuesse/nia/veroeffentlichungen/wdc-beuth:din21:299567544/toc-3025650/download
- Supabase — SMTP propio: https://supabase.com/docs/guides/auth/auth-smtp · límites de Auth: https://supabase.com/docs/guides/auth/rate-limits · lista de verificación para producción: https://supabase.com/docs/guides/deployment/going-into-prod
