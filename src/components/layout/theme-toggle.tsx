"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const ORDER = ["system", "light", "dark"] as const;
const LABEL = { system: "Tema del sistema", light: "Tema claro", dark: "Tema oscuro" } as const;

const subscribe = () => () => {};
/** Evita desajustes de hidratación: el tema solo se conoce en el cliente. */
function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/** RF-UX-01: alterna Sistema → Claro → Oscuro. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const current = (
    mounted && ORDER.includes(theme as (typeof ORDER)[number]) ? theme : "system"
  ) as (typeof ORDER)[number];
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]!;
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(next)}
      aria-label={`${LABEL[current]}. Cambiar a ${LABEL[next].toLowerCase()}`}
      title={LABEL[current]}
    >
      <Icon />
    </Button>
  );
}

export function ThemeChoice() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  return (
    <div role="radiogroup" aria-label="Tema" className="flex gap-2">
      {ORDER.map((t) => (
        <Button
          key={t}
          role="radio"
          aria-checked={mounted && theme === t}
          variant={mounted && theme === t ? "default" : "outline"}
          size="sm"
          onClick={() => setTheme(t)}
        >
          {t === "system" ? "Sistema" : t === "light" ? "Claro" : "Oscuro"}
        </Button>
      ))}
    </div>
  );
}
