// convex/schema.ts
//
// DA-001: tabla cuentasProveedores (docs/project/05-specs/DA-001-schema-
// cuentas-proveedores.md). servidores y dominios se agregan acá mismo
// cuando se implementen DA-002/DA-003 — no se inventan de antemano.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  cuentasProveedores: defineTable({
    proveedor: v.string(),
    tipoProveedor: v.union(
      v.literal("hosting"),
      v.literal("dominio"),
      v.literal("dns"),
      v.literal("email"),
      v.literal("cloud"),
      v.literal("otro"),
    ),
    responsableId: v.string(), // Clerk user id — principio "todo tiene dueño"
    emailCuenta: v.string(),
    fechaRenovacion: v.optional(v.number()),
    notas: v.optional(v.string()), // texto libre — advertencia contra secretos en NF-003/FE-004
    estado: v.union(v.literal("activa"), v.literal("inactiva")),
    updatedBy: v.string(), // Clerk user id
    updatedAt: v.number(), // timestamp
  }).index("by_estado", ["estado"]),
});
