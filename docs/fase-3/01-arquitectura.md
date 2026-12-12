# Documento de Arquitectura de Software — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 3 — Diseño y arquitectura |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Estado | **APROBADO** el 2026-12-12. Decisiones D-10 a D-15 aprobadas según la recomendación |
| Entradas | [Documento de inicio v1.0](../fase-1/01-documento-inicio-proyecto.md) · [ERS v1.0](../fase-2/01-ERS.md) |

## Documentos de la Fase 3

| N.° | Documento | Contenido |
|---|---|---|
| 01 | Este documento | Vista general, decisiones de arquitectura (ADR), tecnologías y versiones, diagramas de casos de uso, componentes y despliegue |
| 02 | [Diseño de datos](02-diseno-datos.md) | Diagrama entidad-relación, esquema SQL, políticas RLS y diccionario de datos |
| 03 | [Diseño detallado](03-diseno-detallado.md) | Módulos y carpetas, rutas, diagrama de clases, diagramas de secuencia y de estados, especificación de componentes, trazabilidad hacia el diseño |
| 04 | [Diseño de seguridad](04-diseno-seguridad.md) | Amenazas, controles, cabeceras, sesiones, secretos y datos personales |
| 05 | [Prototipos de interfaz](05-prototipos.html) | Wireframes de las pantallas P-01 a P-09 (abrir en el navegador) |

Los diagramas UML están escritos en **Mermaid**: GitHub y VS Code los muestran como imágenes. Solo se incluyen los que responden a una necesidad de diseño (ver la Sección 9).

---

## 1. Objetivos de la arquitectura

Ordenados por prioridad. Salen de los requisitos aprobados.

| N.° | Objetivo | Requisitos que lo originan |
|---|---|---|
| 1 | **Privacidad por diseño:** el video y el audio nunca salen del navegador; la cámara solo se activa con el consentimiento del usuario | RN-11, RN-12, RNF-SEG-07, RNF-PRO-01/02 |
| 2 | **Aislamiento de datos por usuario** garantizado por la base de datos (RLS), no solo por la aplicación | RN-01, RNF-SEG-02 |
| 3 | **Fluidez del teleprompter** también en móviles de gama media | RNF-REN-01, RNF-REN-05 |
| 4 | **Compatibilidad de grabación** entre navegadores mediante detección de capacidades | RNF-COM-01/02 |
| 5 | **Costo cero** y despliegue sencillo en Vercel | R-01, D-05, RNF-FLE-01 |
| 6 | **Mantenibilidad:** módulos por funcionalidad y lógica de dominio que se pueda probar sin el navegador | RNF-MAN-01 a 05 |

## 2. Vista general

La aplicación tiene **dos mitades con responsabilidades muy distintas**:

1. **Gestión de cuentas y guiones:** es una aplicación web clásica que lee y escribe datos. Usa el servidor (Next.js en Vercel) y la base de datos (Supabase).
2. **Teleprompter y grabación:** son **100 % cliente**. Se ejecutan en el navegador con las API web (requestAnimationFrame, MediaDevices, MediaRecorder y Fullscreen) y no hablan con el servidor salvo para cargar el guion.

Por eso se propone esta arquitectura:

> **Monolito modular full-stack con Next.js (App Router)**, desplegado como una sola aplicación en Vercel, con **Backend-as-a-Service** (Supabase) para la autenticación y la persistencia, y la lógica de medios aislada en el cliente.

## 3. Decisiones de arquitectura (ADR)

Cada decisión indica el contexto, la decisión, las alternativas descartadas y las consecuencias.

