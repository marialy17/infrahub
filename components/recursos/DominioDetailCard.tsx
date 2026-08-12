"use client";

// components/recursos/DominioDetailCard.tsx — FE-001. La sección
// "Relacionados" del wireframe (cuenta de proveedor / servidor) es
// FE-007 (Sprint 3) — no se implementa acá, ver FE-001 "Contexto para
// el agente".
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EstadoBadge, type Estado } from "@/components/recursos/EstadoBadge";
import { DominioForm } from "@/components/recursos/DominioForm";
import { formatFecha } from "@/lib/formatFecha";
import { useCanWrite } from "@/lib/roles";
import { useOrgMembers, resolveMemberName } from "@/lib/useOrgMembers";
import type { Id } from "@/convex/_generated/dataModel";

export type DominioDetail = {
  _id: Id<"dominios">;
  nombre: string;
  estado: Estado;
  fechaVencimiento: number;
  autoRenovacion: boolean;
  responsableId: string;
  notas?: string;
  cuentaProveedorId: Id<"cuentasProveedores">;
  servidorId?: Id<"servidores">;
};

export function DominioDetailCard({ dominio }: { dominio: DominioDetail }) {
  const canWrite = useCanWrite();
  const members = useOrgMembers();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-xl">{dominio.nombre}</CardTitle>
          <EstadoBadge estado={dominio.estado} />
        </div>
        {canWrite && (
          <Sheet open={editOpen} onOpenChange={setEditOpen}>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Editar
            </Button>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Editar dominio</SheetTitle>
              </SheetHeader>
              <DominioForm
                mode="edit"
                dominio={dominio}
                onSuccess={() => setEditOpen(false)}
                onCancel={() => setEditOpen(false)}
              />
            </SheetContent>
          </Sheet>
        )}
      </CardHeader>
      <CardContent className="grid gap-2 text-sm">
        <p>
          <span className="text-muted-foreground">Vence:</span> {formatFecha(dominio.fechaVencimiento)}
          {"  "}
          <span className="text-muted-foreground">Auto-renovación:</span>{" "}
          {dominio.autoRenovacion ? "Sí" : "No"}
        </p>
        <p>
          <span className="text-muted-foreground">Responsable:</span>{" "}
          {resolveMemberName(members, dominio.responsableId)}
        </p>
        {dominio.notas && (
          <p>
            <span className="text-muted-foreground">Notas:</span> {dominio.notas}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
