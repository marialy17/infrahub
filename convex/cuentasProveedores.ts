// convex/cuentasProveedores.ts
//
// BE-001: CRUD de cuentas de proveedores (docs/project/05-specs/BE-001-
// backend-cuentas-proveedores.md). Toda query valida sesión vía
// requireAuth; toda mutation de escritura valida rol vía requireRole
// (convex/lib/auth.ts, NF-001).
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./lib/auth";

const tipoProveedorValidator = v.union(
  v.literal("hosting"),
  v.literal("dominio"),
  v.literal("dns"),
  v.literal("email"),
  v.literal("cloud"),
  v.literal("otro"),
);

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.db.query("cuentasProveedores").collect();
  },
});

export const get = query({
  args: { id: v.id("cuentasProveedores") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const cuenta = await ctx.db.get(args.id);
    if (!cuenta) throw new ConvexError("Cuenta de proveedor no encontrada");
    const servidores = await ctx.db
      .query("servidores")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .collect();
    const dominios = await ctx.db
      .query("dominios")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .collect();
    return { ...cuenta, servidores, dominios };
  },
});

export const create = mutation({
  args: {
    proveedor: v.string(),
    tipoProveedor: tipoProveedorValidator,
    responsableId: v.string(),
    emailCuenta: v.string(),
    fechaRenovacion: v.optional(v.number()),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    if (args.proveedor.trim() === "" || args.emailCuenta.trim() === "") {
      throw new ConvexError("Proveedor y email de la cuenta son requeridos");
    }
    return await ctx.db.insert("cuentasProveedores", {
      ...args,
      estado: "activa",
      updatedBy: userId,
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("cuentasProveedores"),
    proveedor: v.optional(v.string()),
    tipoProveedor: v.optional(tipoProveedorValidator),
    responsableId: v.optional(v.string()),
    emailCuenta: v.optional(v.string()),
    fechaRenovacion: v.optional(v.number()),
    notas: v.optional(v.string()),
    estado: v.optional(v.union(v.literal("activa"), v.literal("inactiva"))),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    const { id, ...changes } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Cuenta de proveedor no encontrada");
    if (changes.proveedor !== undefined && changes.proveedor.trim() === "") {
      throw new ConvexError("Proveedor y email de la cuenta son requeridos");
    }
    if (changes.emailCuenta !== undefined && changes.emailCuenta.trim() === "") {
      throw new ConvexError("Proveedor y email de la cuenta son requeridos");
    }
    await ctx.db.patch(id, { ...changes, updatedBy: userId, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("cuentasProveedores") },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin", "manager"]);
    const servidoresVinculados = await ctx.db
      .query("servidores")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .first();
    const dominiosVinculados = await ctx.db
      .query("dominios")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .first();
    if (servidoresVinculados || dominiosVinculados) {
      throw new ConvexError(
        "No puedes eliminar una cuenta de proveedor con servidores o dominios vinculados",
      );
    }
    await ctx.db.delete(args.id);
  },
});