### ADR-01 Next.js App Router como framework único (frontend y backend)
- **Contexto:** RD-01; despliegue en Vercel; un solo desarrollador.
- **Decisión:** una sola aplicación Next.js. Las páginas de lectura de datos son *Server Components*; las mutaciones son *Server Actions*; solo hay un *Route Handler*, el de confirmación de correo.
- **Alternativas descartadas:** un frontend y una API separados (por ejemplo, Vite más Express): duplica despliegue y configuración sin beneficio para este alcance.
- **Consecuencias:** un único repositorio y despliegue. La lógica del servidor queda en funciones serverless (límite de 300 s, más que suficiente porque las operaciones duran milisegundos).

### ADR-02 Supabase como Backend-as-a-Service, sin API REST propia
- **Contexto:** D-01; RLS exigido por RNF-SEG-02.
- **Decisión:** el servidor de Next.js habla con Supabase usando la **sesión del usuario** (clave *publishable* más una cookie de sesión), de modo que **RLS se aplica en cada consulta**. La clave *secret* (privilegiada) se usa en un solo lugar, en el servidor: eliminar la cuenta (RF-AUT-06).
- **Alternativas descartadas:** un ORM con conexión directa a PostgreSQL (Prisma o Drizzle): se saltaría RLS, porque la conexión usa un rol privilegiado, y el aislamiento dependería solo del código.
- **Consecuencias:** la seguridad de los datos depende de unas políticas RLS correctas, así que estas tienen pruebas dedicadas (RNF-SEG-02).

### ADR-03 Mutaciones con Server Actions y validación compartida con Zod
- **Decisión:** cada mutación es una Server Action que (1) comprueba el usuario en el servidor, (2) valida con un esquema Zod (el mismo esquema que usa el formulario del cliente), (3) llama a Supabase y (4) devuelve un resultado tipado `{ ok, data } | { ok: false, error }` con mensajes en español.
- **Consecuencias:** se cumple RNF-SEG-03 (validación en el servidor) sin duplicar reglas. La base de datos tiene además restricciones CHECK como última barrera.

### ADR-04 Motor de desplazamiento propio con `transform`, no con `scrollTop`
- **Contexto:** RNF-REN-01 pide 55 fps o más; a velocidades bajas, el desplazamiento nativo (`scrollTop`) redondea a píxeles enteros y produce saltos.
- **Decisión:** un `ScrollEngine` de TypeScript puro (sin React ni DOM, fácil de probar) calcula la posición con decimales en cada `requestAnimationFrame`. La vista aplica `transform: translate3d(0, -y px, 0)`, que acelera la GPU. El desplazamiento manual (rueda, gesto táctil, arrastre de la barra de progreso y teclado) modifica la posición del motor (RF-CTL-03).
- **Alternativas descartadas:** el desplazamiento nativo con `scrollTop` (saltos a baja velocidad) y las animaciones CSS (no permiten cambiar la velocidad ni la posición en caliente).
- **Consecuencias:** hay que implementar a mano el desplazamiento manual y una barra de progreso que se pueda arrastrar y que haga de barra de desplazamiento. Se debe probar con atención en táctil.

### ADR-05 Grabación local con MediaRecorder y formato elegido en tiempo de ejecución
- **Decisión:** `RecorderService` elige el primer tipo compatible de esta lista: `video/mp4;codecs=avc1.42E01E,mp4a.40.2` → `video/mp4` → `video/webm;codecs=vp9,opus` → `video/webm;codecs=vp8,opus` → `video/webm`. Graba en fragmentos de 1 s (`timeslice`) y, al detener, junta los fragmentos en un `Blob` local.
- **El video graba solo la cámara y el micrófono; el guion NO aparece en el video** (el guion se superpone solo en la pantalla). Ver la decisión D-12.
- **Consecuencias:** sin servidores de medios ni costos; el límite práctico es la memoria del dispositivo (RNF-REN-04 se verifica en la Fase 5).

### ADR-06 Preferencias en `localStorage`
- RN-10: las preferencias de lectura y el tema son propios de cada dispositivo. Se guardan con una versión de esquema y se validan con Zod al leerlas; si hay datos corruptos, se usan los valores por defecto.

