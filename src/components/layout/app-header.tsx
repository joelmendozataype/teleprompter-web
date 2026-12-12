"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const APP_LINKS = [
  { href: "/guiones", label: "Mis guiones" },
  { href: "/categorias", label: "Categorías" },
  { href: "/ayuda", label: "Ayuda" },
  { href: "/cuenta", label: "Cuenta" },
];

/** RF-UX-02: navegación principal; en < 768 px se pliega en un menú. */
export function AppHeader({ authenticated }: { authenticated: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = authenticated ? APP_LINKS : [{ href: "/ayuda", label: "Ayuda" }];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href={authenticated ? "/guiones" : "/"} className="font-semibold">
          <span aria-hidden>▶ </span>Teleprompter Web
        </Link>
        <nav aria-label="Principal" className="ml-4 hidden gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname.startsWith(l.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground",
                pathname.startsWith(l.href) && "font-medium text-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {!authenticated && (
            <div className="hidden gap-2 sm:flex">
              <Button asChild variant="outline" size="sm">
                <Link href="/iniciar-sesion">Iniciar sesión</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/registro">Crear cuenta</Link>
              </Button>
            </div>
          )}
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Principal (móvil)"
          className="border-t px-4 py-2 md:hidden"
        >
          {[
            ...links,
            ...(authenticated
              ? []
              : [
                  { href: "/iniciar-sesion", label: "Iniciar sesión" },
                  { href: "/registro", label: "Crear cuenta" },
                ]),
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-md px-2 py-2 text-sm hover:bg-accent"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
