// convex/schema.ts
//
// DA-001: tabla cuentasProveedores (docs/project/05-specs/DA-001-schema-
// cuentas-proveedores.md).
// DA-002: tabla servidores (docs/project/05-specs/DA-002-schema-
// servidores.md).
// DA-003: tabla dominios (docs/project/05-specs/DA-003-schema-dominios.md).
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

  servidores: defineTable({
    nombre: v.string(),
    cuentaProveedorId: v.id("cuentasProveedores"), // un servidor no existe sin proveedor de hosting (F-1.3 AC5)
    ip: v.optional(v.string()),
    ambiente: v.union(v.literal("dev"), v.literal("staging"), v.literal("prod")),
    responsableId: v.string(), // Clerk user id — principio "todo tiene dueño"
    estado: v.union(v.literal("activo"), v.literal("inactivo")),
    notas: v.optional(v.string()), // texto libre — advertencia contra secretos en NF-003/FE-005
    updatedBy: v.string(), // Clerk user id
    updatedAt: v.number(), // timestamp
  }).index("by_cuentaProveedor", ["cuentaProveedorId"]),

  dominios: defineTable({
    nombre: v.string(), // único en el catálogo (F-1.1 AC8) — unicidad validada en la mutation create, no acá
    cuentaProveedorId: v.id("cuentasProveedores"), // proveedor registrador
    servidorId: v.optional(v.id("servidores")), // a qué servidor apunta, si aplica (F-1.1 AC6)
    fechaVencimiento: v.number(), // timestamp — estado se deriva de este campo, nunca se persiste (ver DA-003)
    autoRenovacion: v.boolean(),
    responsableId: v.string(), // Clerk user id — principio "todo tiene dueño"
    notas: v.optional(v.string()), // texto libre — advertencia contra secretos en NF-003/FE-006
    updatedBy: v.string(), // Clerk user id
    updatedAt: v.number(), // timestamp
  })
    .index("by_nombre", ["nombre"])
    .index("by_cuentaProveedor", ["cuentaProveedorId"])
    .index("by_servidor", ["servidorId"]),
});