### ADR-07 Protección de rutas en dos capas
- **Capa 1:** `proxy.ts` (el antiguo *middleware*, renombrado en Next.js 16) refresca la cookie de sesión de Supabase y redirige a `/iniciar-sesion` las rutas protegidas sin sesión.
- **Capa 2:** cada página y cada Server Action protegida **vuelve a comprobar el usuario en el servidor** antes de acceder a los datos. El proxy no se considera barrera suficiente por sí solo.

### ADR-08 Dos proyectos de Supabase: desarrollo/pruebas y producción
- El plan gratuito permite **2 proyectos activos**. Se usará uno para desarrollo y pruebas y otro para producción, así las pruebas E2E nunca tocan datos reales. El esquema se aplica a ambos con las mismas migraciones SQL (RNF-FLE-03). Ver D-13.

## 4. Tecnologías y versiones

Versiones verificadas en el registro npm el 2026-12-12. Se fijarán con `package-lock.json` en la Fase 4; si al instalar hay una versión de parche más nueva, se registrará en el historial de cambios.

| Capa | Tecnología | Versión | Licencia | Justificación |
|---|---|---|---|---|
| Framework | Next.js (App Router) | 16.5.1 | MIT | ADR-01 |
| UI | React / React DOM | 19.3.1 | MIT | Requerido por Next.js |
| Lenguaje | **TypeScript** | **6.0.3** | Apache-2.0 | **D-11:** TypeScript 7 solo funciona con Next.js mediante la opción `experimental.useTypeScriptCli` y todavía no expone la API de compilador que usa el verificador de tipos de Next.js |
| Estilos | Tailwind CSS | 4.3.5 | MIT | RD-02 |
| Componentes | shadcn/ui (CLI) | 4.24.1 | MIT | RD-02; el código de los componentes se copia al repositorio |
| Tema | next-themes | 0.4.6 | MIT | RF-UX-01: tema del sistema, tema manual y sin parpadeo al cargar |
| Validación | Zod | 4.6.7 | MIT | ADR-03 |
| Datos y autenticación | @supabase/supabase-js | 2.120.0 | MIT | ADR-02 |
| Sesión SSR | @supabase/ssr | 0.12.7 | MIT | Cookies de sesión en Next.js (ADR-07) |
| Pruebas unitarias | Vitest + Testing Library (React) | 5.1.2 / 16.3.3 | MIT | RNF-MAN-03 |
| Pruebas E2E | Playwright | 1.66.0 | Apache-2.0 | Admite cámara y micrófono simulados en Chromium (`--use-fake-device-for-media-stream`) |
| Accesibilidad | @axe-core/playwright | 4.14.1 | MPL-2.0 | RNF-INT-04 |
| Calidad de código | ESLint / Prettier | 10.17.0 / 3.10.2 | MIT | RNF-MAN-02 |
| Correo (SMTP) | **Brevo (plan gratuito)** | Servicio | — | **D-10:** 300 correos/día y permite un remitente verificado sin dominio propio |
| CI | GitHub Actions | Servicio | — | Lint, tipos y pruebas en cada *push* (incluido en GitHub) |

**Claves de Supabase:** se usará el sistema nuevo de claves *publishable* y *secret*. Según la documentación de Supabase, las claves heredadas `anon` y `service_role` se retiran hacia finales de 2026 o principios de 2027 (las fuentes no coinciden en la fecha).

## 5. Diagrama de casos de uso

