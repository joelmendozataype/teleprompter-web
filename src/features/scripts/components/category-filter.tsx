import Link from "next/link";
import { cn } from "@/lib/utils";

type Item = { key: string; label: string; count: number; href: string };

/** RF-GUI-08: filtro por categoría (Todas, Sin categoría, cada categoría). */
export function CategoryFilter({ items, activeKey }: { items: Item[]; activeKey: string }) {
  return (
    <nav aria-label="Filtrar por categoría" className="flex flex-wrap gap-2">
      {items.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          aria-current={i.key === activeKey ? "true" : undefined}
          className={cn(
            "rounded-full border px-3 py-1 text-xs",
            i.key === activeKey
              ? "border-primary bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {i.label} ({i.count})
        </Link>
      ))}
    </nav>
  );
}
