"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { messageFor } from "@/lib/errors";

/** RNF-FIA-04: un error no controlado no deja la pantalla en blanco. */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Algo salió mal</h1>
      <p className="text-sm text-muted-foreground">{messageFor("SERVER_ERROR")}</p>
      <div className="flex justify-center gap-2">
        <Button onClick={reset}>Reintentar</Button>
        <Button asChild variant="outline">
          <Link href="/">Ir al inicio</Link>
        </Button>
      </div>
    </main>
  );
}