```mermaid
flowchart LR
    V(["👤 Visitante"])
    U(["👤 Usuario registrado"])
    SB[["⚙️ Supabase<br/>(Auth + BD)"]]
    NAV[["⚙️ Navegador<br/>(cámara, micrófono,<br/>MediaRecorder)"]]

    subgraph SIS["Teleprompter Web"]
        CU01((CU-01 Registrarse))
        CU02((CU-02 Iniciar sesión))
        CU04((CU-04 Recuperar contraseña))
        CU03((CU-03 Cerrar sesión))
        CU05((CU-05 Eliminar cuenta))
        CU06((CU-06 Crear guion))
        CU07((CU-07 Importar .txt))
        CU08((CU-08 Editar guion))
        CU09((CU-09 Eliminar guion))
        CU10((CU-10 Consultar guiones))
        CU11((CU-11 Gestionar categorías))
        CU12((CU-12 Leer con teleprompter))
        CU13((CU-13 Grabar video leyendo))
        CU14((CU-14 Revisar y descargar))
    end

    V --- CU01 & CU02 & CU04
    U --- CU03 & CU05 & CU06 & CU08 & CU09 & CU10 & CU11 & CU12 & CU13 & CU14
    CU07 -. "«extend»" .-> CU06
    CU07 -. "«extend»" .-> CU08
    CU13 -. "«include»" .-> CU12
    CU01 & CU02 & CU04 & CU05 & CU06 & CU08 & CU09 & CU10 & CU11 --- SB
    CU12 & CU13 & CU14 --- NAV
```

> Mermaid no tiene un tipo nativo para diagramas de casos de uso UML; este se representa con un diagrama de flujo, usando la misma notación (actores, casos de uso como elipses, «include» y «extend»).

## 6. Diagrama de componentes

```mermaid
flowchart TB
    subgraph Browser["Navegador (cliente)"]
        direction TB
        subgraph UI["Capa de presentación (React / shadcn/ui)"]
            PagesPub["Páginas públicas<br/>inicio, auth, ayuda"]
            PagesApp["Páginas protegidas<br/>guiones, categorías, cuenta"]
            TelUI["TeleprompterView<br/>+ ReaderControls"]
            RecUI["RecordingView<br/>+ ReviewView"]
        end
        subgraph Domain["Lógica de dominio del cliente (TypeScript puro)"]
            SE["ScrollEngine"]
            RS["RecorderService"]
            MAS["MediaAccessService"]
            PS["PreferencesStore"]
            TI["TxtImporter"]
            UT["Utilidades: MimeTypeSelector,<br/>FileNameBuilder, formatElapsed"]
        end
        WebAPIs[["API web: rAF, MediaDevices,<br/>MediaRecorder, Fullscreen,<br/>localStorage, File"]]
        TelUI --> SE & PS
        RecUI --> RS & MAS & SE
        PagesApp --> TI
        SE & RS & MAS & PS & TI --> WebAPIs
        RS --> UT
    end

    subgraph Vercel["Vercel — servidor Next.js"]
        Proxy["proxy.ts<br/>(sesión + redirecciones + CSP)"]
        RSC["Server Components<br/>(lectura de datos)"]
        SA["Server Actions<br/>(mutaciones + Zod)"]
        RH["Route Handler<br/>/auth/confirm"]
        SBServer["lib/supabase/server<br/>(clave publishable + cookie)"]
        SBAdmin["lib/supabase/admin<br/>(clave secret, solo eliminar cuenta)"]
        Repo["Repositorios<br/>scripts, categories"]
        RSC & SA --> Repo --> SBServer
        SA --> SBAdmin
        RH --> SBServer
    end

    subgraph Supabase["Supabase"]
        Auth["Auth"]
        PGREST["API de datos (PostgREST)"]
        DB[("PostgreSQL<br/>+ RLS")]
        PGREST --> DB
    end
    SMTP[["Brevo SMTP"]]

    PagesPub & PagesApp -- HTTPS --> Proxy
    Proxy --> RSC & SA & RH
    SBServer --> Auth & PGREST
    SBAdmin --> Auth
    Auth --> SMTP
```

**Regla de dependencias:** la presentación depende del dominio; el dominio del cliente **no** depende de React ni de Supabase; los repositorios son el único lugar que conoce las tablas.

