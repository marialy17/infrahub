"use client";

// app/servidores/page.tsx — FE-003 (lista) + FE-005 (trigger de alta).
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ServidoresTable } from "@/components/recursos/ServidoresTable";
import { ServidorForm } from "@/components/recursos/ServidorForm";
import { QueryErrorBoundary } from "@/components/recursos/QueryErrorBoundary";
import { useCanWrite } from "@/lib/roles";

function ServidoresList() {
  const servidores = useQuery(api.servidores.list);
  if (servidores === undefined) {
    return <Skeleton className="h-64 w-full" />;
  }
  return <ServidoresTable data={servidores} />;
}

export default function ServidoresPage() {
  const canWrite = useCanWrite();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Servidores</h1>
        {canWrite && (
          <Sheet open={createOpen} onOpenChange={setCreateOpen}>
            <Button onClick={() => setCreateOpen(true)}>Nuevo servidor</Button>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Nuevo servidor</SheetTitle>
              </SheetHeader>
              <ServidorForm
                mode="create"
                onSuccess={() => setCreateOpen(false)}
                onCancel={() => setCreateOpen(false)}
              />
            </SheetContent>
          </Sheet>
        )}
      </div>
      <QueryErrorBoundary>
        <ServidoresList />
      </QueryErrorBoundary>
    </main>
  );
}
