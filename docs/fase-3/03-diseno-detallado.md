# Diseño Detallado — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 3 — Diseño y arquitectura |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [Arquitectura](01-arquitectura.md) |

---

## 1. Estructura de módulos y carpetas

Organizada **por funcionalidad** (RNF-MAN-04). Cada módulo de `src/features/` agrupa su interfaz, su lógica, sus acciones del servidor y sus pruebas.

```
teleprompter-web/
├─ src/
│  ├─ app/                          # Rutas (Next.js App Router)
│  │  ├─ (public)/                  # Sin sesión
│  │  │  ├─ page.tsx                # P-01 Inicio
│  │  │  ├─ registro/page.tsx       # P-02
│  │  │  ├─ iniciar-sesion/page.tsx # P-02
│  │  │  ├─ recuperar/page.tsx      # P-02
│  │  │  ├─ ayuda/page.tsx          # Compatibilidad, permisos y atajos
│  │  │  └─ privacidad/page.tsx     # Aviso de privacidad (D-14)
│  │  ├─ (app)/                     # Requiere sesión (layout con verificación)
│  │  │  ├─ layout.tsx              # Navegación principal y comprobación del usuario
│  │  │  ├─ guiones/page.tsx        # P-03 Mis guiones
│  │  │  ├─ guiones/nuevo/page.tsx  # P-04 Editor (crear)
│  │  │  ├─ guiones/[id]/page.tsx   # P-04 Editor (editar)
│  │  │  ├─ guiones/[id]/leer/page.tsx    # P-06 Teleprompter
│  │  │  ├─ guiones/[id]/grabar/page.tsx  # P-07 y P-08 Grabación y revisión
│  │  │  ├─ categorias/page.tsx     # P-05
│  │  │  ├─ cuenta/page.tsx         # P-09
│  │  │  └─ nueva-contrasena/page.tsx
│  │  ├─ auth/confirm/route.ts      # Route Handler: verifica token_hash (registro y recuperación)
│  │  ├─ error.tsx · not-found.tsx · global-error.tsx  # RNF-FIA-04
│  │  └─ layout.tsx                 # Raíz: ThemeProvider, idioma "es"
│  ├─ features/
│  │  ├─ auth/        { components/, actions.ts, schemas.ts }
│  │  ├─ account/     { components/, actions.ts }
│  │  ├─ scripts/     { components/, actions.ts, repository.ts, schemas.ts, txt-importer.ts }
│  │  ├─ categories/  { components/, actions.ts, repository.ts, schemas.ts }
│  │  ├─ teleprompter/{ components/, scroll-engine.ts, preferences.ts, keyboard.ts, use-teleprompter.ts }
│  │  └─ recording/   { components/, media-access.ts, recorder.ts, mime.ts, file-name.ts, use-recording.ts }
│  ├─ components/
│  │  ├─ ui/          # Componentes de shadcn/ui (generados por la CLI)
│  │  └─ layout/      # Encabezado, menú, ThemeToggle, ConfirmDialog, NavigationGuard
│  ├─ lib/
│  │  ├─ supabase/    { server.ts, admin.ts (server-only), proxy.ts }
│  │  ├─ result.ts    # Tipo Result<T> y errores de dominio
│  │  ├─ errors.ts    # Catálogo de mensajes en español (§6.6)
│  │  └─ text.ts      # countChars(), normalizePastedText()
│  ├─ types/database.ts  # Tipos generados desde el esquema de Supabase
│  └─ proxy.ts        # Sesión, redirecciones y cabecera CSP con nonce
├─ supabase/migrations/0001_initial_schema.sql
├─ tests/ { unit/ (Vitest), e2e/ (Playwright), rls/ (pruebas de políticas) }
├─ docs/  (fases 1 a 7)
├─ .env.example · README.md · next.config.ts · eslint.config.mjs · vitest.config.ts · playwright.config.ts
└─ .github/workflows/ci.yml
```

`admin.ts` importa el paquete `server-only`, así que la compilación falla si algún componente del cliente lo usa (RNF-SEG-05).

## 2. Mapa de rutas

