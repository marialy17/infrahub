"use client";

// app/dominios/page.tsx — FE-001 (lista) + FE-006 (trigger de alta).
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DominiosTable } from "@/components/recursos/DominiosTable";
import { DominioForm } from "@/components/recursos/DominioForm";
import { QueryErrorBoundary } from "@/components/recursos/QueryErrorBoundary";
import { useCanWrite } from "@/lib/roles";

function DominiosList() {
  const dominios = useQuery(api.dominios.list);
  if (dominios === undefined) {
    return <Skeleton className="h-64 w-full" />;
  }
  return <DominiosTable data={dominios} />;
}

export default function DominiosPage() {
  const canWrite = useCanWrite();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dominios</h1>
        {canWrite && (
          <Sheet open={createOpen} onOpenChange={setCreateOpen}>
            <Button onClick={() => setCreateOpen(true)}>Nuevo dominio</Button>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Nuevo dominio</SheetTitle>
              </SheetHeader>
              <DominioForm
                mode="create"
                onSuccess={() => setCreateOpen(false)}
                onCancel={() => setCreateOpen(false)}
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
      <QueryErrorBoundary>
        <DominiosList />
      </QueryErrorBoundary>
    </main>
  );
}
