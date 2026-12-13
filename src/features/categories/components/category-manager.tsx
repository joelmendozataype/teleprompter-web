"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/layout/confirm-dialog";
import { OperationStatus } from "@/components/layout/operation-status";
import { callAction } from "@/lib/call-action";
import type { Result } from "@/lib/result";
import { createCategory, deleteCategory, renameCategory } from "../actions";
import { CATEGORY_NAME_MAX } from "../schemas";
import type { Category } from "../types";

/** P-05 — RF-GUI-07 (RN-05, RN-06). */
export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ pending: string; done: string | null }>({
    pending: "Guardando…",
    done: null,
  });

  const run = (
    fn: () => Promise<Result<unknown>>,
    after?: () => void,
    labels: { pending: string; done: string } = { pending: "Guardando…", done: "Guardado." },
  ) => {
    setStatus({ pending: labels.pending, done: null });
    startTransition(async () => {
      const r = await callAction(fn);
      if (!r.ok) {
        setError(r.fieldErrors?.name ?? r.message);
        return;
      }
      setError(null);
      after?.();
      setStatus({ pending: labels.pending, done: labels.done });
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(
            () => createCategory({ name }),
            () => setName(""),
            { pending: "Creando…", done: `Se creó la categoría «${name.trim()}».` },
          );
        }}
      >
        <label htmlFor="new-category" className="sr-only">
          Nueva categoría
        </label>
        <Input
          id="new-category"
          placeholder="Nueva categoría…"
          value={name}
          maxLength={CATEGORY_NAME_MAX + 10}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" disabled={pending}>
          Crear
        </Button>
      </form>
      {error && <Alert variant="destructive">{error}</Alert>}
      <OperationStatus pending={pending} pendingLabel={status.pending} done={status.done} />

      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aún no tienes categorías.</p>
      ) : (
        <ul className="space-y-2 transition-opacity aria-busy:opacity-60" aria-busy={pending}>
          {categories.map((c) => (
            <li key={c.id}>
              <Card className="flex items-center gap-2 p-3">
                {editing?.id === c.id ? (
                  <form
                    className="flex flex-1 gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(
                        () => renameCategory({ id: c.id, name: editing.name }),
                        () => setEditing(null),
                        { pending: "Guardando…", done: "Se cambió el nombre de la categoría." },
                      );
                    }}
                  >
                    <label htmlFor={`rename-${c.id}`} className="sr-only">
                      Nuevo nombre para {c.name}
                    </label>
                    <Input
                      id={`rename-${c.id}`}
                      autoFocus
                      value={editing.name}
                      onChange={(e) => setEditing({ id: c.id, name: e.target.value })}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      aria-label="Guardar nombre"
                      disabled={pending}
                    >
                      <Check />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Cancelar"
                      onClick={() => setEditing(null)}
                    >
                      <X />
                    </Button>
                  </form>
                ) : (
                  <>
                    <div className="flex-1">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.scriptCount} {c.scriptCount === 1 ? "guion" : "guiones"}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditing({ id: c.id, name: c.name })}
                    >
                      <Pencil aria-hidden /> Renombrar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => setToDelete(c)}
                    >
                      <Trash2 aria-hidden /> Eliminar
                    </Button>
                  </>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`¿Eliminar la categoría «${toDelete?.name ?? ""}»?`}
        description={
          <p>
            {toDelete?.scriptCount ? (
              <>
                {toDelete.scriptCount === 1 ? (
                  <>
                    Su guion <strong>no se eliminará</strong>; quedará como «Sin categoría».
                  </>
                ) : (
                  <>
                    Sus {toDelete.scriptCount} guiones <strong>no se eliminarán</strong>; quedarán
                    como «Sin categoría».
                  </>
                )}
              </>
            ) : (
              "La categoría no tiene guiones."
            )}
          </p>
        }
        confirmLabel="Eliminar categoría"
        onConfirm={() => {
          const id = toDelete?.id;
          const catName = toDelete?.name ?? "";
          setToDelete(null);
          if (id)
            run(() => deleteCategory({ id }), undefined, {
              pending: "Eliminando…",
              done: `Se eliminó la categoría «${catName}».`,
            });
        }}
      />
    </div>
  );
}