| Ruta | Pantalla | Acceso | Tipo de renderizado | RF |
|---|---|---|---|---|
| `/` | P-01 Inicio | Público (con sesión → redirige a `/guiones`) | Server Component | RF-UX-02 |
| `/registro` · `/iniciar-sesion` · `/recuperar` | P-02 | Solo visitantes | SC + formulario de cliente | RF-AUT-01/02/04 |
| `/auth/confirm` | — | Público | Route Handler (GET) | RF-AUT-01/04 |
| `/nueva-contrasena` | P-02 | Sesión de recuperación | SC + formulario | RF-AUT-04 |
| `/ayuda` · `/privacidad` | Ayuda y privacidad | Público | Estática | RF-GRA-09, RF-UX-04, RF-CTL-05, D-14 |
| `/guiones` | P-03 | Protegido | SC (lee con RLS) | RF-GUI-05/06/08 |
| `/guiones/nuevo` · `/guiones/[id]` | P-04 | Protegido | SC + editor de cliente | RF-GUI-01/02/04/09/10 |
| `/guiones/[id]/leer` | P-06 | Protegido | SC carga el guion → cliente | RF-TEL-*, RF-CTL-* |
| `/guiones/[id]/grabar` | P-07 y P-08 | Protegido | SC carga el guion → cliente | RF-GRA-* |
| `/categorias` | P-05 | Protegido | SC + formularios | RF-GUI-07 |
| `/cuenta` | P-09 | Protegido | SC + acciones | RF-AUT-03/06 |

Un `[id]` que no existe o que pertenece a otro usuario devuelve **404 en ambos casos** (RLS devuelve 0 filas), así no se revela si el guion existe.

## 3. Diagrama de clases (lógica de dominio y entidades)

```mermaid
classDiagram
    direction LR

    class Script {
        +string id
        +string title
        +string content
        +string|null categoryId
        +Date createdAt
        +Date updatedAt
    }
    class Category {
        +string id
        +string name
        +Date createdAt
        +number scriptCount
    }
    Category "0..1" <-- "0..*" Script : categoryId

    class ScriptRepository {
        <<servidor>>
        +list(filter: CategoryFilter) Script[]
        +getById(id) Script|null
        +create(input: ScriptInput) Script
        +update(id, input: ScriptInput) Script
        +remove(id) void
    }
    class CategoryRepository {
        <<servidor>>
        +listWithCounts() Category[]
        +create(name) Category
        +rename(id, name) Category
        +remove(id) void
    }
    ScriptRepository ..> Script
    CategoryRepository ..> Category

    class ReadingPreferences {
        <<value object>>
        +int speedLevel
        +int fontSizePx
        +number lineHeight
        +string textColor
        +string backgroundColor
        +bool mirror
        +bool readingGuide
    }
    class PreferencesStore {
        +load() ReadingPreferences
        +save(p: ReadingPreferences) void
    }
    PreferencesStore ..> ReadingPreferences

    class ScrollEngine {
        -number position
        -number maxPosition
        -number pxPerSecond
        -EngineState state
        -number elapsedMs
        +start() void
        +pause() void
        +toggle() void
        +reset() void
        +setSpeedLevel(level, lineHeightPx) void
        +setPosition(px) void
        +nudge(deltaPx) void
        +setBounds(maxPosition) void
        +tick(nowMs) void
        +getSnapshot() EngineSnapshot
        +subscribe(listener) Unsubscribe
    }
    class EngineSnapshot {
        <<value object>>
        +number position
        +number progress  "0–1"
        +number elapsedMs
        +EngineState state "paused | playing | finished"
    }
    ScrollEngine ..> EngineSnapshot

    class MediaAccessService {
        +isSecureContext() bool
        +requestStream() MediaStream
        +stop(stream) void
        +mapError(e) MediaErrorCode
    }
    class MimeTypeSelector {
        <<función pura>>
        +select(isTypeSupported) MimeChoice|null
    }
    class RecorderService {
        -MediaRecorder recorder
        -Blob[] chunks
        -RecorderState state
        +mimeType string
        +canPause bool
        +start(stream) void
        +pause() void
        +resume() void
        +stop() RecordingResult
        +onError(cb) void
    }
    class RecordingResult {
        +Blob blob
        +string url
        +string mimeType
        +number durationMs
        +bool downloaded
        +release() void
    }
    class FileNameBuilder {
        <<función pura>>
        +build(title, date, ext) string
    }
    class TxtImporter {
        +read(file: File) ImportResult
    }
    RecorderService ..> MimeTypeSelector
    RecorderService ..> RecordingResult
    RecordingResult ..> FileNameBuilder

    class RecordingController {
        <<hook useRecording>>
        +activateCamera()
        +deactivateCamera()
        +startRecording()
        +pauseRecording()
        +resumeRecording()
        +stopRecording()
        +download()
        +discard()
    }
    RecordingController --> MediaAccessService
    RecordingController --> RecorderService
    RecordingController --> ScrollEngine : sincroniza (RF-GRA-06)
```

