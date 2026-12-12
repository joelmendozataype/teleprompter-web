export type Script = {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ScriptSummary = Omit<Script, "content"> & { wordCount: number };

/** Filtro de la lista: todas, sin categoría o una categoría concreta. */
export type CategoryFilter = { kind: "all" } | { kind: "none" } | { kind: "category"; id: string };
