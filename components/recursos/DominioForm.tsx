"use client";

// components/recursos/DominioForm.tsx — FE-006. Un solo componente para
// crear y editar (prop `mode`). Sin librería de formularios (no está en
// el stack aprobado, ver FE-006 "Paquetes") — estado controlado a mano.
import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { NativeSelect } from "@/components/recursos/NativeSelect";
import { SecretosWarning } from "@/components/recursos/SecretosWarning";
import { useOrgMembers } from "@/lib/useOrgMembers";
import { formatFecha } from "@/lib/formatFecha";
import { parseFechaVencimiento } from "@/lib/parseFechaVencimiento";
import type { DominioDetail } from "@/components/recursos/DominioDetailCard";

type Props =
  | { mode: "create"; dominio?: undefined; onSuccess: () => void; onCancel: () => void }
  | { mode: "edit"; dominio: DominioDetail; onSuccess: () => void; onCancel: () => void };

function errorMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    return typeof error.data === "string" ? error.data : "Ocurrió un error inesperado";
  }
  return "Ocurrió un error inesperado";
}

export function DominioForm({ mode, dominio, onSuccess, onCancel }: Props) {
  const createDominio = useMutation(api.dominios.create);
  const updateDominio = useMutation(api.dominios.update);
  const cuentas = useQuery(api.cuentasProveedores.list);
  const servidores = useQuery(api.servidores.list);
  const members = useOrgMembers();

  const [nombre, setNombre] = useState(dominio?.nombre ?? "");
  const [cuentaProveedorId, setCuentaProveedorId] = useState(dominio?.cuentaProveedorId ?? "");
  const [servidorId, setServidorId] = useState(dominio?.servidorId ?? "");
  const [fechaVencimientoStr, setFechaVencimientoStr] = useState(
    dominio ? formatFecha(dominio.fechaVencimiento) : "",
  );
  const [autoRenovacion, setAutoRenovacion] = useState(dominio?.autoRenovacion ?? false);
  const [responsableId, setResponsableId] = useState(dominio?.responsableId ?? "");
  const [notas, setNotas] = useState(dominio?.notas ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        nombre,
        cuentaProveedorId: cuentaProveedorId as Id<"cuentasProveedores">,
        fechaVencimiento: parseFechaVencimiento(fechaVencimientoStr),
        autoRenovacion,
        responsableId,
        ...(notas.trim() ? { notas } : {}),
        // servidorId: clave OMITIDA por completo (no `undefined`) cuando
        // se elige "ninguno" — update no soporta desvincular explícito,
        // solo "no tocar" (ver BE-003 "Qué NO hace").
        ...(servidorId ? { servidorId: servidorId as Id<"servidores"> } : {}),
      };
      if (mode === "create") {
        await createDominio(payload);
      } else {
        await updateDominio({ id: dominio._id, ...payload });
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
        <Label htmlFor="dominio-nombre">Nombre</Label>
        <Input
          id="dominio-nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="ejemplo.com"
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="dominio-cuenta">Cuenta proveedor</Label>
        <NativeSelect
          id="dominio-cuenta"
          value={cuentaProveedorId}
          onChange={(e) => setCuentaProveedorId(e.target.value)}
        >
          <option value="" disabled>
            {cuentas === undefined ? "Cargando..." : "Seleccionar..."}
          </option>
          {cuentas?.map((c) => (
            <option key={c._id} value={c._id}>
              {c.proveedor}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="dominio-servidor">Servidor (opcional)</Label>
        <NativeSelect
          id="dominio-servidor"
          value={servidorId}
          onChange={(e) => setServidorId(e.target.value)}
        >
          <option value="">— ninguno —</option>
          {servidores?.map((s) => (
            <option key={s._id} value={s._id}>
              {s.nombre}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="dominio-vencimiento">Fecha de vencimiento</Label>
        <Input
          id="dominio-vencimiento"
          type="date"
          value={fechaVencimientoStr}
          onChange={(e) => setFechaVencimientoStr(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="dominio-auto-renovacion"
          checked={autoRenovacion}
          onCheckedChange={setAutoRenovacion}
        />
        <Label htmlFor="dominio-auto-renovacion">Auto-renovación</Label>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="dominio-responsable">Responsable</Label>
        <NativeSelect
          id="dominio-responsable"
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
        <Label htmlFor="dominio-notas">Notas</Label>
        <Textarea id="dominio-notas" value={notas} onChange={(e) => setNotas(e.target.value)} />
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
