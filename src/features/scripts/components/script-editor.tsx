"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Circle, FileUp, Play, Save } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/layout/confirm-dialog";
import { FormField, describedBy } from "@/components/layout/form-field";
import { useUnsavedGuard } from "@/components/layout/use-unsaved-guard";
import { callAction } from "@/lib/call-action";
import { countChars, countWords } from "@/lib/text";
import type { FieldErrors } from "@/lib/result";
import { toFieldErrors } from "@/lib/validation";
import { saveScript } from "../actions";
import { CONTENT_MAX, scriptInputSchema } from "../schemas";
import { importTxtFile } from "../txt-importer";
import type { Script } from "../types";

type SaveState = "clean" | "dirty" | "saving" | "saved";
const SAVE_LABEL: Record<SaveState, string> = {
  clean: "Sin cambios",
  dirty: "Cambios sin guardar",
  saving: "Guardando…",
  saved: "Guardado",
};
const LEAVE_MESSAGE =
  "Tienes cambios sin guardar. Si sales ahora, se perderán. ¿Salir de todos modos?";

/** P-04 — RF-GUI-01, 02, 04, 08, 09, 10; RNF-FIA-01. */
export function ScriptEditor({
  script,
  categories,
  justCreated = false,
}: {
  script: Script | null;
  categories: { id: string; name: string }[];
  /** Se acaba de crear (RNF-INT-07): el indicador empieza en «Guardado». */
  justCreated?: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(script?.title ?? "");
  const [content, setContent] = useState(script?.content ?? "");
  const [categoryId, setCategoryId] = useState<string>(script?.categoryId ?? "");
  const [saveState, setSaveState] = useState<SaveState>(justCreated ? "saved" : "clean");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<{ title: string; content: string } | null>(
    null,
  );
  const [, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = saveState === "dirty" || saveState === "saving";
  useUnsavedGuard(dirty, LEAVE_MESSAGE);

  const markDirty = () => setSaveState("dirty");

  // Quita «?guardado=1» de la dirección para que al recargar no vuelva a decir «Guardado».
  useEffect(() => {
    if (justCreated) window.history.replaceState(null, "", window.location.pathname);
  }, [justCreated]);

  const save = useCallback(() => {
    const input = { id: script?.id, title, content, categoryId: categoryId || null };
    const parsed = scriptInputSchema.safeParse(input);
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    setFormError(null);
    setSaveState("saving");
    startTransition(async () => {
      const result = await callAction(() => saveScript(input));
      if (!result.ok) {
        // RNF-FIA-01: el texto se conserva en el editor
        setSaveState("dirty");
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.message);
        return;
      }
      if (!script) {
        // Guion nuevo: se sigue en «Guardando…» (botón desactivado) hasta abrir su página;
        // si no, otro «Guardar» en ese intervalo crearía un duplicado.
        router.replace(`/guiones/${result.data.id}?guardado=1`);
        return;
      }
      setSaveState("saved");
      router.refresh();
    });
  }, [script, title, content, categoryId, router]);

  // RF-GUI-04: Ctrl/Cmd + S
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  const applyImport = (data: { title: string; content: string }) => {
    setContent(data.content);
    if (!title.trim()) setTitle(data.title);
    setNotice("Contenido importado. Recuerda guardar.");
    markDirty();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const result = await importTxtFile(file);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    setFormError(null);
    // CU-07: confirmar antes de reemplazar contenido existente
    if (content.trim()) setPendingImport(result);
    else applyImport(result);
  };

  const chars = countChars(content);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/guiones">
            <ArrowLeft aria-hidden /> Mis guiones
          </Link>
        </Button>
        <span className="flex-1" />
        <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
          {saveState === "dirty" && <span aria-hidden>● </span>}
          {SAVE_LABEL[saveState]}
        </span>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={onFile}
        />
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
          <FileUp aria-hidden /> Importar .txt
        </Button>
        {script && (
          <>
            <Button asChild variant="outline" size="sm">
              <Link href={`/guiones/${script.id}/leer`}>
                <Play aria-hidden /> Leer
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={`/guiones/${script.id}/grabar`}>
                <Circle aria-hidden className="fill-current text-recording" /> Grabar
              </Link>
            </Button>
          </>
        )}
        <Button size="sm" onClick={save} disabled={saveState === "saving"}>
          <Save aria-hidden /> Guardar{" "}
          <kbd className="ml-1 hidden text-[10px] opacity-70 sm:inline">Ctrl+S</kbd>
        </Button>
      </div>

      {formError && <Alert variant="destructive">{formError}</Alert>}
      {notice && !formError && <Alert>{notice}</Alert>}

      <div className="grid gap-4 md:grid-cols-[1fr_240px]">
        <div className="space-y-4">
          <FormField id="title" label="Título" error={fieldErrors.title}>
            <Input
              id="title"
              value={title}
              maxLength={300}
              onChange={(e) => {
                setTitle(e.target.value);
                markDirty();
              }}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={describedBy("title", fieldErrors.title)}
            />
          </FormField>
          <FormField id="content" label="Contenido" error={fieldErrors.content}>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                markDirty();
              }}
              className="min-h-[50vh] font-sans leading-relaxed"
              placeholder="Escribe o pega aquí tu guion…"
              aria-invalid={Boolean(fieldErrors.content)}
              aria-describedby={describedBy("content", fieldErrors.content)}
            />
          </FormField>
          <p
            className={`text-right text-xs ${chars > CONTENT_MAX ? "text-destructive" : "text-muted-foreground"}`}
          >
            {chars.toLocaleString("es-PE")} / {CONTENT_MAX.toLocaleString("es-PE")} caracteres ·{" "}
            {countWords(content).toLocaleString("es-PE")} palabras
          </p>
        </div>
        <div className="space-y-2">
          <FormField id="category" label="Categoría" error={fieldErrors.categoryId}>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                markDirty();
              }}
              className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm"
            >
              <option value="">Sin categoría</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <Link href="/categorias" className="text-xs text-muted-foreground underline">
            Gestionar categorías
          </Link>
          <p className="pt-4 text-xs text-muted-foreground">
            Puedes pegar texto desde Word o una página web: se insertará como texto plano.
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={pendingImport !== null}
        onOpenChange={(o) => !o && setPendingImport(null)}
        title="¿Reemplazar el contenido actual?"
        description="El texto del editor se sustituirá por el del archivo importado."
        confirmLabel="Reemplazar"
        onConfirm={() => {
          if (pendingImport) applyImport(pendingImport);
          setPendingImport(null);
        }}
      />
    </div>
  );
}