**Cálculo de la velocidad** (RN-09, RF-TEL-03): la velocidad depende de la altura de línea, así el ritmo de lectura (líneas por segundo) no cambia al modificar el tamaño de la fuente.

```
pxPerSecond = lineHeightPx × 0,15 × speedLevel
lineHeightPx = fontSizePx × lineHeight
```

| Nivel | Líneas por minuto | Ejemplo con 48 px × 1,5 |
|---|---|---|
| 1 | 9 | 10,8 px/s |
| 3 (por defecto) | 27 | 32,4 px/s |
| 10 | 90 | 108 px/s |

Valores iniciales que **se calibrarán en la prueba de usabilidad** (RNF-INT-02); cualquier ajuste se registrará como cambio de diseño.

**Algoritmo de `tick` (por fotograma):**
1. `dt = min(now − last, 100 ms)`, para evitar saltos al volver de una pestaña en segundo plano.
2. Si `state = playing`: `position += pxPerSecond × dt / 1000`; `elapsedMs += dt` (RF-CTL-01).
3. Si `position ≥ maxPosition`: se limita a `maxPosition` y `state = finished` (RF-TEL-02).
4. `progress = maxPosition > 0 ? position / maxPosition : 1`, donde `maxPosition` = altura del texto − distancia de la guía de lectura al borde superior (RF-CTL-02: llega al 100 % cuando el final del texto alcanza la guía).
5. Se notifica a los suscriptores; la vista aplica `translate3d`.

El motor **no conoce el DOM**: recibe `now` y los límites desde fuera, así se prueba con Vitest usando tiempos simulados (RNF-MAN-03).

## 4. Diagramas de secuencia

### 4.1 Guardar guion (RF-GUI-01/02/04, RNF-SEG-02/03, RNF-FIA-01)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant E as ScriptEditor (cliente)
    participant SA as saveScript (Server Action)
    participant Z as scriptSchema (Zod)
    participant R as ScriptRepository
    participant SB as Supabase (API de datos + RLS)

    U->>E: Ctrl+S o botón "Guardar"
    E->>Z: validar (cliente)
    alt inválido
        Z-->>E: errores por campo
        E-->>U: muestra los errores (no se envía nada)
    else válido
        E->>E: estado = "Guardando…"
        E->>SA: saveScript({id?, title, content, categoryId})
        SA->>SA: getUser() en el servidor
        alt sin sesión
            SA-->>E: {ok:false, error:"SESSION_EXPIRED"}
        else con sesión
            SA->>Z: validar (servidor)
            SA->>R: create/update(input)
            R->>SB: INSERT/UPDATE (JWT del usuario)
            SB->>SB: RLS: auth.uid() = user_id y restricciones CHECK y FK
            alt correcto
                SB-->>R: fila
                R-->>SA: Script
                SA->>SA: revalidatePath("/guiones")
                SA-->>E: {ok:true, data}
                E-->>U: "Guardado" (y si era nuevo, URL /guiones/[id])
            else error de red o de la BD
                SB-->>R: error
                SA-->>E: {ok:false, error:"DB_UNAVAILABLE"}
                E-->>U: mensaje + "Reintentar" (el texto se conserva)
            end
        end
    end
