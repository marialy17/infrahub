"use client";

// components/recursos/ServidoresTable.tsx — FE-003.
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EstadoBadge, type Estado } from "@/components/recursos/EstadoBadge";
import type { Id } from "@/convex/_generated/dataModel";

export type ServidorRow = {
  _id: string;
  nombre: string;
  ambiente: string;
  estado: Estado;
  cuentaProveedorId: Id<"cuentasProveedores">;
};

export function ServidoresTable({ data }: { data: ServidorRow[] }) {
  // Cada fila necesita el nombre del proveedor (wireframe), que no viene
  // en servidores.list (solo servidores.get lo resuelve) — se arma acá
  // un lookup por id contra cuentasProveedores.list en vez de tocar
  // BE-002 (spec ya cerrado en Sprint 1, sin AC que pida el join en list).
  const cuentas = useQuery(api.cuentasProveedores.list);
  const proveedorPorCuenta = new Map(cuentas?.map((c) => [c._id, c.proveedor]));

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No hay servidores registrados todavía.</p>;
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Ambiente</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Proveedor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((servidor) => (
              <TableRow key={servidor._id}>
                <TableCell>
                  <Link href={`/servidores/${servidor._id}`} className="font-medium hover:underline">
                    {servidor.nombre}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{servidor.ambiente}</Badge>
                </TableCell>
                <TableCell>
                  <EstadoBadge estado={servidor.estado} />
                </TableCell>
                <TableCell>{proveedorPorCuenta.get(servidor.cuentaProveedorId) ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 md:hidden">
        {data.map((servidor) => (
          <Link
            key={servidor._id}
            href={`/servidores/${servidor._id}`}
            className="rounded-lg border p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{servidor.nombre}</span>
              <EstadoBadge estado={servidor.estado} />
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-1 text-sm text-muted-foreground">
              <dt>Ambiente</dt>
              <dd>{servidor.ambiente}</dd>
              <dt>Proveedor</dt>
              <dd>{proveedorPorCuenta.get(servidor.cuentaProveedorId) ?? "—"}</dd>
            </dl>
          </Link>
        ))}
      </div>
    </>
  );
}