## 7. Diagrama de despliegue

```mermaid
flowchart LR
    subgraph Dev["Equipo del desarrollador"]
        IDE["Código fuente<br/>Node.js 26 / npm"]
    end
    subgraph GH["GitHub"]
        Repo[("Repositorio Git")]
        GHA["GitHub Actions<br/>lint, tipos, pruebas"]
    end
    subgraph VC["Vercel (plan Hobby)"]
        CDN["Red de borde / CDN<br/>HTTPS + HSTS<br/>recursos estáticos"]
        FN["Vercel Functions<br/>(runtime Node.js)<br/>servidor Next.js"]
        ENV[/"Variables de entorno<br/>por entorno"/]
    end
    subgraph SBP["Supabase (plan gratuito)"]
        SBdev["Proyecto DEV/TEST<br/>Auth + PostgreSQL"]
        SBprod["Proyecto PROD<br/>Auth + PostgreSQL"]
    end
    BREVO["Brevo<br/>SMTP"]
    subgraph Client["Dispositivo del usuario"]
        BR["Navegador<br/>Chrome / Edge / Firefox / Safari"]
        CAM[["Cámara y micrófono"]]
        DISK[("Carpeta de descargas")]
    end

    IDE -- "git push" --> Repo
    Repo --> GHA
    Repo -- "despliegue automático<br/>(vista previa y producción)" --> VC
    BR -- "HTTPS" --> CDN --> FN
    FN -- "HTTPS (vista previa)" --> SBdev
    FN -- "HTTPS (producción)" --> SBprod
    SBprod & SBdev -- "SMTP/TLS" --> BREVO
    BR --- CAM
    BR -- "descarga local<br/>(el video no sale del dispositivo)" --> DISK
```

| Entorno | Rama Git | URL | Supabase |
|---|---|---|---|
| Local | cualquiera | `http://localhost:3000` (contexto seguro para la cámara) | DEV/TEST |
| Vista previa | ramas de funcionalidad | `*.vercel.app` (generada por Vercel) | DEV/TEST |
| Producción | `main` | `<proyecto>.vercel.app` | PROD |

## 8. Interfaces de comunicación

| Origen → destino | Protocolo | Contenido | Autenticación |
|---|---|---|---|
| Navegador → Vercel | HTTPS | Páginas, Server Actions (POST) y recursos | Cookie de sesión de Supabase (`Secure`, `SameSite=Lax`) |
| Vercel → Supabase Auth / API de datos | HTTPS | Consultas y gestión de sesión | Clave *publishable* más el JWT del usuario (RLS) |
| Vercel → Supabase Auth Admin | HTTPS | Eliminar el usuario | Clave *secret*, solo en el servidor |
| Supabase Auth → Brevo | SMTP con TLS | Correos de confirmación y recuperación | Credenciales SMTP guardadas en Supabase, no en el repositorio |
| Navegador → cámara y micrófono | API local | Flujo de medios | Permiso del usuario |

**El navegador no se conecta directamente a Supabase:** toda la comunicación pasa por el servidor de Next.js. Así se simplifica la CSP (`connect-src 'self'`) y se centraliza la validación.

## 9. Diagramas evaluados

| Diagrama | ¿Se incluye? | Necesidad de diseño que cubre | Ubicación |
|---|---|---|---|
| Casos de uso | Sí | Alcance funcional y actores | Sección 5 |
| Componentes | Sí | Separación de responsabilidades y dependencias | Sección 6 |
| Despliegue | Sí | Entornos, Vercel, Supabase y flujo de los medios | Sección 7 |
| Clases | Sí, **solo la lógica de dominio del cliente** y las entidades | Es la única parte con objetos con estado y comportamiento | [03 §3](03-diseno-detallado.md) |
| Entidad-relación | Sí | Modelo de datos | [02 §1](02-diseno-datos.md) |
| Secuencia | Sí, **3 flujos críticos** | Guardar guion (validación y RLS), autenticación (proxy), grabación sincronizada | [03 §4](03-diseno-detallado.md) |
| Estados | Sí (no estaba en la lista del prompt) | El teleprompter y la grabación son máquinas de estados; sin este diagrama hay ambigüedad en RF-GRA-06 y RF-GRA-11 | [03 §5](03-diseno-detallado.md) |
| Actividad, paquetes, objetos | No | No aportan información que no esté ya en los diagramas anteriores | — |

