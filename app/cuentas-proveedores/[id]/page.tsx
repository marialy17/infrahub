"use client";

// app/cuentas-proveedores/[id]/page.tsx — FE-002 (detalle).
import { use } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { CuentaProveedorDetailCard } from "@/components/recursos/CuentaProveedorDetailCard";
import { QueryErrorBoundary } from "@/components/recursos/QueryErrorBoundary";
import type { Id } from "@/convex/_generated/dataModel";

function CuentaDetail({ id }: { id: Id<"cuentasProveedores"> }) {
  const cuenta = useQuery(api.cuentasProveedores.get, { id });
  if (cuenta === undefined) {
    return <Skeleton className="h-48 w-full" />;
  }
  return <CuentaProveedorDetailCard cuenta={cuenta} />;
}

export default function CuentaProveedorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <QueryErrorBoundary>
        <CuentaDetail id={id as Id<"cuentasProveedores">} />
      </QueryErrorBoundary>
    </main>
  );
}
