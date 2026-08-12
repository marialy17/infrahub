"use client";

// components/recursos/ServidorForm.tsx — FE-005. Un solo componente
// para crear y editar (prop `mode`). `SecretosWarning` se reutiliza de
// FE-004.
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
import { NativeSelect } from "@/components/recursos/NativeSelect";
import { SecretosWarning } from "@/components/recursos/SecretosWarning";
import { useOrgMembers } from "@/lib/useOrgMembers";
import type { ServidorDetail } from "@/components/recursos/ServidorDetailCard";

const AMBIENTES = ["dev", "staging", "prod"] as const;

type Props =
  | { mode: "create"; servidor?: undefined; onSuccess: () => void; onCancel: () => void }
  | { mode: "edit"; servidor: ServidorDetail; onSuccess: () => void; onCancel: () => void };

function errorMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    return typeof error.data === "string" ? error.data : "Ocurrió un error inesperado";
  }
  return "Ocurrió un error inesperado";
}

export function ServidorForm({ mode, servidor, onSuccess, onCancel }: Props) {
  const createServidor = useMutation(api.servidores.create);
  const updateServidor = useMutation(api.servidores.update);
  const cuentas = useQuery(api.cuentasProveedores.list);
  const members = useOrgMembers();

  const [nombre, setNombre] = useState(servidor?.nombre ?? "");
  const [cuentaProveedorId, setCuentaProveedorId] = useState(servidor?.cuentaProveedorId ?? "");
  const [ip, setIp] = useState(servidor?.ip ?? "");
  const [ambiente, setAmbiente] = useState(servidor?.ambiente ?? "");
  const [responsableId, setResponsableId] = useState(servidor?.responsableId ?? "");
  const [notas, setNotas] = useState(servidor?.notas ?? "");
  const [submitting, setSubmitting] = useState(false);

  // FE-005 "Comportamiento": sin cuentas de proveedor registradas, avisa
  // en vez de permitir un submit que fallará en el backend (BE-002 RN1).
  const sinCuentas = cuentas !== undefined && cuentas.length === 0;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        nombre,
        cuentaProveedorId: cuentaProveedorId as Id<"cuentasProveedores">,
        ambiente: ambiente as (typeof AMBIENTES)[number],
        responsableId,
        ...(ip.trim() ? { ip } : {}),
        ...(notas.trim() ? { notas } : {}),
      };
      if (mode === "create") {
        await createServidor(payload);
      } else {
        await updateServidor({ id: servidor._id, ...payload });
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
      {sinCuentas && (
        <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">
          Registra una cuenta de proveedor antes de crear un servidor.
        </p>
      )}

      <div className="grid gap-1.5">
        <Label htmlFor="servidor-nombre">Nombre</Label>
        <Input
          id="servidor-nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="servidor-cuenta">Cuenta proveedor</Label>
        <NativeSelect
          id="servidor-cuenta"
          value={cuentaProveedorId}
          onChange={(e) => setCuentaProveedorId(e.target.value)}
          disabled={sinCuentas}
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
        <Label htmlFor="servidor-ip">IP (opcional)</Label>
        <Input id="servidor-ip" value={ip} onChange={(e) => setIp(e.target.value)} />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="servidor-ambiente">Ambiente</Label>
        <NativeSelect
          id="servidor-ambiente"
          value={ambiente}
          onChange={(e) => setAmbiente(e.target.value)}
        >
          <option value="" disabled>
            Seleccionar...
          </option>
          {AMBIENTES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="servidor-responsable">Responsable</Label>
        <NativeSelect
          id="servidor-responsable"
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
        <Label htmlFor="servidor-notas">Notas</Label>
        <Textarea id="servidor-notas" value={notas} onChange={(e) => setNotas(e.target.value)} />
        <SecretosWarning />
      </div>

      <div className="flex justify-end gap-2 pb-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting || sinCuentas}>
          {submitting ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
