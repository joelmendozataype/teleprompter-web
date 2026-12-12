import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { categoryRepository } from "@/features/categories/repository";
import { ScriptEditor } from "@/features/scripts/components/script-editor";
import { messageFor } from "@/lib/errors";

export const metadata: Metadata = { title: "Nuevo guion" };

export default async function NewScriptPage() {
  const categories = await categoryRepository.listWithCounts();
  if (categories.error) return <Alert variant="destructive">{messageFor("DB_UNAVAILABLE")}</Alert>;
  return <ScriptEditor script={null} categories={categories.data} />;
}