```

### 4.2 Acceso a una ruta protegida (RF-AUT-05, RNF-SEG-06, ADR-07)

```mermaid
sequenceDiagram
    autonumber
    actor U as Navegador
    participant P as proxy.ts
    participant SBA as Supabase Auth
    participant L as (app)/layout.tsx
    participant PG as Página

    U->>P: GET /guiones (cookie de sesión)
    P->>P: genera nonce y cabecera CSP
    P->>SBA: valida y refresca la sesión (si caducó, rota los tokens)
    alt sin sesión válida
        P-->>U: 307 → /iniciar-sesion?next=/guiones
    else sesión válida
        P->>L: continúa (con las cookies actualizadas)
        L->>SBA: getUser() (2.ª verificación, en el servidor)
        alt usuario inválido
            L-->>U: redirect /iniciar-sesion
        else válido
            L->>PG: render con RLS
            PG-->>U: HTML
        end
    end
```

### 4.3 Grabar leyendo el guion (RF-GRA-01 a 06, RNF-PRO-01/02)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant V as RecordingView
    participant C as useRecording
    participant M as MediaAccessService
    participant B as Navegador (getUserMedia)
    participant RS as RecorderService
    participant SE as ScrollEngine

    U->>V: abre /guiones/[id]/grabar
    V-->>U: explicación + "Activar cámara" (sin pedir permisos)
    U->>V: pulsa "Activar cámara"
    V->>C: activateCamera()
    C->>M: requestStream()
    M->>B: getUserMedia({video 1280×720@30, audio con cancelación de eco})
    B-->>U: diálogo de permiso del navegador
    alt permiso concedido
        B-->>M: MediaStream
        M-->>C: stream
        C->>RS: MimeTypeSelector.select()
        C-->>V: vista previa (silenciada) + indicador de cámara + formato
    else error
        B-->>M: NotAllowedError / NotFoundError / NotReadableError
        M-->>C: código de error
        C-->>V: instrucciones específicas (RF-UX-04)
    end
    U->>V: "Grabar"
    V->>C: startRecording()
    C->>RS: start(stream) (timeslice 1000 ms)
    C->>SE: start()
    V-->>U: indicador rojo y duración
    opt pausa (si canPause)
        U->>C: pauseRecording()
        C->>RS: pause()
        C->>SE: pause()
    end
    U->>V: "Detener"
    V->>C: stopRecording()
    C->>RS: stop()
    C->>SE: pause()
    RS-->>C: RecordingResult (Blob + objectURL)
    C-->>V: estado = revisión (P-08)
```

## 5. Diagramas de estados

### 5.1 Teleprompter (`ScrollEngine`)

```mermaid
stateDiagram-v2
    [*] --> Pausado : cargar guion (posición 0, tiempo 0)
    Pausado --> Reproduciendo : start / Espacio
    Reproduciendo --> Pausado : pause / Espacio
    Reproduciendo --> Finalizado : position ≥ max
    Finalizado --> Pausado : reset / Inicio
    Finalizado --> Pausado : desplazamiento manual hacia atrás
    Pausado --> Pausado : reset / setPosition / cambiar preferencias
    Reproduciendo --> Reproduciendo : setSpeed / setPosition (manual)
```

### 5.2 Grabación (`useRecording`)

```mermaid
stateDiagram-v2
    [*] --> Inactivo
    Inactivo --> SolicitandoPermiso : "Activar cámara"
    SolicitandoPermiso --> Previsualizando : permiso concedido
    SolicitandoPermiso --> ErrorPermiso : denegado / sin dispositivo / en uso / contexto no seguro
    ErrorPermiso --> SolicitandoPermiso : "Reintentar"
    Previsualizando --> Inactivo : "Desactivar cámara" (libera las pistas)
    Previsualizando --> Grabando : "Grabar"
    Grabando --> EnPausa : "Pausar" [canPause]
    EnPausa --> Grabando : "Reanudar"
    Grabando --> Revision : "Detener"
    EnPausa --> Revision : "Detener"
    Grabando --> Revision : error de MediaRecorder [hay fragmentos]
    Grabando --> ErrorGrabacion : error [sin fragmentos]
    Revision --> Previsualizando : "Grabar de nuevo" [descargado o confirmado]
    Revision --> Inactivo : "Descartar" [descargado o confirmado]
    ErrorGrabacion --> Previsualizando : "Aceptar"
    note right of Revision
        Al salir de la pantalla en Grabando, EnPausa
        o Revision sin descargar → confirmación (RF-GRA-11).
        Al salir siempre → liberar pistas (RF-GRA-10)
        y revokeObjectURL.
    end note
```

