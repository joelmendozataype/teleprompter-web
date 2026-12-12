# Diseño de Datos — Teleprompter Web

| Campo | Valor |
|---|---|
| Fase | 3 — Diseño y arquitectura |
| Versión | 1.0 (aprobada el 2026-12-12) |
| Fecha | 2026-12-12 |
| Documento padre | [Arquitectura](01-arquitectura.md) |
| Motor | PostgreSQL gestionado por Supabase |

## 0. Qué datos se guardan (y cuáles no)

| Dato | Dónde | Motivo |
|---|---|---|
| Cuenta (correo y hash de la contraseña) | `auth.users` (lo gestiona Supabase Auth; **no** se modela aquí) | D-01, D-07 |
| Guiones | `public.scripts` | RF-GUI-* |
| Categorías | `public.categories` | RF-GUI-07/08 |
| Preferencias de lectura y tema | `localStorage` del navegador | RN-10, ADR-06 |
| Videos | **Ningún almacenamiento**: solo la memoria del navegador hasta que se descargan | RN-11 |

No se crea una tabla `profiles`: la aplicación no necesita más datos personales que el correo (RNF-SEG-11).

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    AUTH_USERS ||--o{ CATEGORIES : "posee"
    AUTH_USERS ||--o{ SCRIPTS : "posee"
    CATEGORIES |o--o{ SCRIPTS : "clasifica"

    AUTH_USERS {
        uuid id PK "gestionado por Supabase Auth"
        text email "único"
    }
    CATEGORIES {
        uuid id PK
        uuid user_id FK "→ auth.users.id, ON DELETE CASCADE"
        text name "1–50 caracteres, único por usuario (sin distinguir mayúsculas)"
        timestamptz created_at
        timestamptz updated_at
    }
    SCRIPTS {
        uuid id PK
        uuid user_id FK "→ auth.users.id, ON DELETE CASCADE"
        uuid category_id FK "NULL = Sin categoría; → categories(id, user_id)"
        text title "1–150 caracteres"
        text content "1–150 000 caracteres"
        timestamptz created_at
        timestamptz updated_at
    }
```

**Cardinalidades:**
- Un usuario tiene 0..N categorías y 0..N guiones (RN-01).
- Un guion tiene 0..1 categoría; una categoría tiene 0..N guiones (RN-04).

**Integridad entre usuarios:** la clave foránea de `scripts` hacia `categories` es **compuesta** (`category_id, user_id`). Así, la propia base de datos impide asignar a un guion la categoría de otro usuario, aunque fallara la validación de la aplicación.

## 2. Esquema SQL propuesto (migración inicial)

> Este es el **diseño** de la migración. En la Fase 4 se guardará en `supabase/migrations/` y se aplicará a los proyectos DEV/TEST y PROD (RNF-FLE-03). La sintaxis `ON DELETE SET NULL (columna)` requiere PostgreSQL 15 o superior; se verificará la versión del proyecto de Supabase antes de aplicarla.

```sql
-- ============================================================
-- Migración 0001: esquema inicial de Teleprompter Web
-- ============================================================

-- ---------- Función común: mantener updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------- Tabla: categories ----------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
              references auth.users (id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- RN-05: 1 a 50 caracteres, sin espacios al inicio ni al final
  constraint categories_name_trimmed check (name = btrim(name)),
  constraint categories_name_length  check (char_length(name) between 1 and 50),
  -- Necesaria para la clave foránea compuesta desde scripts
  constraint categories_id_user_unique unique (id, user_id)
);

-- RN-05: nombre único por usuario, sin distinguir mayúsculas
create unique index categories_user_name_ci_unique
  on public.categories (user_id, lower(name));

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------- Tabla: scripts ----------
create table public.scripts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
               references auth.users (id) on delete cascade,
  category_id  uuid null,
  title        text not null,
  content      text not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- RN-02
  constraint scripts_title_trimmed check (title = btrim(title)),
  constraint scripts_title_length  check (char_length(title) between 1 and 150),
  -- RN-03
  constraint scripts_content_not_blank check (btrim(content) <> ''),
  constraint scripts_content_length    check (char_length(content) <= 150000),
  -- RN-04 + RN-06 + aislamiento entre usuarios:
  -- la categoría debe ser del mismo usuario; al borrarla, solo category_id pasa a NULL
  constraint scripts_category_fk
    foreign key (category_id, user_id)
    references public.categories (id, user_id)
    on delete set null (category_id)
);

-- RF-GUI-05: listar por usuario, del más reciente al más antiguo
create index scripts_user_updated_idx  on public.scripts (user_id, updated_at desc);
-- RF-GUI-08: filtrar por categoría
create index scripts_user_category_idx on public.scripts (user_id, category_id);

create trigger scripts_set_updated_at
  before update on public.scripts
  for each row execute function public.set_updated_at();

-- ============================================================
-- Seguridad a nivel de fila (RLS) — RN-01, RNF-SEG-02
-- ============================================================
alter table public.categories enable row level security;
alter table public.scripts    enable row level security;

-- Los visitantes sin sesión (rol anon) no tienen ningún acceso
revoke all on public.categories from anon;
revoke all on public.scripts    from anon;

-- categories: cada usuario solo opera sobre sus filas
create policy "categories_select_own" on public.categories
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "categories_insert_own" on public.categories
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "categories_update_own" on public.categories
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "categories_delete_own" on public.categories
  for delete to authenticated using ((select auth.uid()) = user_id);

-- scripts: ídem
create policy "scripts_select_own" on public.scripts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "scripts_insert_own" on public.scripts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "scripts_update_own" on public.scripts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "scripts_delete_own" on public.scripts
  for delete to authenticated using ((select auth.uid()) = user_id);
```

### 2.1 Notas de diseño

| Tema | Decisión | Motivo |
|---|---|---|
| `(select auth.uid())` en las políticas | Se usa la subconsulta en lugar de `auth.uid()` directo | Es la forma que recomienda Supabase: la función se evalúa una vez por consulta y no una vez por fila |
| `user_id default auth.uid()` | El servidor no envía `user_id` al insertar | Evita que se pueda falsificar el propietario; además, la política `with check` lo verifica |
| `with check` en las actualizaciones | Impide cambiar `user_id` a otro usuario | Aislamiento (RNF-SEG-02) |
| `on delete cascade` desde `auth.users` | Al eliminar la cuenta se borran todos sus datos | RF-AUT-06 |
| Longitudes con `char_length` | Cuenta caracteres Unicode (puntos de código) | En la validación con Zod se contará igual (`[...texto].length`), para que coincida con la base de datos con emojis y otros símbolos (ver [03 §6](03-diseno-detallado.md)) |
| Sin borrado lógico | Borrado definitivo | RN-07 (sin papelera en la versión 1.0) |
| Funciones con `search_path = ''` | Fijar el `search_path` | Práctica de seguridad recomendada por el asesor de seguridad de Supabase |

### 2.2 Volumen estimado

Supuesto razonable de 200 usuarios activos × 30 guiones × 15 KB (guion medio) ≈ 90 MB. Está por debajo del límite de 500 MB del plan gratuito; el peor caso (todos los guiones de 150 000 caracteres) se vigila en la operación (Fase 7).

## 3. Diccionario de datos

### 3.1 Tabla `public.categories`

| Columna | Tipo | Nulo | Valor por defecto | Restricciones | Descripción | Requisito |
|---|---|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | PK | Identificador de la categoría | — |
| `user_id` | `uuid` | No | `auth.uid()` | FK → `auth.users.id` ON DELETE CASCADE | Propietario | RN-01 |
| `name` | `text` | No | — | Sin espacios en los extremos; 1–50 caracteres; único por `(user_id, lower(name))` | Nombre visible | RN-05 |
| `created_at` | `timestamptz` | No | `now()` | — | Fecha de creación (UTC) | — |
| `updated_at` | `timestamptz` | No | `now()` | Actualizada por un disparador | Fecha de la última modificación (UTC) | — |

Índices: PK(`id`); UNIQUE(`id`, `user_id`); UNIQUE(`user_id`, `lower(name)`).

### 3.2 Tabla `public.scripts`

| Columna | Tipo | Nulo | Valor por defecto | Restricciones | Descripción | Requisito |
|---|---|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | PK | Identificador del guion; se usa en la URL `/guiones/[id]` | — |
| `user_id` | `uuid` | No | `auth.uid()` | FK → `auth.users.id` ON DELETE CASCADE | Propietario | RN-01 |
| `category_id` | `uuid` | Sí | `NULL` | FK compuesta (`category_id`, `user_id`) → `categories` ON DELETE SET NULL (`category_id`) | Categoría; `NULL` = "Sin categoría" | RN-04, RN-06 |
| `title` | `text` | No | — | Sin espacios en los extremos; 1–150 caracteres | Título | RN-02 |
| `content` | `text` | No | — | No vacío ni solo espacios; ≤ 150 000 caracteres | Texto del guion, en texto plano y con saltos de línea `\n` | RN-03 |
| `created_at` | `timestamptz` | No | `now()` | — | Fecha de creación (UTC) | — |
| `updated_at` | `timestamptz` | No | `now()` | Actualizada por un disparador | Fecha de la última modificación (UTC); ordena la lista | RF-GUI-05 |

Índices: PK(`id`); (`user_id`, `updated_at` DESC); (`user_id`, `category_id`).

### 3.3 Datos en el cliente: `localStorage`

| Clave | Estructura (validada con Zod al leerla) | Valor por defecto | Requisito |
|---|---|---|---|
| `tp:prefs:v1` | `{ speedLevel: 1–10, fontSizePx: 24–120 (paso 4), lineHeight: 1.0–3.0 (paso 0.1), textColor: "#RRGGBB", backgroundColor: "#RRGGBB", mirror: boolean, readingGuide: boolean }` | `{ 3, 48, 1.5, "#FFFFFF", "#000000", false, true }` | RF-TEL-12, RN-09, RN-10 |
| `theme` | `"light" \| "dark" \| "system"` (lo gestiona next-themes) | `"system"` | RF-UX-01 |

Si la clave no existe, es de otra versión o no pasa la validación, se usan los valores por defecto sin mostrar ningún error (ADR-06).

### 3.4 Objetos solo en memoria (no persistentes)

| Objeto | Contenido | Ciclo de vida |
|---|---|---|
| `MediaStream` | Pistas de cámara y micrófono | Desde "Activar cámara" hasta "Desactivar" o salir de la pantalla (RF-GRA-10) |
| Fragmentos de grabación (`Blob[]`) | Fragmentos de 1 s | Durante la grabación |
| `RecordingResult` | `Blob` final, `objectURL`, tipo MIME, duración y marca de descargado | Hasta descartarlo, grabar de nuevo o salir; al terminar se libera con `URL.revokeObjectURL` (RF-GRA-11) |

## 4. Fuentes

- Supabase — RLS y rendimiento (`select auth.uid()`): https://supabase.com/docs/guides/database/postgres/row-level-security
- PostgreSQL — `ON DELETE SET NULL (columnas)` (desde la versión 15): https://www.postgresql.org/docs/current/sql-createtable.html
