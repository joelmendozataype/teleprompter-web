"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Circle, Pencil, Play, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/layout/confirm-dialog";
import { OperationStatus } from "@/components/layout/operation-status";
import { callAction } from "@/lib/call-action";
import { deleteScript } from "../actions";
import type { ScriptSummary } from "../types";

const dateFmt = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" });

/** RF-GUI-05/06: lista de guiones con acceso a editar, leer y grabar; RF-GUI-03: eliminar. */
export function ScriptList({
  scripts,
  categoryNames,
  empty,
}: {
  scripts: ScriptSummary[];
  categoryNames: Record<string, string>;
  /** Estado vacío (RF-GUI-05). Se pinta aquí para que el aviso de la última eliminación se vea. */
  empty: ReactNode;
}) {
  const router = useRouter();
  const [toDelete, setToDelete] = useState<ScriptSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const confirmDelete = () => {
    if (!toDelete) return;
    const id = toDelete.id;
    const title = toDelete.title;
    setDone(null);
    startTransition(async () => {
      const result = await callAction(() => deleteScript({ id }));
      if (!result.ok) setError(result.message);
      else {
        setError(null);
        setDone(`Se eliminó «${title}».`);
        router.refresh();
      }
      setToDelete(null);
    });
  };

  return (
    <div className="space-y-3">
      {error && <Alert variant="destructive">{error}</Alert>}
      <OperationStatus pending={pending} pendingLabel="Eliminando…" done={done} />
      {scripts.length === 0 && empty}
      <ul className="space-y-3 transition-opacity aria-busy:opacity-60" aria-busy={pending}>
        {scripts.map((s) => (
          <li key={s.id}>
            <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/guiones/${s.id}`}
                  className="block truncate font-semibold hover:underline"
                >
                  {s.title}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {s.categoryId
                    ? (categoryNames[s.categoryId] ?? "Sin categoría")
                    : "Sin categoría"}{" "}
                  · editado {dateFmt.format(new Date(s.updatedAt))} ·{" "}
                  {s.wordCount.toLocaleString("es-PE")} palabras
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/guiones/${s.id}`}>
                    <Pencil aria-hidden /> Editar
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/guiones/${s.id}/leer`}>
                    <Play aria-hidden /> Leer
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href={`/guiones/${s.id}/grabar`}>
                    <Circle aria-hidden className="fill-current text-recording" /> Grabar
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Eliminar «${s.title}»`}
                  onClick={() => setToDelete(s)}
                >
                  <Trash2 />
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`¿Eliminar «${toDelete?.title ?? ""}»?`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
