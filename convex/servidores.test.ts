/// <reference types="vite/client" />
//
// BE-002: docs/project/07-tests/BE-002.md — T-BE002-I01..I07.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import type { Role } from "./lib/auth";

const modules = import.meta.glob("./**/*.ts");

function asRole(t: ReturnType<typeof convexTest>, role: Role, subject = "user_test") {
  return t.withIdentity({ subject, org_role: `org:${role}` });
}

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

test("T-BE002-I01: crear servidor con campos válidos", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  const id = await asRole(t, "developer").mutation(api.servidores.create, {
    nombre: "prod-web-01",
    cuentaProveedorId: cuentaId,
    ambiente: "prod",
    responsableId: "user_123",
  });
  expect(id).toBeDefined();

  const servidor = await asRole(t, "developer").query(api.servidores.get, { id });
  expect(servidor.estado).toBe("activo");
  expect(servidor.updatedBy).toBe("user_test");
  expect(servidor.updatedAt).toBeGreaterThan(0);
});

test("T-BE002-I02: get retorna cuenta de proveedor y dominios vinculados", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await asRole(t, "admin").mutation(api.servidores.create, {
    nombre: "prod-web-01",
    cuentaProveedorId: cuentaId,
    ambiente: "prod",
    responsableId: "user_123",
  });

  await t.run(async (ctx) => {
    await ctx.db.insert("dominios", {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      servidorId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: true,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("dominios", {
      nombre: "otro.com",
      cuentaProveedorId: cuentaId,
      servidorId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: false,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
  });

  const servidor = await asRole(t, "admin").query(api.servidores.get, { id: servidorId });
  expect(servidor.cuentaProveedor?._id).toBe(cuentaId);
  expect(servidor.dominios).toHaveLength(2);
});

test("T-BE002-I03: crear servidor sin cuentaProveedorId válido falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  await t.run((ctx) => ctx.db.delete(cuentaId)); // id con formato válido, ya no existe

  await expect(
    asRole(t, "admin").mutation(api.servidores.create, {
      nombre: "prod-web-01",
      cuentaProveedorId: cuentaId,
      ambiente: "prod",
      responsableId: "user_123",
    }),
  ).rejects.toThrow("La cuenta de proveedor especificada no existe");
});

test("T-BE002-I04: crear servidor sin responsableId falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  await expect(
    asRole(t, "admin").mutation(
      api.servidores.create,
      // @ts-expect-error - responsableId omitido a propósito, es lo que este test valida
      {
        nombre: "prod-web-01",
        cuentaProveedorId: cuentaId,
        ambiente: "prod",
      },
    ),
  ).rejects.toThrow();
});

test("T-BE002-I05: eliminar servidor con dominios vinculados desvincula esos dominios", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await asRole(t, "admin").mutation(api.servidores.create, {
    nombre: "prod-web-01",
    cuentaProveedorId: cuentaId,
    ambiente: "prod",
    responsableId: "user_123",
  });

  const [dominioId1, dominioId2] = await t.run(async (ctx) => [
    await ctx.db.insert("dominios", {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      servidorId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: true,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
    await ctx.db.insert("dominios", {
      nombre: "otro.com",
      cuentaProveedorId: cuentaId,
      servidorId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: false,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  ]);

  await asRole(t, "admin").mutation(api.servidores.remove, { id: servidorId });

  const [dominio1, dominio2] = await t.run((ctx) =>
    Promise.all([ctx.db.get(dominioId1), ctx.db.get(dominioId2)]),
  );
  expect(dominio1?.servidorId).toBeUndefined();
  expect(dominio2?.servidorId).toBeUndefined();
  expect(dominio1?.updatedBy).toBe("user_test");
});

test("T-BE002-I06: editar un servidor con nombre vacío falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await asRole(t, "admin").mutation(api.servidores.create, {
    nombre: "prod-web-01",
    cuentaProveedorId: cuentaId,
    ambiente: "prod",
    responsableId: "user_123",
  });

  await expect(
    asRole(t, "admin").mutation(api.servidores.update, { id: servidorId, nombre: "  " }),
  ).rejects.toThrow("El nombre del servidor es requerido");

  const servidor = await asRole(t, "admin").query(api.servidores.get, { id: servidorId });
  expect(servidor.nombre).toBe("prod-web-01");
});

test("T-BE002-I07: editar un servidor con cuentaProveedorId inexistente falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await asRole(t, "admin").mutation(api.servidores.create, {
    nombre: "prod-web-01",
    cuentaProveedorId: cuentaId,
    ambiente: "prod",
    responsableId: "user_123",
  });

  const otraCuentaId = await seedCuentaProveedor(t);
  await t.run((ctx) => ctx.db.delete(otraCuentaId));

  await expect(
    asRole(t, "admin").mutation(api.servidores.update, {
      id: servidorId,
      cuentaProveedorId: otraCuentaId,
    }),
  ).rejects.toThrow("La cuenta de proveedor especificada no existe");

  const servidor = await asRole(t, "admin").query(api.servidores.get, { id: servidorId });
  expect(servidor.cuentaProveedorId).toBe(cuentaId);
});
