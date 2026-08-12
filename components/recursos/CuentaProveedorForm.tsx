"use client";

// components/recursos/CuentaProveedorForm.tsx — FE-004. Un solo
// componente para crear y editar (prop `mode`).
import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/recursos/NativeSelect";
import { SecretosWarning } from "@/components/recursos/SecretosWarning";
import { useOrgMembers } from "@/lib/useOrgMembers";
import { formatFecha } from "@/lib/formatFecha";
import type { CuentaProveedorDetail } from "@/components/recursos/CuentaProveedorDetailCard";

const TIPOS = ["hosting", "dominio", "dns", "email", "cloud", "otro"] as const;

type Props =
  | { mode: "create"; cuenta?: undefined; onSuccess: () => void; onCancel: () => void }
  | { mode: "edit"; cuenta: CuentaProveedorDetail; onSuccess: () => void; onCancel: () => void };

function errorMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    return typeof error.data === "string" ? error.data : "Ocurrió un error inesperado";
  }
  return "Ocurrió un error inesperado";
}

export function CuentaProveedorForm({ mode, cuenta, onSuccess, onCancel }: Props) {
  const createCuenta = useMutation(api.cuentasProveedores.create);
  const updateCuenta = useMutation(api.cuentasProveedores.update);
  const members = useOrgMembers();

  const [proveedor, setProveedor] = useState(cuenta?.proveedor ?? "");
  const [tipoProveedor, setTipoProveedor] = useState(cuenta?.tipoProveedor ?? "");
  const [responsableId, setResponsableId] = useState(cuenta?.responsableId ?? "");
  const [emailCuenta, setEmailCuenta] = useState(cuenta?.emailCuenta ?? "");
  const [fechaRenovacionStr, setFechaRenovacionStr] = useState(
    cuenta?.fechaRenovacion ? formatFecha(cuenta.fechaRenovacion) : "",
  );
  const [notas, setNotas] = useState(cuenta?.notas ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        proveedor,
        tipoProveedor: tipoProveedor as (typeof TIPOS)[number],
        responsableId,
        emailCuenta,
        ...(fechaRenovacionStr
          ? { fechaRenovacion: new Date(`${fechaRenovacionStr}T00:00:00`).getTime() }
          : {}),
        ...(notas.trim() ? { notas } : {}),
      };
      if (mode === "create") {
        await createCuenta(payload);
      } else {
        await updateCuenta({ id: cuenta._id, ...payload });
      }
      onSuccess();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4">
      <div className="grid gap-1.5">
        <Label htmlFor="cuenta-proveedor">Proveedor</Label>
        <Input
          id="cuenta-proveedor"
          value={proveedor}
          onChange={(e) => setProveedor(e.target.value)}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="cuenta-tipo">Tipo</Label>
        <NativeSelect
          id="cuenta-tipo"
          value={tipoProveedor}
          onChange={(e) => setTipoProveedor(e.target.value)}
        >
          <option value="" disabled>
            Seleccionar...
          </option>
          {TIPOS.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="cuenta-responsable">Responsable</Label>
        <NativeSelect
          id="cuenta-responsable"
          value={responsableId}
          onChange={(e) => setResponsableId(e.target.value)}
        >
          <option value="" disabled>
            {members === undefined ? "Cargando..." : "Seleccionar..."}
          </option>
          {members?.map((m) => (
            <option key={m.userId} value={m.userId}>
              {m.name}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="cuenta-email">Email de cuenta</Label>
        <Input
          id="cuenta-email"
          type="email"
          value={emailCuenta}
          onChange={(e) => setEmailCuenta(e.target.value)}
        />
        <SecretosWarning />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="cuenta-renovacion">Renovación (opcional)</Label>
        <Input
          id="cuenta-renovacion"
          type="date"
          value={fechaRenovacionStr}
          onChange={(e) => setFechaRenovacionStr(e.target.value)}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="cuenta-notas">Notas</Label>
        <Textarea id="cuenta-notas" value={notas} onChange={(e) => setNotas(e.target.value)} />
        <SecretosWarning />
      </div>

      <div className="flex justify-end gap-2 pb-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
