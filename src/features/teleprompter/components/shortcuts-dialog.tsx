"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SHORTCUTS } from "../keyboard";

/** RF-CTL-05: ayuda de atajos; se abre con «?» o con el botón y se cierra con Esc. */
export function ShortcutsDialog({
  open,
  onOpenChange,
  fullscreenSupported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fullscreenSupported: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Atajos de teclado</DialogTitle>
        <DialogDescription>No funcionan mientras escribes en un campo de texto.</DialogDescription>
        <table className="w-full text-sm">
          <tbody>
            {SHORTCUTS.map((s) => (
              <tr key={s.keys} className="border-b last:border-0">
                <td className="py-1.5 pr-4 whitespace-nowrap">
                  <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                    {s.keys}
                  </kbd>
                </td>
                <td className="py-1.5">{s.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-muted-foreground">
          También puedes mover el texto con la rueda del ratón, deslizando el dedo o con la barra de
          progreso.
          {!fullscreenSupported &&
            " Este navegador no permite la pantalla completa (por ejemplo, Safari en iPhone)."}
        </p>
      </DialogContent>
    </Dialog>
  );
}
