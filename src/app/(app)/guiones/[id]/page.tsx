import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { categoryRepository } from "@/features/categories/repository";
import { ScriptEditor } from "@/features/scripts/components/script-editor";
import { messageFor } from "@/lib/errors";
import { loadScriptOr404 } from "@/features/scripts/load-script";

export const metadata: Metadata = { title: "Editar guion" };

export default async function EditScriptPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string }>;
}) {
  const { id } = await params;
  const { guardado } = await searchParams;
  const [script, categories] = await Promise.all([
    loadScriptOr404(id),
    categoryRepository.listWithCounts(),
  ]);
  if (categories.error) return <Alert variant="destructive">{messageFor("DB_UNAVAILABLE")}</Alert>;
  return (
    <ScriptEditor
      key={script.id}
      script={script}
      categories={categories.data}
      justCreated={guardado === "1"}
    />
  );
}
