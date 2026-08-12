// components/recursos/NativeSelect.tsx
//
// `<select>` nativo en vez del Select de shadcn/ui (basado en listbox
// custom, no un elemento <select> real) — deliberado: los tests E2E de
// FE-004/005/006 (docs/project/07-tests/) usan `page.getByLabel(...)
// .selectOption(...)`, API de Playwright específica de <select> nativo.
// Un <select> real también es la forma más simple de cumplir
// accesibilidad por teclado sin trabajo extra (FE-004/005/006
// "Accesibilidad").
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function NativeSelect({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
        className,
      )}
      {...props}
    />
  );
}
