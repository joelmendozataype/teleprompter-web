import Link from "next/link";
import { BookOpenText, Lock, ScrollText } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const FEATURES = [
  {
    icon: ScrollText,
    title: "Guiones organizados",
    text: "Crea, edita y agrupa tus guiones por categorías.",
  },
  {
    icon: BookOpenText,
    title: "Teleprompter configurable",
    text: "Velocidad, tamaño, colores, espejo y pantalla completa.",
  },
  {
    icon: Lock,
    title: "Grabación local y privada",
    text: "Grábate leyendo. El video se queda en tu dispositivo.",
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ cuenta?: string }>;
}) {
  const { cuenta } = await searchParams;
  return (
    <div className="space-y-12">
      {cuenta === "eliminada" && (
        <Alert variant="success">Tu cuenta y todos tus datos fueron eliminados.</Alert>
      )}
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Lee tu guion mirando a la cámara
          </h1>
          <p className="text-lg text-muted-foreground">
            Escribe tu guion, léelo con desplazamiento automático y grábate en el navegador. Sin
            instalar nada. Tus videos nunca salen de tu dispositivo.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/registro">Crear cuenta gratis</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/iniciar-sesion">Ya tengo cuenta</Link>
            </Button>
          </div>
        </div>
        <div aria-hidden className="rounded-xl bg-black p-6 font-medium text-white shadow-lg">
          <p className="text-white/40">Buenos días a todos.</p>
          <p className="my-3 border-y-2 border-yellow-300/80 py-2 text-xl">
            Hoy les presentaré cómo especificar requisitos verificables.
          </p>
          <p className="text-white/40">En primer lugar, ¿qué es un requisito?</p>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="space-y-2 p-5">
            <Icon className="size-5" aria-hidden />
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{text}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