## 10. Decisiones de esta fase que requieren aprobación

| ID | Decisión | Propuesta | Alternativa |
|---|---|---|---|
| **D-10** | Proveedor SMTP para los correos de cuenta | **Brevo gratuito**: 300 correos/día; permite un remitente verificado con un correo propio, sin comprar dominio | Resend gratuito (100/día; requiere verificar un dominio propio, ~US$ 10–15/año) |
| **D-11** | Versión de TypeScript | **6.0.3**, compatible con el verificador de tipos por defecto de Next.js | 7.0.2 con la opción experimental `useTypeScriptCli` |
| **D-12** | Contenido del video | **Solo cámara y micrófono**; el guion se ve en pantalla pero no se graba | Grabar también el guion superpuesto. Requeriría componer el video en un canvas: más complejo y con menor rendimiento |
| **D-13** | Entornos de base de datos | **2 proyectos de Supabase** (DEV/TEST y PROD) | Un solo proyecto (las pruebas E2E se harían sobre datos de producción) |
| **D-14** | Aviso de privacidad | **Página estática "Privacidad"** que explica qué datos se tratan (solo el correo), con enlace en el registro y una casilla de aceptación. Lo justifican RNF-SEG-11 y la Ley 29733 | No incluirlo |
| **D-15** | Atajos ← / → | **Incluirlos** como parte de RF-CTL-03: retroceder o avanzar una línea con el teclado (accesibilidad, RNF-INT-04) | Solo los atajos de RF-CTL-04 |

**Riesgo asociado a D-10:** un remitente con un correo gratuito (por ejemplo, Gmail) que se envía a través de Brevo puede acabar en la carpeta de spam por las políticas DMARC de los proveedores de correo. Mitigación: el mensaje de registro dice "revisa tu carpeta de spam" y, si es necesario, se compra un dominio más adelante (mantenimiento adaptativo).

## 11. Criterios de salida de la Fase 3

- [x] Arquitectura, diseño de datos, diseño detallado, seguridad y prototipos revisados.
- [x] Decisiones D-10 a D-14 tomadas.
- [x] Todo RF tiene al menos un componente de diseño asignado ([03 §8](03-diseno-detallado.md)).

## 12. Control de cambios

| Versión | Fecha | Cambio | Autor |
|---|---|---|---|
| 0.1 | 2026-12-12 | Primer borrador | Equipo de ingeniería |
| 1.0 | 2026-12-12 | Aprobado sin observaciones (D-10 Brevo, D-11 TS 6.0.3, D-12 solo cámara, D-13 dos proyectos, D-14 aviso de privacidad, D-15 atajos ←/→) | Responsable del proyecto |

## 13. Fuentes

- Next.js — TypeScript 7 y `useTypeScriptCli`: https://nextjs.org/docs/app/api-reference/config/next-config-js/useTypeScriptCli · actualización a la versión 16: https://nextjs.org/docs/app/building-your-application/upgrading/version-16
- Supabase — claves de API: https://supabase.com/docs/guides/api/api-keys · migración a las claves nuevas: https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Brevo — SMTP gratuito: https://www.brevo.com/free-smtp-server/
- Resend — límites: https://resend.com/docs/knowledge-base/resend-sending-limits
- Supabase — límites del plan gratuito: https://supabase.com/pricing
- Versiones: registro npm (`npm view`), consultado el 2026-12-12.
