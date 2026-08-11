// convex/dominios.ts
//
// BE-003: CRUD de dominios (docs/project/05-specs/BE-003-backend-
// dominios.md). Mismo patrón de convex/cuentasProveedores.ts (BE-001) y
// convex/servidores.ts (BE-002): toda query valida sesión vía requireAuth;
// toda mutation de escritura valida rol vía requireRole (convex/lib/auth.ts,
// NF-001). `estado` se deriva siempre de `fechaVencimiento` vía
// computeEstado, nunca se acepta como input ni se persiste (DA-003).
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./lib/auth";
import { computeEstado } from "./lib/dominios";

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    const dominios = await ctx.db.query("dominios").collect();
    return dominios.map((d) => ({ ...d, estado: computeEstado(d.fechaVencimiento) }));
  },
});

export const get = query({
  args: { id: v.id("dominios") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const dominio = await ctx.db.get(args.id);
    if (!dominio) throw new ConvexError("Dominio no encontrado");
    const cuentaProveedor = await ctx.db.get(dominio.cuentaProveedorId);
    const servidor = dominio.servidorId ? await ctx.db.get(dominio.servidorId) : null;
    return { ...dominio, estado: computeEstado(dominio.fechaVencimiento), cuentaProveedor, servidor };
  },
});

export const create = mutation({
  args: {
    nombre: v.string(),
    cuentaProveedorId: v.id("cuentasProveedores"),
    servidorId: v.optional(v.id("servidores")),
    fechaVencimiento: v.number(),
    autoRenovacion: v.boolean(),
    responsableId: v.string(),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    if (args.nombre.trim() === "") throw new ConvexError("El nombre del dominio es requerido");

    const existente = await ctx.db
      .query("dominios")
      .withIndex("by_nombre", (q) => q.eq("nombre", args.nombre))
      .first();
    if (existente) throw new ConvexError("Ya existe un dominio con ese nombre");

    const cuenta = await ctx.db.get(args.cuentaProveedorId);
    if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");

    if (args.servidorId) {
      const servidor = await ctx.db.get(args.servidorId);
      if (!servidor) throw new ConvexError("El servidor especificado no existe");
    }

    return await ctx.db.insert("dominios", {
      ...args,
      updatedBy: userId,
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("dominios"),
    nombre: v.optional(v.string()),
    cuentaProveedorId: v.optional(v.id("cuentasProveedores")),
    servidorId: v.optional(v.id("servidores")),
    fechaVencimiento: v.optional(v.number()),
    autoRenovacion: v.optional(v.boolean()),
    responsableId: v.optional(v.string()),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    const { id, ...changes } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Dominio no encontrado");

    if (changes.nombre !== undefined) {
      if (changes.nombre.trim() === "") {
        throw new ConvexError("El nombre del dominio es requerido");
      }
      const existente = await ctx.db
        .query("dominios")
        .withIndex("by_nombre", (q) => q.eq("nombre", changes.nombre!))
        .first();
      if (existente && existente._id !== id) {
        throw new ConvexError("Ya existe un dominio con ese nombre");
      }
    }

    if (changes.cuentaProveedorId !== undefined) {
      const cuenta = await ctx.db.get(changes.cuentaProveedorId);
      if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");
    }

    if (changes.servidorId !== undefined) {
      const servidor = await ctx.db.get(changes.servidorId);
      if (!servidor) throw new ConvexError("El servidor especificado no existe");
    }

    // fechaVencimiento no requiere ninguna acción especial acá: no hay
    // `estado` persistido que recalcular. list/get siempre lo derivan de
    // fechaVencimiento en el momento de la lectura (ver computeEstado).

    await ctx.db.patch(id, { ...changes, updatedBy: userId, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("dominios") },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin", "manager"]);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new ConvexError("Dominio no encontrado");
    await ctx.db.delete(args.id);
  },
});