## 6. Especificación de componentes

### 6.1 Server Actions

| Acción | Entrada (esquema Zod) | Salida | Errores posibles | RF |
|---|---|---|---|---|
| `signUp` | `{ email, password, passwordConfirm, acceptPrivacy: true }` | `Result<void>` | `VALIDATION`, `EMAIL_TAKEN`, `RATE_LIMITED`, `AUTH_UNAVAILABLE` | RF-AUT-01, D-14 |
| `signIn` | `{ email, password, next? }` | redirect | `INVALID_CREDENTIALS`, `EMAIL_NOT_CONFIRMED`, `RATE_LIMITED` | RF-AUT-02 |
| `signOut` | — | redirect `/` | — | RF-AUT-03 |
| `requestPasswordReset` | `{ email }` | `Result<void>` (siempre ok, para no revelar si el correo existe) | `RATE_LIMITED` | RF-AUT-04 |
| `updatePassword` | `{ password, passwordConfirm }` | redirect `/guiones` | `VALIDATION`, `SESSION_EXPIRED` | RF-AUT-04 |
| `deleteAccount` | `{ confirmation: "ELIMINAR" }` | redirect `/` | `VALIDATION`, `SERVER_ERROR` | RF-AUT-06 |
| `saveScript` | `{ id?, title, content, categoryId? }` | `Result<Script>` | `VALIDATION`, `NOT_FOUND`, `CATEGORY_NOT_FOUND`, `DB_UNAVAILABLE`, `SESSION_EXPIRED` | RF-GUI-01/02/04/08 |
| `deleteScript` | `{ id }` | `Result<void>` | `NOT_FOUND`, `DB_UNAVAILABLE` | RF-GUI-03 |
| `createCategory` · `renameCategory` | `{ id?, name }` | `Result<Category>` | `VALIDATION`, `DUPLICATE_NAME`, `DB_UNAVAILABLE` | RF-GUI-07 |
| `deleteCategory` | `{ id }` | `Result<void>` | `NOT_FOUND` | RF-GUI-07 |

`deleteAccount` es la **única** acción que usa el cliente administrador (clave *secret*). Siempre opera sobre el `user.id` de la sesión verificada; **nunca** recibe un ID de usuario desde el cliente.

### 6.2 Esquemas de validación (Zod), compartidos entre cliente y servidor

| Esquema | Reglas | RN |
|---|---|---|
| `titleSchema` | `trim()`; `countChars` de 1 a 150 | RN-02 |
| `contentSchema` | no vacío tras `trim()`; `countChars` ≤ 150 000 (no se recorta el contenido, se guarda tal cual) | RN-03 |
| `categoryNameSchema` | `trim()`; `countChars` de 1 a 50 | RN-05 |
| `passwordSchema` | ≥ 8 caracteres; al menos una letra y un dígito | RN-14 |
| `emailSchema` | formato de correo; `trim()`; en minúsculas | — |
| `txtFileSchema` | extensión `.txt` (o tipo `text/plain`); tamaño ≤ 1 048 576 bytes; UTF-8 válido (`TextDecoder` con `fatal: true`); el contenido cumple `contentSchema` | RN-08 |
| `preferencesSchema` | rangos de RN-09; colores `#RRGGBB` | RN-09, RN-10 |

`countChars(s) = [...s].length` cuenta puntos de código Unicode, igual que `char_length` en PostgreSQL. La unicidad de las categorías la garantiza la base de datos (índice único); el error `23505` se traduce a `DUPLICATE_NAME`.

**Contraseñas en Supabase:** en el panel de Auth se configura una longitud mínima de 8 y la regla de caracteres disponible más parecida a la RN-14. Así la regla se cumple aunque alguien llame a la API de Auth directamente (ver [04 §3](04-diseno-seguridad.md)).

