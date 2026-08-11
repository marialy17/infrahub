/// <reference types="vite/client" />
//
// DA-001: docs/project/07-tests/DA-001.md — T-DA001-U01, U02, U03.
// DA-002: docs/project/07-tests/DA-002.md — T-DA002-U01, U02, U03.
// DA-003: docs/project/07-tests/DA-003.md — T-DA003-U01, U03.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

async function seedCuentaProveedor(t: ReturnType<typeof convexTest>) {
  return await t.run((ctx) =>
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
}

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

test("T-DA002-U01: insert servidor with all required fields", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await t.run((ctx) =>
    ctx.db.insert("servidores", {
      nombre: "prod-web-01",
      cuentaProveedorId: cuentaId,
      ambiente: "prod",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  );
  expect(id).toBeDefined();
});

test("T-DA002-U02: insert servidor with invalid ambiente rejects", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  await expect(
    t.run((ctx) =>
      ctx.db.insert("servidores", {
        nombre: "x",
        cuentaProveedorId: cuentaId,
        // @ts-expect-error - fuera del enum a propósito, es lo que este test valida
        ambiente: "produccion",
        responsableId: "user_123",
        estado: "activo",
        updatedBy: "user_123",
        updatedAt: Date.now(),
      }),
    ),
  ).rejects.toThrow();
});

test("T-DA002-U03: by_cuentaProveedor index scopes correctly", async () => {
  const t = convexTest(schema, modules);
  const cuentaA = await seedCuentaProveedor(t);
  const cuentaB = await seedCuentaProveedor(t);

  await t.run(async (ctx) => {
    await ctx.db.insert("servidores", {
      nombre: "a-01",
      cuentaProveedorId: cuentaA,
      ambiente: "prod",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("servidores", {
      nombre: "a-02",
      cuentaProveedorId: cuentaA,
      ambiente: "dev",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("servidores", {
      nombre: "b-01",
      cuentaProveedorId: cuentaB,
      ambiente: "staging",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
  });

  const deA = await t.run((ctx) =>
    ctx.db
      .query("servidores")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", cuentaA))
      .collect(),
  );
  expect(deA).toHaveLength(2);
});

test("T-DA003-U01: insert dominio with all required fields, no estado field", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await t.run((ctx) =>
    ctx.db.insert("dominios", {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: true,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  );
  expect(id).toBeDefined();
});

test("T-DA003-U03: by_nombre finds exact match", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  await t.run(async (ctx) => {
    await ctx.db.insert("dominios", {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: true,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("dominios", {
      nombre: "otro.com",
      cuentaProveedorId: cuentaId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: false,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
  });

  const found = await t.run((ctx) =>
    ctx.db
      .query("dominios")
      .withIndex("by_nombre", (q) => q.eq("nombre", "ejemplo.com"))
      .first(),
  );
  expect(found?.nombre).toBe("ejemplo.com");
});
