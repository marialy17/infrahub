/// <reference types="vite/client" />
//
// BE-001: docs/project/07-tests/BE-001.md — T-BE001-I01..I08.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import type { Role } from "./lib/auth";

const modules = import.meta.glob("./**/*.ts");

function asRole(t: ReturnType<typeof convexTest>, role: Role, subject = "user_test") {
  return t.withIdentity({ subject, org_role: `org:${role}` });
}

test("T-BE001-I01: crear cuenta con campos válidos", async () => {
  const t = convexTest(schema, modules);
  const id = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });
  expect(id).toBeDefined();

  const cuenta = await asRole(t, "admin").query(api.cuentasProveedores.get, { id });
  expect(cuenta.estado).toBe("activa");
  expect(cuenta.updatedBy).toBe("user_test");
  expect(cuenta.updatedAt).toBeGreaterThan(0);
});

test("T-BE001-I02: editar una cuenta existente refresca updatedBy/updatedAt", async () => {
  const t = convexTest(schema, modules);
  const id = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });
  const original = await asRole(t, "admin").query(api.cuentasProveedores.get, { id });

  await new Promise((resolve) => setTimeout(resolve, 5));
  await asRole(t, "admin").mutation(api.cuentasProveedores.update, {
    id,
    proveedor: "AWS EU",
  });

  const updated = await asRole(t, "admin").query(api.cuentasProveedores.get, { id });
  expect(updated.proveedor).toBe("AWS EU");
  expect(updated.emailCuenta).toBe("aws@empresa.com");
  expect(updated.updatedAt).toBeGreaterThan(original.updatedAt);
});

test("T-BE001-I03: get retorna servidores y dominios vinculados", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });

  await t.run(async (ctx) => {
    await ctx.db.insert("servidores", {
      nombre: "web-01",
      cuentaProveedorId: cuentaId,
      ambiente: "prod",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("servidores", {
      nombre: "web-02",
      cuentaProveedorId: cuentaId,
      ambiente: "dev",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
    await ctx.db.insert("dominios", {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      fechaVencimiento: Date.now() + 1000 * 60 * 60 * 24 * 90,
      autoRenovacion: true,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    });
  });

  const cuenta = await asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaId });
  expect(cuenta.servidores).toHaveLength(2);
  expect(cuenta.dominios).toHaveLength(1);
});

test("T-BE001-I04: crear cuenta sin responsableId falla", async () => {
  const t = convexTest(schema, modules);
  await expect(
    asRole(t, "admin").mutation(
      api.cuentasProveedores.create,
      // @ts-expect-error - responsableId omitido a propósito, es lo que este test valida
      {
        proveedor: "AWS",
        tipoProveedor: "cloud",
        emailCuenta: "aws@empresa.com",
      },
    ),
  ).rejects.toThrow();
});

test("T-BE001-I05: eliminar cuenta con servidores vinculados falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });
  await t.run((ctx) =>
    ctx.db.insert("servidores", {
      nombre: "web-01",
      cuentaProveedorId: cuentaId,
      ambiente: "prod",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  );

  await expect(
    asRole(t, "admin").mutation(api.cuentasProveedores.remove, { id: cuentaId }),
  ).rejects.toThrow(
    "No puedes eliminar una cuenta de proveedor con servidores o dominios vinculados",
  );

  const cuenta = await asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaId });
  expect(cuenta).toBeDefined();
});

test("T-BE001-I06: eliminar cuenta con dominios vinculados falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });
  await t.run((ctx) =>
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

  await expect(
    asRole(t, "admin").mutation(api.cuentasProveedores.remove, { id: cuentaId }),
  ).rejects.toThrow(
    "No puedes eliminar una cuenta de proveedor con servidores o dominios vinculados",
  );
});

test("T-BE001-I07: eliminar cuenta sin vínculos, permitida a Manager", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });

  await asRole(t, "manager").mutation(api.cuentasProveedores.remove, { id: cuentaId });

  await expect(
    asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaId }),
  ).rejects.toThrow("Cuenta de proveedor no encontrada");
});

test("T-BE001-I08: editar una cuenta con proveedor o emailCuenta vacío falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });

  await expect(
    asRole(t, "admin").mutation(api.cuentasProveedores.update, { id: cuentaId, proveedor: "   " }),
  ).rejects.toThrow("Proveedor y email de la cuenta son requeridos");

  const cuenta = await asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaId });
  expect(cuenta.proveedor).toBe("AWS");

  await expect(
    asRole(t, "admin").mutation(api.cuentasProveedores.update, { id: cuentaId, emailCuenta: "" }),
  ).rejects.toThrow("Proveedor y email de la cuenta son requeridos");
});
