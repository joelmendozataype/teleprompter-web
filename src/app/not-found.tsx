import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">No encontramos esta página</h1>
      <p className="text-sm text-muted-foreground">
        Puede que el enlace sea incorrecto o que el guion ya no exista.
      </p>
      <Link href="/guiones" className="text-sm underline">
        Ir a Mis guiones
      </Link>
    </main>
  );
}
