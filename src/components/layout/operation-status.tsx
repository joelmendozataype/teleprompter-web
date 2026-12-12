import { Loader2 } from "lucide-react";

/**
 * RNF-INT-07: muestra que una operación está en curso y, al terminar, su resultado.
 * Se anuncia también a los lectores de pantalla.
 */
export function OperationStatus({
  pending,
  pendingLabel,
  done,
}: {
  pending: boolean;
  pendingLabel: string;
  done: string | null;
}) {
  return (
    <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
      {pending ? (
        <span className="inline-flex items-center gap-1.5">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {pendingLabel}
        </span>
      ) : (
        done
      )}
    </p>
  );
}
