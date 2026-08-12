"use client";

// app/servidores/[id]/page.tsx — FE-003 (detalle).
import { use } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ServidorDetailCard } from "@/components/recursos/ServidorDetailCard";
import { QueryErrorBoundary } from "@/components/recursos/QueryErrorBoundary";
import type { Id } from "@/convex/_generated/dataModel";

function ServidorDetail({ id }: { id: Id<"servidores"> }) {
  const servidor = useQuery(api.servidores.get, { id });
  if (servidor === undefined) {
    return <Skeleton className="h-48 w-full" />;
  }
  return <ServidorDetailCard servidor={servidor} />;
}

export default function ServidorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <QueryErrorBoundary>
        <ServidorDetail id={id as Id<"servidores">} />
      </QueryErrorBoundary>
    </main>
  );
}
