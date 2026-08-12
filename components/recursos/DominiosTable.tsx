"use client";

// components/recursos/DominiosTable.tsx — FE-001.
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EstadoBadge, type Estado } from "@/components/recursos/EstadoBadge";
import { formatFecha } from "@/lib/formatFecha";
import { useOrgMembers, resolveMemberName } from "@/lib/useOrgMembers";

export type DominioRow = {
  _id: string;
  nombre: string;
  estado: Estado;
  fechaVencimiento: number;
  responsableId: string;
};

export function DominiosTable({ data }: { data: DominioRow[] }) {
  const members = useOrgMembers();
  // Populated: ordenado por fechaVencimiento ascendente — lo que vence
  // antes aparece primero (FE-001 "Comportamiento").
  const sorted = [...data].sort((a, b) => a.fechaVencimiento - b.fechaVencimiento);

  if (sorted.length === 0) {
    return <p className="text-sm text-muted-foreground">No hay dominios registrados todavía.</p>;
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Vence</TableHead>
              <TableHead>Responsable</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((dominio) => (
              <TableRow key={dominio._id}>
                <TableCell>
                  <Link href={`/dominios/${dominio._id}`} className="font-medium hover:underline">
                    {dominio.nombre}
                  </Link>
                </TableCell>
                <TableCell>
                  <EstadoBadge estado={dominio.estado} />
                </TableCell>
                <TableCell>{formatFecha(dominio.fechaVencimiento)}</TableCell>
                <TableCell>{resolveMemberName(members, dominio.responsableId)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 md:hidden">
        {sorted.map((dominio) => (
          <Link
            key={dominio._id}
            href={`/dominios/${dominio._id}`}
            className="rounded-lg border p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{dominio.nombre}</span>
              <EstadoBadge estado={dominio.estado} />
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-1 text-sm text-muted-foreground">
              <dt>Vence</dt>
              <dd>{formatFecha(dominio.fechaVencimiento)}</dd>
              <dt>Responsable</dt>
              <dd>{resolveMemberName(members, dominio.responsableId)}</dd>
            </dl>
          </Link>
        ))}
      </div>
    </>
  );
}
