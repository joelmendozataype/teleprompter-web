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

-- Privilegios explícitos para usuarios con sesión (no depender de los permisos
-- automáticos del proyecto, que pueden estar desactivados). RLS sigue filtrando filas.
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.scripts    to authenticated;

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
