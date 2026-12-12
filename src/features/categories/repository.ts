import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "./types";

type DbError = { code?: string; message?: string };
type RepoResult<T> = { data: T; error: null } | { data: null; error: DbError };

/** Acceso a la tabla categories (RLS por usuario, RN-01). */
export const categoryRepository = {
  async listWithCounts(): Promise<RepoResult<Category[]>> {
    const supabase = await createClient();
    const [cats, scripts] = await Promise.all([
      supabase.from("categories").select("id, name, created_at").order("name"),
      supabase.from("scripts").select("category_id"),
    ]);
    if (cats.error) return { data: null, error: cats.error };
    if (scripts.error) return { data: null, error: scripts.error };
    const counts = new Map<string, number>();
    for (const s of scripts.data) {
      if (s.category_id) counts.set(s.category_id, (counts.get(s.category_id) ?? 0) + 1);
    }
    return {
      data: cats.data.map((c) => ({
        id: c.id,
        name: c.name,
        createdAt: c.created_at,
        scriptCount: counts.get(c.id) ?? 0,
      })),
      error: null,
    };
  },

  async countUncategorized(): Promise<RepoResult<number>> {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from("scripts")
      .select("id", { count: "exact", head: true })
      .is("category_id", null);
    if (error) return { data: null, error };
    return { data: count ?? 0, error: null };
  },

  async create(name: string): Promise<RepoResult<Category>> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .insert({ name })
      .select("id, name, created_at")
      .single();
    if (error) return { data: null, error };
    return {
      data: { id: data.id, name: data.name, createdAt: data.created_at, scriptCount: 0 },
      error: null,
    };
  },

  async rename(id: string, name: string): Promise<RepoResult<boolean>> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .update({ name })
      .eq("id", id)
      .select("id");
    if (error) return { data: null, error };
    return { data: data.length > 0, error: null };
  },

  async remove(id: string): Promise<RepoResult<boolean>> {
    const supabase = await createClient();
    const { data, error } = await supabase.from("categories").delete().eq("id", id).select("id");
    if (error) return { data: null, error };
    return { data: data.length > 0, error: null };
  },
};
