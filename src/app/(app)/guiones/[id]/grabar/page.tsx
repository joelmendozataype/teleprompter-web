import Link from "next/link";
import { Card } from "@/components/ui/card";
import { loadScriptOr404 } from "../load-script";

/** P-07 — Se implementa en la ITERACIÓN 3 (grabación). Página provisional. */
export default async function RecordPage({ params }: { params: Promise<{ id: string }> }) {
  const script = await loadScriptOr404((await params).id);
  return (
    <Card className="mx-auto max-w-lg space-y-3 p-6 text-center">
      <h1 className="text-lg font-semibold">{script.title}</h1>
      <p className="text-sm text-muted-foreground">
        La grabación está en desarrollo (iteración 3 de la Fase 4).
      </p>
      <Link href={`/guiones/${script.id}`} className="text-sm underline">
        Volver al editor
      </Link>
    </Card>
  );
}
