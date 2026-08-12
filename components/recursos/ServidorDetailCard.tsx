"use client";

// components/recursos/ServidorDetailCard.tsx — FE-003. La sección
// "Relacionados" (cuenta de proveedor / dominios que apuntan aquí) es
// FE-007 (Sprint 3).
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EstadoBadge, type Estado } from "@/components/recursos/EstadoBadge";
import { ServidorForm } from "@/components/recursos/ServidorForm";
import { useCanWrite } from "@/lib/roles";
import { useOrgMembers, resolveMemberName } from "@/lib/useOrgMembers";
import type { Id } from "@/convex/_generated/dataModel";

export type ServidorDetail = {
  _id: Id<"servidores">;
  nombre: string;
  cuentaProveedorId: Id<"cuentasProveedores">;
  ip?: string;
  ambiente: string;
  responsableId: string;
  estado: Estado;
  notas?: string;
};

export function ServidorDetailCard({ servidor }: { servidor: ServidorDetail }) {
  const canWrite = useCanWrite();
  const members = useOrgMembers();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-xl">{servidor.nombre}</CardTitle>
          <EstadoBadge estado={servidor.estado} />
        </div>
        {canWrite && (
          <Sheet open={editOpen} onOpenChange={setEditOpen}>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Editar
            </Button>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Editar servidor</SheetTitle>
              </SheetHeader>
              <ServidorForm
                mode="edit"
                servidor={servidor}
                onSuccess={() => setEditOpen(false)}
                onCancel={() => setEditOpen(false)}
              />
            </SheetContent>
          </Sheet>
        )}
      </CardHeader>
      <CardContent className="grid gap-2 text-sm">
        <p>
          <span className="text-muted-foreground">Ambiente:</span>{" "}
          <Badge variant="outline">{servidor.ambiente}</Badge>
          {"  "}
          {servidor.ip && (
            <>
              <span className="text-muted-foreground">IP:</span> {servidor.ip}
            </>
          )}
        </p>
        <p>
          <span className="text-muted-foreground">Responsable:</span>{" "}
          {resolveMemberName(members, servidor.responsableId)}
        </p>
        {servidor.notas && (
          <p>
            <span className="text-muted-foreground">Notas:</span> {servidor.notas}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