### 6.3 Teleprompter

| Componente | Responsabilidad | RF |
|---|---|---|
| `TeleprompterView` | Contenedor a pantalla completa; aplica fuente, colores e interlineado; espejo con `scaleX(-1)` **solo en la capa del texto**; guía de lectura (franja al 35 % de la altura) con degradado de atenuación; texto con `white-space: pre-wrap` (sin HTML) | RF-TEL-01/06–09/11, RNF-SEG-04 |
| `ReaderControls` | Iniciar o pausar, reiniciar, velocidad (−/+), fuente, interlineado, colores (4 combinaciones predefinidas + selector), espejo, guía y pantalla completa. Se ocultan tras 3 s sin mover el ratón mientras se lee, y reaparecen al mover el ratón o tocar la pantalla | RF-TEL-03–10 |
| `ProgressBar` | Barra de progreso + porcentaje + tiempo `mm:ss`; se puede arrastrar (desplazamiento manual) | RF-CTL-01–03 |
| `useTeleprompter` | Conecta `ScrollEngine` ↔ rAF ↔ React (`useSyncExternalStore`); mide el contenido con `ResizeObserver` (recalcula `maxPosition` y conserva el progreso al cambiar la fuente) | RF-TEL-06, RNF-REN-01 |
| `keyboard.ts` | Mapa de atajos; ignora los eventos si el foco está en `input`, `textarea` o `contenteditable` | RF-CTL-04 |
| `ShortcutsDialog` | Ayuda de atajos (tecla `?`) | RF-CTL-05 |

