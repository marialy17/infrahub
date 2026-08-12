"use client";

// app/cuentas-proveedores/page.tsx — FE-002 (lista) + FE-004 (trigger de alta).
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CuentasProveedoresTable } from "@/components/recursos/CuentasProveedoresTable";
import { CuentaProveedorForm } from "@/components/recursos/CuentaProveedorForm";
import { QueryErrorBoundary } from "@/components/recursos/QueryErrorBoundary";
import { useCanWrite } from "@/lib/roles";

function CuentasList() {
  const cuentas = useQuery(api.cuentasProveedores.list);
  if (cuentas === undefined) {
    return <Skeleton className="h-64 w-full" />;
  }
  return <CuentasProveedoresTable data={cuentas} />;
}

export default function CuentasProveedoresPage() {
  const canWrite = useCanWrite();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cuentas de Proveedores</h1>
        {canWrite && (
          <Sheet open={createOpen} onOpenChange={setCreateOpen}>
            <Button onClick={() => setCreateOpen(true)}>Nueva cuenta</Button>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Nueva cuenta de proveedor</SheetTitle>
              </SheetHeader>
              <CuentaProveedorForm
                mode="create"
                onSuccess={() => setCreateOpen(false)}
                onCancel={() => setCreateOpen(false)}
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
      <QueryErrorBoundary>
        <CuentasList />
      </QueryErrorBoundary>
    </main>
  );
}
