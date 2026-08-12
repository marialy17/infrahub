"use client";

// components/recursos/CuentasProveedoresTable.tsx — FE-002.
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EstadoBadge, type Estado } from "@/components/recursos/EstadoBadge";
import { useOrgMembers, resolveMemberName } from "@/lib/useOrgMembers";

export type CuentaProveedorRow = {
  _id: string;
  proveedor: string;
  tipoProveedor: string;
  responsableId: string;
  estado: Estado;
};

export function CuentasProveedoresTable({ data }: { data: CuentaProveedorRow[] }) {
  const members = useOrgMembers();
  // Populated: ordenado alfabéticamente por proveedor (FE-002 "Comportamiento").
  const sorted = [...data].sort((a, b) => a.proveedor.localeCompare(b.proveedor));

  if (sorted.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No hay cuentas de proveedores registradas todavía.</p>
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Proveedor</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Responsable</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((cuenta) => (
              <TableRow key={cuenta._id}>
                <TableCell>
                  <Link href={`/cuentas-proveedores/${cuenta._id}`} className="font-medium hover:underline">
                    {cuenta.proveedor}
                  </Link>
                </TableCell>
                <TableCell>{cuenta.tipoProveedor}</TableCell>
                <TableCell>{resolveMemberName(members, cuenta.responsableId)}</TableCell>
                <TableCell>
                  <EstadoBadge estado={cuenta.estado} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 md:hidden">
        {sorted.map((cuenta) => (
          <Link
            key={cuenta._id}
            href={`/cuentas-proveedores/${cuenta._id}`}
            className="rounded-lg border p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{cuenta.proveedor}</span>
              <EstadoBadge estado={cuenta.estado} />
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-1 text-sm text-muted-foreground">
              <dt>Tipo</dt>
              <dd>{cuenta.tipoProveedor}</dd>
              <dt>Responsable</dt>
              <dd>{resolveMemberName(members, cuenta.responsableId)}</dd>
            </dl>
          </Link>
        ))}
      </div>
    </>
  );
}
