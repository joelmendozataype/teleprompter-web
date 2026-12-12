import "server-only";
import { createClient } from "@/lib/supabase/server";
import { countWords } from "@/lib/text";
import type { Database } from "@/types/database";
import type { CategoryFilter, Script, ScriptSummary } from "./types";

type Row = Database["public"]["Tables"]["scripts"]["Row"];
type DbError = { code?: string; message?: string };
type RepoResult<T> = { data: T; error: null } | { data: null; error: DbError };

function toScript(row: Row): Script {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Acceso a la tabla scripts. Todas las consultas usan la sesión del usuario: RLS garantiza que
 * solo se vean y modifiquen sus filas (RN-01). Los filtros por user_id no son necesarios.
 */
export const scriptRepository = {
  async list(filter: CategoryFilter): Promise<RepoResult<ScriptSummary[]>> {
    const supabase = await createClient();
    let query = supabase
      .from("scripts")
      .select("id, title, content, category_id, created_at, updated_at")
      .order("updated_at", { ascending: false });
    if (filter.kind === "none") query = query.is("category_id", null);
    if (filter.kind === "category") query = query.eq("category_id", filter.id);
    const { data, error } = await query;
    if (error) return { data: null, error };
    return {
      data: data.map((row) => {
        const { content, ...rest } = toScript(row as Row);
        return { ...rest, wordCount: countWords(content) };
      }),
      error: null,
    };
  },

  async getById(id: string): Promise<RepoResult<Script | null>> {
    const supabase = await createClient();
    const { data, error } = await supabase.from("scripts").select("*").eq("id", id).maybeSingle();
    if (error) return { data: null, error };
    return { data: data ? toScript(data) : null, error: null };
  },

  async create(input: {
    title: string;
    content: string;
    categoryId: string | null;
  }): Promise<RepoResult<Script>> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("scripts")
      .insert({ title: input.title, content: input.content, category_id: input.categoryId })
      .select("*")
      .single();
    if (error) return { data: null, error };
    return { data: toScript(data), error: null };
  },

  async update(
    id: string,
    input: { title: string; content: string; categoryId: string | null },
  ): Promise<RepoResult<Script>> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("scripts")
      .update({ title: input.title, content: input.content, category_id: input.categoryId })
      .eq("id", id)
      .select("*")
      .single();
    if (error) return { data: null, error };
    return { data: toScript(data), error: null };
  },

  async remove(id: string): Promise<RepoResult<boolean>> {
    const supabase = await createClient();
    const { data, error } = await supabase.from("scripts").delete().eq("id", id).select("id");
    if (error) return { data: null, error };
    return { data: data.length > 0, error: null };
  },
};
