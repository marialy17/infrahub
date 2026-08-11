// convex/servidores.ts
//
// BE-002: CRUD de servidores (docs/project/05-specs/BE-002-backend-
// servidores.md). Mismo patrón de convex/cuentasProveedores.ts (BE-001):
// toda query valida sesión vía requireAuth; toda mutation de escritura
// valida rol vía requireRole (convex/lib/auth.ts, NF-001).
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./lib/auth";

const ambienteValidator = v.union(v.literal("dev"), v.literal("staging"), v.literal("prod"));

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.db.query("servidores").collect();
  },
});

export const get = query({
  args: { id: v.id("servidores") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const servidor = await ctx.db.get(args.id);
    if (!servidor) throw new ConvexError("Servidor no encontrado");
    const cuentaProveedor = await ctx.db.get(servidor.cuentaProveedorId);
    const dominios = await ctx.db
      .query("dominios")
      .withIndex("by_servidor", (q) => q.eq("servidorId", args.id))
      .collect();
    return { ...servidor, cuentaProveedor, dominios };
  },
});

export const create = mutation({
  args: {
    nombre: v.string(),
    cuentaProveedorId: v.id("cuentasProveedores"),
    ip: v.optional(v.string()),
    ambiente: ambienteValidator,
    responsableId: v.string(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    if (args.nombre.trim() === "") throw new ConvexError("El nombre del servidor es requerido");
    const cuenta = await ctx.db.get(args.cuentaProveedorId);
    if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");
    return await ctx.db.insert("servidores", {
      ...args,
      estado: "activo",
      updatedBy: userId,
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("servidores"),
    nombre: v.optional(v.string()),
    cuentaProveedorId: v.optional(v.id("cuentasProveedores")),
    ip: v.optional(v.string()),
    ambiente: v.optional(ambienteValidator),
    responsableId: v.optional(v.string()),
    estado: v.optional(v.union(v.literal("activo"), v.literal("inactivo"))),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    const { id, ...changes } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Servidor no encontrado");

    if (changes.nombre !== undefined && changes.nombre.trim() === "") {
      throw new ConvexError("El nombre del servidor es requerido");
    }

    if (changes.cuentaProveedorId !== undefined) {
      const cuenta = await ctx.db.get(changes.cuentaProveedorId);
      if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");
    }

    await ctx.db.patch(id, { ...changes, updatedBy: userId, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("servidores") },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager"]);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new ConvexError("Servidor no encontrado");

    const dominiosVinculados = await ctx.db
      .query("dominios")
      .withIndex("by_servidor", (q) => q.eq("servidorId", args.id))
      .collect();
    for (const dominio of dominiosVinculados) {
      await ctx.db.patch(dominio._id, {
        servidorId: undefined,
        updatedBy: userId,
        updatedAt: Date.now(),
      });
    }

    await ctx.db.delete(args.id);
  },
});
