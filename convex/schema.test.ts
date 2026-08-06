/// <reference types="vite/client" />
//
// DA-001: docs/project/07-tests/DA-001.md — T-DA001-U01, U02, U03.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

test("T-DA001-U01: insert cuentaProveedor with all required fields", async () => {
  const t = convexTest(schema, modules);
  const id = await t.run((ctx) =>
    ctx.db.insert("cuentasProveedores", {
      proveedor: "AWS",
      tipoProveedor: "cloud",
      responsableId: "user_123",
      emailCuenta: "aws@empresa.com",
      estado: "activa",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  );
  expect(id).toBeDefined();
});

test("T-DA001-U02: insert with invalid tipoProveedor rejects", async () => {
  const t = convexTest(schema, modules);
  await expect(
    t.run((ctx) =>
      ctx.db.insert("cuentasProveedores", {
        proveedor: "AWS",
        // @ts-expect-error - fuera del enum a propósito, es lo que este test valida
        tipoProveedor: "invalido",
        responsableId: "user_123",
        emailCuenta: "aws@empresa.com",
        estado: "activa",
        updatedBy: "user_123",
        updatedAt: Date.now(),
      }),
    ),
  ).rejects.toThrow();
});

test("T-DA001-U03: by_estado index returns only matching estado", async () => {
  const t = convexTest(schema, modules);
  await t.run(async (ctx) => {
    await ctx.db.insert("cuentasProveedores", {
      proveedor: "AWS",
      tipoProveedor: "cloud",
      responsableId: "user_123",
      emailCuenta: "aws@empresa.com",
      estado: "activa",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("cuentasProveedores", {
      proveedor: "Cloudflare",
      tipoProveedor: "dns",
      responsableId: "user_123",
      emailCuenta: "cloudflare@empresa.com",
      estado: "activa",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("cuentasProveedores", {
      proveedor: "GoDaddy",
      tipoProveedor: "dominio",
      responsableId: "user_123",
      emailCuenta: "godaddy@empresa.com",
      estado: "inactiva",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
  });

  const activas = await t.run((ctx) =>
    ctx.db
      .query("cuentasProveedores")
      .withIndex("by_estado", (q) => q.eq("estado", "activa"))
      .collect(),
  );
  expect(activas).toHaveLength(2);
});
