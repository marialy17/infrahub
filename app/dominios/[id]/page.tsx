"use client";

// app/dominios/[id]/page.tsx — FE-001 (detalle).
import { use } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { DominioDetailCard } from "@/components/recursos/DominioDetailCard";
import { QueryErrorBoundary } from "@/components/recursos/QueryErrorBoundary";
import type { Id } from "@/convex/_generated/dataModel";

function DominioDetail({ id }: { id: Id<"dominios"> }) {
  const dominio = useQuery(api.dominios.get, { id });
  if (dominio === undefined) {
    return <Skeleton className="h-48 w-full" />;
  }
  return <DominioDetailCard dominio={dominio} />;
}

export default function DominioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <QueryErrorBoundary>
        <DominioDetail id={id as Id<"dominios">} />
      </QueryErrorBoundary>
    </main>
  );
}
