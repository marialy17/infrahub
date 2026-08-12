"use client";

// components/recursos/CuentaProveedorDetailCard.tsx — FE-002. La sección
// "Relacionados" (servidores/dominios vinculados) es FE-007 (Sprint 3).
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EstadoBadge, type Estado } from "@/components/recursos/EstadoBadge";
import { CuentaProveedorForm } from "@/components/recursos/CuentaProveedorForm";
import { useCanWrite } from "@/lib/roles";
import { useOrgMembers, resolveMemberName } from "@/lib/useOrgMembers";
import type { Id } from "@/convex/_generated/dataModel";

export type CuentaProveedorDetail = {
  _id: Id<"cuentasProveedores">;
  proveedor: string;
  tipoProveedor: string;
  responsableId: string;
  emailCuenta: string;
  fechaRenovacion?: number;
  notas?: string;
  estado: Estado;
};

export function CuentaProveedorDetailCard({ cuenta }: { cuenta: CuentaProveedorDetail }) {
  const canWrite = useCanWrite();
  const members = useOrgMembers();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-xl">{cuenta.proveedor}</CardTitle>
          <EstadoBadge estado={cuenta.estado} />
        </div>
        {canWrite && (
          <Sheet open={editOpen} onOpenChange={setEditOpen}>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Editar
            </Button>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Editar cuenta de proveedor</SheetTitle>
              </SheetHeader>
              <CuentaProveedorForm
                mode="edit"
                cuenta={cuenta}
                onSuccess={() => setEditOpen(false)}
                onCancel={() => setEditOpen(false)}
              />
            </SheetContent>
          </Sheet>
        )}
      </CardHeader>
      <CardContent className="grid gap-2 text-sm">
        <p>
          <span className="text-muted-foreground">Tipo:</span> {cuenta.tipoProveedor}
          {"  "}
          <span className="text-muted-foreground">Email:</span> {cuenta.emailCuenta}
        </p>
        <p>
          <span className="text-muted-foreground">Responsable:</span>{" "}
          {resolveMemberName(members, cuenta.responsableId)}
        </p>
        {cuenta.notas && (
          <p>
            <span className="text-muted-foreground">Notas:</span> {cuenta.notas}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
