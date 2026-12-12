import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { CategoryManager } from "@/features/categories/components/category-manager";
import { categoryRepository } from "@/features/categories/repository";
import { messageFor } from "@/lib/errors";

export const metadata: Metadata = { title: "Categorías" };

export default async function CategoriesPage() {
  const result = await categoryRepository.listWithCounts();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-semibold">Categorías</h1>
      {result.error ? (
        <Alert variant="destructive">{messageFor("DB_UNAVAILABLE")}</Alert>
      ) : (
        <CategoryManager categories={result.data} />
      )}
    </div>
  );
}
