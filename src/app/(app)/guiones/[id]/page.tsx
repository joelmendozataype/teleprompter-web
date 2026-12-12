import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { categoryRepository } from "@/features/categories/repository";
import { ScriptEditor } from "@/features/scripts/components/script-editor";
import { messageFor } from "@/lib/errors";
import { loadScriptOr404 } from "./load-script";

export const metadata: Metadata = { title: "Editar guion" };

export default async function EditScriptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [script, categories] = await Promise.all([
    loadScriptOr404(id),
    categoryRepository.listWithCounts(),
  ]);
  if (categories.error) return <Alert variant="destructive">{messageFor("DB_UNAVAILABLE")}</Alert>;
  return <ScriptEditor key={script.id} script={script} categories={categories.data} />;
}
