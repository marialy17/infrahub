/// <reference types="vite/client" />
//
// BE-003: docs/project/07-tests/BE-003.md — T-BE003-I01..I13.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import type { Role } from "./lib/auth";

const modules = import.meta.glob("./**/*.ts");

const DIA = 1000 * 60 * 60 * 24;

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

async function seedServidor(t: ReturnType<typeof convexTest>, cuentaProveedorId: Awaited<ReturnType<typeof seedCuentaProveedor>>) {
  return await t.run((ctx) =>
    ctx.db.insert("servidores", {
      nombre: "prod-web-01",
      cuentaProveedorId,
      ambiente: "prod",
      responsableId: "user_123",
      estado: "activo",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  );
}

test("T-BE003-I01: crear dominio con campos válidos", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  const id = await asRole(t, "developer").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });
  expect(id).toBeDefined();

  const dominio = await asRole(t, "developer").query(api.dominios.get, { id });
  expect(dominio.estado).toBe("activo");
  expect(dominio.updatedBy).toBe("user_test");
  expect(dominio.updatedAt).toBeGreaterThan(0);
});

test("T-BE003-I02: estado activo para fecha futura lejana (> 30 días)", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  const dominio = await asRole(t, "admin").query(api.dominios.get, { id });
  expect(dominio.estado).toBe("activo");
});

test("T-BE003-I03: estado por_vencer a 30 días exactos, activo a 31", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  const id30 = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "treinta.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 30 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });
  const id31 = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "treintayuno.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 31 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  const dominio30 = await asRole(t, "admin").query(api.dominios.get, { id: id30 });
  const dominio31 = await asRole(t, "admin").query(api.dominios.get, { id: id31 });
  expect(dominio30.estado).toBe("por_vencer");
  expect(dominio31.estado).toBe("activo");
});

test("T-BE003-I04: estado vencido con fechaVencimiento en el pasado", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() - 1 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  const dominio = await asRole(t, "admin").query(api.dominios.get, { id });
  expect(dominio.estado).toBe("vencido");
});

test("T-BE003-I05: crear dominio con nombre duplicado falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  await expect(
    asRole(t, "admin").mutation(api.dominios.create, {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      fechaVencimiento: Date.now() + 90 * DIA,
      autoRenovacion: false,
      responsableId: "user_123",
    }),
  ).rejects.toThrow("Ya existe un dominio con ese nombre");
});

test("T-BE003-I06: crear dominio sin responsableId falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  await expect(
    asRole(t, "admin").mutation(
      api.dominios.create,
      // @ts-expect-error - responsableId omitido a propósito, es lo que este test valida
      {
        nombre: "ejemplo.com",
        cuentaProveedorId: cuentaId,
        fechaVencimiento: Date.now() + 90 * DIA,
        autoRenovacion: true,
      },
    ),
  ).rejects.toThrow();
});

test("T-BE003-I07: get retorna cuenta de proveedor y servidor vinculados", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);

  const idConServidor = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    servidorId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });
  const idSinServidor = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "otro.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  const conServidor = await asRole(t, "admin").query(api.dominios.get, { id: idConServidor });
  expect(conServidor.cuentaProveedor?._id).toBe(cuentaId);
  expect(conServidor.servidor?._id).toBe(servidorId);

  const sinServidor = await asRole(t, "admin").query(api.dominios.get, { id: idSinServidor });
  expect(sinServidor.servidor).toBeNull();
});

test("T-BE003-I08: eliminar dominio valida existencia antes de borrar", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  await asRole(t, "admin").mutation(api.dominios.remove, { id });

  await expect(asRole(t, "admin").query(api.dominios.get, { id })).rejects.toThrow(
    "Dominio no encontrado",
  );
});

test("T-BE003-I09: editar sin cambiar nombre no falla por 'nombre duplicado'", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  await asRole(t, "admin").mutation(api.dominios.update, {
    id,
    nombre: "ejemplo.com",
    notas: "actualizado",
  });

  const dominio = await asRole(t, "admin").query(api.dominios.get, { id });
  expect(dominio.notas).toBe("actualizado");
});

test("T-BE003-I10: editar el nombre a uno ya usado por otro dominio falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });
  const otroId = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "otro.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  await expect(
    asRole(t, "admin").mutation(api.dominios.update, { id: otroId, nombre: "ejemplo.com" }),
  ).rejects.toThrow("Ya existe un dominio con ese nombre");

  const dominio = await asRole(t, "admin").query(api.dominios.get, { id: otroId });
  expect(dominio.nombre).toBe("otro.com");
});

test("T-BE003-I11: editar un dominio con nombre vacío falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  await expect(
    asRole(t, "admin").mutation(api.dominios.update, { id, nombre: "   " }),
  ).rejects.toThrow("El nombre del dominio es requerido");
});

test("T-BE003-I12: editar con cuentaProveedorId o servidorId inexistente falla", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  const cuentaInexistenteId = await seedCuentaProveedor(t);
  await t.run((ctx) => ctx.db.delete(cuentaInexistenteId));
  await expect(
    asRole(t, "admin").mutation(api.dominios.update, {
      id,
      cuentaProveedorId: cuentaInexistenteId,
    }),
  ).rejects.toThrow("La cuenta de proveedor especificada no existe");

  const servidorInexistenteId = await seedServidor(t, cuentaId);
  await t.run((ctx) => ctx.db.delete(servidorInexistenteId));
  await expect(
    asRole(t, "admin").mutation(api.dominios.update, {
      id,
      servidorId: servidorInexistenteId,
    }),
  ).rejects.toThrow("El servidor especificado no existe");
});

test("T-BE003-I13: editar fechaVencimiento refleja el nuevo estado sin persistirlo", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const id = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });

  const antes = await asRole(t, "admin").query(api.dominios.get, { id });
  expect(antes.estado).toBe("activo");

  await asRole(t, "admin").mutation(api.dominios.update, {
    id,
    fechaVencimiento: Date.now() + 10 * DIA,
  });

  const despues = await asRole(t, "admin").query(api.dominios.get, { id });
  expect(despues.estado).toBe("por_vencer");

  const raw = await t.run((ctx) => ctx.db.get(id));
  expect(raw).not.toHaveProperty("estado");
});