**Combinaciones de color predefinidas** (contraste ≥ 7:1, RF-TEL-08): Blanco sobre negro (#FFFFFF/#000000, 21:1) · Amarillo sobre negro (#FFE600/#000000, ≈ 17:1) · Negro sobre blanco (#000000/#FFFFFF, 21:1) · Verde claro sobre azul noche (#B8F5C8/#0B1426, ≈ 15:1). Los contrastes se verificarán con una calculadora WCAG en la Fase 4. La advertencia de colores personalizados usa la fórmula de luminancia relativa de WCAG.

**Atajos de teclado (RF-CTL-04):**

| Tecla | Acción |
|---|---|
| Espacio | Iniciar o pausar |
| ↑ / ↓ | Velocidad +1 / −1 |
| + / − | Fuente +4 px / −4 px |
| Inicio | Reiniciar |
| M | Espejo |
| F | Pantalla completa |
| Esc | Salir de la pantalla completa (lo hace el navegador) o cerrar un diálogo |
| ? | Ayuda de atajos |
| ← / → (D-15) | Retroceder o avanzar una línea manualmente (RF-CTL-03) |

> Las flechas ← y → se incluyen como parte de RF-CTL-03 (decisión D-15, aprobada).

### 6.4 Grabación

| Componente | Responsabilidad | RF |
|---|---|---|
| `MediaAccessService` | `getUserMedia({ video: { width: {ideal: 1280}, height: {ideal: 720}, frameRate: {ideal: 30}, facingMode: "user" }, audio: { echoCancellation: true, noiseSuppression: true } })`; traduce los errores (`NotAllowedError`, `NotFoundError`, `NotReadableError`, `OverconstrainedError` → reintenta sin resolución ideal, `SecurityError`/contexto no seguro); `stop()` detiene **todas** las pistas | RF-GRA-01/02/10, RF-UX-04 |
| `MimeTypeSelector` | Lista de prioridad de ADR-05; devuelve `{ mimeType, extension: "mp4" \| "webm" }` o `null` | RF-GRA-09, RNF-COM-02 |
| `RecorderService` | `MediaRecorder` con `timeslice` de 1000 ms; acumula los fragmentos; `canPause = typeof MediaRecorder.prototype.pause === "function"`; calcula la duración sin contar las pausas | RF-GRA-03/04, RNF-FIA-02 |
| `RecordingView` | Vista previa `<video muted playsInline>` con el guion superpuesto en la mitad superior (cerca de la cámara), con fondo semitransparente y las preferencias de lectura; indicadores de cámara activa y de grabación (punto rojo + duración), visibles también en pantalla completa | RF-GRA-02/05, RNF-PRO-01 |
| `ReviewView` | `<video controls src=objectURL>`, formato, duración, Descargar, Grabar de nuevo y Descartar | RF-GRA-07/08 |
| `FileNameBuilder` | `slug(title)` (sin tildes, minúsculas, `-`, máximo 60 caracteres) + `_AAAA-MM-DD_HH-mm` (hora local) + `.ext` | RF-GRA-08 |
| `NavigationGuard` | `beforeunload` (cerrar o recargar la pestaña) + intercepción de los enlaces internos y del botón Atrás de la aplicación, con diálogo de confirmación cuando hay cambios sin guardar o un video sin descargar | RF-GUI-04, RF-GRA-11 |

> **Limitación conocida:** el App Router de Next.js no tiene una API oficial para bloquear la navegación. `NavigationGuard` intercepta los enlaces de la aplicación y usa `beforeunload` para el cierre de la pestaña. El botón Atrás del navegador se gestiona con `popstate` lo mejor posible. Se verificará en la Fase 5, y cualquier caso que no se cubra quedará documentado.

### 6.5 Importación de .txt (`TxtImporter`)

1. Se comprueban la extensión y el tamaño **antes** de leer el archivo.
2. Se lee como `ArrayBuffer` y se decodifica con `new TextDecoder("utf-8", { fatal: true })`; si falla, el archivo no es UTF-8 válido.
3. Se quita el BOM inicial, si lo hay, y los saltos de línea se normalizan a `\n`.
4. Se valida con `contentSchema`.
5. Si el editor ya tenía contenido, se pide confirmación antes de reemplazarlo (CU-07).

### 6.6 Catálogo de mensajes de error (RF-UX-03)

| Código | Mensaje (español) | Acción sugerida |
|---|---|---|
| `VALIDATION` | (Mensaje específico de cada campo) | Corregir el campo |
| `INVALID_CREDENTIALS` | "Correo o contraseña incorrectos." | Reintentar o "¿Olvidaste tu contraseña?" |
| `EMAIL_NOT_CONFIRMED` | "Aún no confirmaste tu correo. Revisa tu bandeja de entrada y la carpeta de spam." | Reenviar el correo |
| `EMAIL_TAKEN` | "Ya existe una cuenta con este correo." | Iniciar sesión o recuperar la contraseña |
| `RATE_LIMITED` | "Demasiados intentos. Espera unos minutos y vuelve a intentarlo." | Esperar |
| `SESSION_EXPIRED` | "Tu sesión expiró. Inicia sesión de nuevo; tu texto se mantiene en esta pantalla." | Iniciar sesión |
| `DB_UNAVAILABLE` / `AUTH_UNAVAILABLE` | "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo." | Reintentar |
| `NOT_FOUND` | "No encontramos este guion." | Volver a Mis guiones |
| `DUPLICATE_NAME` | "Ya tienes una categoría con ese nombre." | Cambiar el nombre |
| `CAM_DENIED` | "No diste permiso para usar la cámara o el micrófono." | Instrucciones según el navegador |
| `CAM_NOT_FOUND` | "No encontramos una cámara o un micrófono conectados." | Conectar el dispositivo |
| `CAM_IN_USE` | "Otra aplicación está usando la cámara. Ciérrala e inténtalo de nuevo." | Reintentar |
| `INSECURE_CONTEXT` | "La cámara solo funciona en conexiones seguras (https)." | Abrir la versión https |
| `REC_UNSUPPORTED` | "Este navegador no permite grabar video. Usa Chrome, Edge, Firefox o Safari actualizados." | Ver Ayuda |
| `REC_FAILED` | "La grabación se interrumpió. Puedes revisar lo grabado hasta ahora." | Revisar o descargar |
| `SERVER_ERROR` | "Ocurrió un error inesperado. Inténtalo de nuevo." | Reintentar |

Los errores técnicos solo se registran en el servidor (`console.error` en los registros de Vercel). Nunca se muestran al usuario ni se registran contraseñas, tokens ni contenido de guiones (ver [04](04-diseno-seguridad.md)).

## 7. Estándares de programación

| Ámbito | Norma |
|---|---|
| Idioma | Código (identificadores) en **inglés**; textos de la interfaz, comentarios de negocio y documentación en **español**. Las rutas URL en español (`/guiones`), porque son visibles para el usuario |
| Nombres | Componentes en `PascalCase`; funciones y variables en `camelCase`; archivos en `kebab-case`; constantes en `UPPER_SNAKE_CASE` |
| Tipos | `strict: true`; sin `any` (regla de ESLint); tipos de la BD generados con la CLI de Supabase |
| Componentes | Server Components por defecto; `"use client"` solo donde hay interacción o API del navegador |
| Errores | Las acciones devuelven `Result<T>` y no lanzan excepciones hacia el cliente; códigos de §6.6 |
| Seguridad | Prohibido `dangerouslySetInnerHTML` con datos del usuario (regla de ESLint); `admin.ts` con `server-only` |
| Git | Rama `main` protegida; ramas `feat/…`, `fix/…`, `docs/…`; commits en formato *Conventional Commits*, en español (`feat(guiones): crear guion`) |
| Pruebas | Cada módulo de dominio tiene su `*.test.ts`; cada RF esencial, al menos una prueba E2E o de integración (Fase 5) |

## 8. Trazabilidad: requisitos → componentes de diseño

| RF | Componentes de diseño |
|---|---|
| RF-AUT-01 a 04 | `features/auth` (signUp, signIn, signOut, requestPasswordReset, updatePassword), `/auth/confirm`, Supabase Auth + Brevo |
| RF-AUT-05 | `proxy.ts`, `(app)/layout.tsx` (ADR-07) |
| RF-AUT-06 | `features/account/deleteAccount`, `lib/supabase/admin.ts`, `ON DELETE CASCADE` |
| RF-GUI-01/02/04 | `ScriptEditor`, `saveScript`, `ScriptRepository`, `scriptSchema`, `NavigationGuard` |
| RF-GUI-03 | `deleteScript`, `ConfirmDialog` |
| RF-GUI-05/06 | `/guiones` (SC), `ScriptList`, `ScriptCard` |
| RF-GUI-07 | `/categorias`, acciones de categorías, `CategoryRepository`, índice único |
| RF-GUI-08 | `CategorySelect`, `CategoryFilter`, FK compuesta |
| RF-GUI-09 | `ScriptEditor` (`<textarea>`: el pegado ya es texto plano), `normalizePastedText` |
| RF-GUI-10 | `TxtImporter`, `txtFileSchema` |
| RF-TEL-01 a 11 | `TeleprompterView`, `ReaderControls`, `ScrollEngine`, `useTeleprompter` |
| RF-TEL-12 | `PreferencesStore`, `preferencesSchema` |
| RF-CTL-01 a 03 | `ScrollEngine` (elapsed, progress, setPosition y nudge), `ProgressBar` |
| RF-CTL-04/05 | `keyboard.ts`, `ShortcutsDialog` |
| RF-GRA-01/02/10 | `MediaAccessService`, `RecordingView`, `useRecording` |
| RF-GRA-03/04 | `RecorderService` |
| RF-GRA-05/06 | `RecordingView` + `ScrollEngine` (sincronizado por `useRecording`) |
| RF-GRA-07/08 | `ReviewView`, `FileNameBuilder` |
| RF-GRA-09 | `MimeTypeSelector`, `/ayuda` |
| RF-GRA-11 | `NavigationGuard`, `ConfirmDialog`, estado `downloaded` |
| RF-UX-01 | `ThemeProvider` (next-themes), `ThemeToggle` |
| RF-UX-02 | `AppHeader` y menú móvil (`Sheet` de shadcn/ui) |
| RF-UX-03 | `lib/errors.ts`, `error.tsx`, `global-error.tsx` |
| RF-UX-04 | `PermissionHelp` (instrucciones según el navegador y el código de error), `/ayuda` |

La columna "Diseño (F3)" de la [matriz de trazabilidad](../fase-2/06-matriz-trazabilidad.md) remite a esta tabla.
