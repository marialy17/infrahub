// components/recursos/EstadoBadge.tsx
//
// FE-001: badge de color compartido entre dominios (activo/por_vencer/
// vencido) y servidores/cuentas (activo|activa / inactivo|inactiva).
// Accesibilidad (FE-001 "Accesibilidad"): el estado nunca depende solo
// del color — siempre incluye texto.
import { Badge } from "@/components/ui/badge";

export type Estado = "activo" | "por_vencer" | "vencido" | "activa" | "inactivo" | "inactiva";

const CONFIG: Record<Estado, { label: string; className: string }> = {
  activo: { label: "Activo", className: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" },
  activa: { label: "Activa", className: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" },
  por_vencer: {
    label: "Por vencer",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  vencido: { label: "Vencido", className: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300" },
  inactivo: { label: "Inactivo", className: "bg-muted text-muted-foreground" },
  inactiva: { label: "Inactiva", className: "bg-muted text-muted-foreground" },
};

export function EstadoBadge({ estado }: { estado: Estado }) {
  const { label, className } = CONFIG[estado];
  return (
    <Badge variant="outline" className={className}>
      <span aria-hidden="true">●</span> {label}
    </Badge>
  );
}
