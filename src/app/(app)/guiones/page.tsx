import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categoryRepository } from "@/features/categories/repository";
import { CategoryFilter } from "@/features/scripts/components/category-filter";
import { ScriptList } from "@/features/scripts/components/script-list";
import { scriptRepository } from "@/features/scripts/repository";
import type { CategoryFilter as Filter } from "@/features/scripts/types";
import { logServerError } from "@/lib/db-errors";
import { messageFor } from "@/lib/errors";

export const metadata: Metadata = { title: "Mis guiones" };

/** P-03 — RF-GUI-05, 06, 08. */
export default async function ScriptsPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; contrasena?: string }>;
}) {
  const { categoria, contrasena } = await searchParams;
  const filter: Filter =
    categoria === "ninguna"
      ? { kind: "none" }
      : categoria && /^[0-9a-f-]{36}$/i.test(categoria)
        ? { kind: "category", id: categoria }
        : { kind: "all" };

  const [scripts, categories, uncategorized, all] = await Promise.all([
    scriptRepository.list(filter),
    categoryRepository.listWithCounts(),
    categoryRepository.countUncategorized(),
    filter.kind === "all" ? Promise.resolve(null) : scriptRepository.list({ kind: "all" }),
  ]);

  if (scripts.error || categories.error || uncategorized.error) {
    logServerError("ScriptsPage", scripts.error ?? categories.error ?? uncategorized.error);
    return <Alert variant="destructive">{messageFor("DB_UNAVAILABLE")}</Alert>;
  }

  const total = filter.kind === "all" ? scripts.data.length : (all?.data?.length ?? 0);
  const activeKey = filter.kind === "category" ? filter.id : filter.kind;
  const categoryNames = Object.fromEntries(categories.data.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-5">
      {contrasena === "actualizada" && <Alert variant="success">Tu contraseña se actualizó.</Alert>}
      <div className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-semibold">Mis guiones</h1>
        <Button asChild>
          <Link href="/guiones/nuevo">
            <Plus aria-hidden /> Nuevo guion
          </Link>
        </Button>
      </div>
      <CategoryFilter
        activeKey={activeKey}
        items={[
          { key: "all", label: "Todas", count: total, href: "/guiones" },
          ...categories.data.map((c) => ({
            key: c.id,
            label: c.name,
            count: c.scriptCount,
            href: `/guiones?categoria=${c.id}`,
          })),
          {
            key: "none",
            label: "Sin categoría",
            count: uncategorized.data,
            href: "/guiones?categoria=ninguna",
          },
        ]}
      />
      <ScriptList
        scripts={scripts.data}
        categoryNames={categoryNames}
        empty={
          <Card className="flex flex-col items-center gap-3 p-10 text-center">
            <p className="font-medium">
              {filter.kind === "all"
                ? "Aún no tienes guiones."
                : "No hay guiones en esta categoría."}
            </p>
            <Button asChild>
              <Link href="/guiones/nuevo">Crear guion</Link>
            </Button>
          </Card>
        }
      />
    </div>
  );
}
