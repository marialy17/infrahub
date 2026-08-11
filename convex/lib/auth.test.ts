/// <reference types="vite/client" />
//
// NF-001: docs/project/07-tests/NF-001.md — T-NF001-I01..I12. Llama a las
// mutations/queries reales de BE-001 (cuentasProveedores), BE-002
// (servidores) y BE-003 (dominios) — no simula requireAuth/requireRole
// con una estructura propia (ver NF-001, sección "Verificación").
//
// La redirección de middleware.ts (capa UX, Next.js) es E2E y queda fuera
// del alcance de convex-test; estos tests cubren la capa real server-side
// (requireAuth/requireRole en convex/lib/auth.ts), que es la validación
// que de verdad importa (NFR-1, "nunca solo ocultar un botón").
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";
import type { Id } from "../_generated/dataModel";
import type { Role } from "./auth";

const modules = import.meta.glob("../**/*.ts");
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

async function seedServidor(t: ReturnType<typeof convexTest>, cuentaProveedorId: Id<"cuentasProveedores">) {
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

async function seedDominio(t: ReturnType<typeof convexTest>, cuentaProveedorId: Id<"cuentasProveedores">) {
  return await t.run((ctx) =>
    ctx.db.insert("dominios", {
      nombre: `ejemplo-${Math.random().toString(36).slice(2)}.com`,
      cuentaProveedorId,
      fechaVencimiento: Date.now() + 90 * DIA,
      autoRenovacion: true,
      responsableId: "user_123",
      updatedBy: "user_123",
      updatedAt: Date.now(),
    }),
  );
}

test("T-NF001-I01: sin sesión, requireAuth rechaza list en las 3 entidades", async () => {
  const t = convexTest(schema, modules);
  await expect(t.query(api.cuentasProveedores.list, {})).rejects.toThrow("No autenticado");
  await expect(t.query(api.servidores.list, {})).rejects.toThrow("No autenticado");
  await expect(t.query(api.dominios.list, {})).rejects.toThrow("No autenticado");
});

test("T-NF001-I02: Viewer intenta crear un recurso en las 3 entidades → rechaza", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  await expect(
    asRole(t, "viewer").mutation(api.cuentasProveedores.create, {
      proveedor: "AWS",
      tipoProveedor: "cloud",
      responsableId: "user_123",
      emailCuenta: "aws@empresa.com",
    }),
  ).rejects.toThrow("No tienes permiso para esta acción");

  await expect(
    asRole(t, "viewer").mutation(api.servidores.create, {
      nombre: "web-01",
      cuentaProveedorId: cuentaId,
      ambiente: "prod",
      responsableId: "user_123",
    }),
  ).rejects.toThrow("No tienes permiso para esta acción");

  await expect(
    asRole(t, "viewer").mutation(api.dominios.create, {
      nombre: "ejemplo.com",
      cuentaProveedorId: cuentaId,
      fechaVencimiento: Date.now() + 90 * DIA,
      autoRenovacion: true,
      responsableId: "user_123",
    }),
  ).rejects.toThrow("No tienes permiso para esta acción");
});

test("T-NF001-I03: Viewer intenta editar un recurso existente en las 3 entidades → rechaza", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);
  const dominioId = await seedDominio(t, cuentaId);

  await expect(
    asRole(t, "viewer").mutation(api.cuentasProveedores.update, { id: cuentaId, proveedor: "Otro" }),
  ).rejects.toThrow("No tienes permiso para esta acción");
  await expect(
    asRole(t, "viewer").mutation(api.servidores.update, { id: servidorId, nombre: "otro" }),
  ).rejects.toThrow("No tienes permiso para esta acción");
  await expect(
    asRole(t, "viewer").mutation(api.dominios.update, { id: dominioId, notas: "x" }),
  ).rejects.toThrow("No tienes permiso para esta acción");
});

test("T-NF001-I04: Viewer intenta eliminar un recurso en las 3 entidades → rechaza", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);
  const dominioId = await seedDominio(t, cuentaId);

  await expect(
    asRole(t, "viewer").mutation(api.cuentasProveedores.remove, { id: cuentaId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
  await expect(
    asRole(t, "viewer").mutation(api.servidores.remove, { id: servidorId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
  await expect(
    asRole(t, "viewer").mutation(api.dominios.remove, { id: dominioId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
});

test("T-NF001-I05: Developer crea un recurso nuevo en las 3 entidades → permite", async () => {
  const t = convexTest(schema, modules);

  const cuentaId = await asRole(t, "developer").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });
  expect(cuentaId).toBeDefined();

  const servidorId = await asRole(t, "developer").mutation(api.servidores.create, {
    nombre: "web-01",
    cuentaProveedorId: cuentaId,
    ambiente: "prod",
    responsableId: "user_123",
  });
  expect(servidorId).toBeDefined();

  const dominioId = await asRole(t, "developer").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaId,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });
  expect(dominioId).toBeDefined();
});

test("T-NF001-I06: Developer edita un recurso existente en las 3 entidades → permite", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);
  const dominioId = await seedDominio(t, cuentaId);

  await asRole(t, "developer", "dev_user").mutation(api.cuentasProveedores.update, {
    id: cuentaId,
    proveedor: "AWS EU",
  });
  await asRole(t, "developer", "dev_user").mutation(api.servidores.update, {
    id: servidorId,
    nombre: "web-02",
  });
  await asRole(t, "developer", "dev_user").mutation(api.dominios.update, {
    id: dominioId,
    notas: "actualizado",
  });

  const cuenta = await asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaId });
  const servidor = await asRole(t, "admin").query(api.servidores.get, { id: servidorId });
  const dominio = await asRole(t, "admin").query(api.dominios.get, { id: dominioId });
  expect(cuenta.updatedBy).toBe("dev_user");
  expect(servidor.updatedBy).toBe("dev_user");
  expect(dominio.updatedBy).toBe("dev_user");
});

test("T-NF001-I07: Developer intenta eliminar un recurso en las 3 entidades → rechaza", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);
  const dominioId = await seedDominio(t, cuentaId);

  await expect(
    asRole(t, "developer").mutation(api.cuentasProveedores.remove, { id: cuentaId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
  await expect(
    asRole(t, "developer").mutation(api.servidores.remove, { id: servidorId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
  await expect(
    asRole(t, "developer").mutation(api.dominios.remove, { id: dominioId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
});

test("T-NF001-I08: Manager elimina un recurso en las 3 entidades → permite", async () => {
  const t = convexTest(schema, modules);
  // Cuenta sin servidores/dominios vinculados: RN2 de BE-001 bloquearía el
  // borrado por vínculos, algo distinto de lo que este test valida (rol).
  const cuentaSola = await seedCuentaProveedor(t);
  const cuentaParaServidor = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaParaServidor);
  const cuentaParaDominio = await seedCuentaProveedor(t);
  const dominioId = await seedDominio(t, cuentaParaDominio);

  await asRole(t, "manager").mutation(api.cuentasProveedores.remove, { id: cuentaSola });
  await asRole(t, "manager").mutation(api.servidores.remove, { id: servidorId });
  await asRole(t, "manager").mutation(api.dominios.remove, { id: dominioId });

  await expect(
    asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaSola }),
  ).rejects.toThrow("Cuenta de proveedor no encontrada");
  await expect(
    asRole(t, "admin").query(api.servidores.get, { id: servidorId }),
  ).rejects.toThrow("Servidor no encontrado");
  await expect(
    asRole(t, "admin").query(api.dominios.get, { id: dominioId }),
  ).rejects.toThrow("Dominio no encontrado");
});

test("T-NF001-I09: ninguna mutation acepta un campo de rol editable (gestión de roles vive en Clerk, AD-2)", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);
  const dominioId = await seedDominio(t, cuentaId);

  // Revisión de superficie de API, no un "rechazo" de negocio: los
  // validators de args de las 3 entidades no declaran `role` en ningún
  // lado (@ts-expect-error prueba esto en compilación); en runtime, Convex
  // valida los args de forma estricta, así que un campo extra no
  // declarado también rechaza la llamada antes de llegar al handler.
  await expect(
    asRole(t, "manager").mutation(
      api.cuentasProveedores.update,
      // @ts-expect-error - "role" no es un argumento válido, es lo que este test valida
      { id: cuentaId, role: "admin" },
    ),
  ).rejects.toThrow();
  await expect(
    asRole(t, "manager").mutation(
      api.servidores.update,
      // @ts-expect-error - "role" no es un argumento válido, es lo que este test valida
      { id: servidorId, role: "admin" },
    ),
  ).rejects.toThrow();
  await expect(
    asRole(t, "manager").mutation(
      api.dominios.update,
      // @ts-expect-error - "role" no es un argumento válido, es lo que este test valida
      { id: dominioId, role: "admin" },
    ),
  ).rejects.toThrow();
});

test("T-NF001-I10: Admin crea, edita y elimina cualquier recurso en las 3 entidades → permite", async () => {
  const t = convexTest(schema, modules);

  const cuentaId = await asRole(t, "admin").mutation(api.cuentasProveedores.create, {
    proveedor: "AWS",
    tipoProveedor: "cloud",
    responsableId: "user_123",
    emailCuenta: "aws@empresa.com",
  });
  await asRole(t, "admin").mutation(api.cuentasProveedores.update, {
    id: cuentaId,
    proveedor: "AWS EU",
  });
  await asRole(t, "admin").mutation(api.cuentasProveedores.remove, { id: cuentaId });

  const cuentaParaServidor = await seedCuentaProveedor(t);
  const servidorId = await asRole(t, "admin").mutation(api.servidores.create, {
    nombre: "web-01",
    cuentaProveedorId: cuentaParaServidor,
    ambiente: "prod",
    responsableId: "user_123",
  });
  await asRole(t, "admin").mutation(api.servidores.update, { id: servidorId, nombre: "web-02" });
  await asRole(t, "admin").mutation(api.servidores.remove, { id: servidorId });

  const cuentaParaDominio = await seedCuentaProveedor(t);
  const dominioId = await asRole(t, "admin").mutation(api.dominios.create, {
    nombre: "ejemplo.com",
    cuentaProveedorId: cuentaParaDominio,
    fechaVencimiento: Date.now() + 90 * DIA,
    autoRenovacion: true,
    responsableId: "user_123",
  });
  await asRole(t, "admin").mutation(api.dominios.update, { id: dominioId, notas: "actualizado" });
  await asRole(t, "admin").mutation(api.dominios.remove, { id: dominioId });

  await expect(
    asRole(t, "admin").query(api.cuentasProveedores.get, { id: cuentaId }),
  ).rejects.toThrow("Cuenta de proveedor no encontrada");
  await expect(asRole(t, "admin").query(api.servidores.get, { id: servidorId })).rejects.toThrow(
    "Servidor no encontrado",
  );
  await expect(asRole(t, "admin").query(api.dominios.get, { id: dominioId })).rejects.toThrow(
    "Dominio no encontrado",
  );
});

test("T-NF001-I11: cualquier rol autenticado consulta lista/detalle en las 3 entidades → permite", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);
  const servidorId = await seedServidor(t, cuentaId);
  const dominioId = await seedDominio(t, cuentaId);

  const roles: Role[] = ["admin", "manager", "developer", "viewer"];
  for (const role of roles) {
    await expect(asRole(t, role).query(api.cuentasProveedores.list, {})).resolves.toBeDefined();
    await expect(
      asRole(t, role).query(api.cuentasProveedores.get, { id: cuentaId }),
    ).resolves.toBeDefined();
    await expect(asRole(t, role).query(api.servidores.list, {})).resolves.toBeDefined();
    await expect(
      asRole(t, role).query(api.servidores.get, { id: servidorId }),
    ).resolves.toBeDefined();
    await expect(asRole(t, role).query(api.dominios.list, {})).resolves.toBeDefined();
    await expect(
      asRole(t, role).query(api.dominios.get, { id: dominioId }),
    ).resolves.toBeDefined();
  }
});

test("T-NF001-I12: llamada directa a una mutation (sin UI) con rol sin permiso rechaza igual", async () => {
  const t = convexTest(schema, modules);
  const cuentaId = await seedCuentaProveedor(t);

  // "Sin UI" acá es literal: se invoca la mutation directo contra el
  // cliente de test de Convex, igual que lo haría un curl arbitrario
  // contra el deployment — sin pasar por ningún componente de React ni
  // por un botón oculto. La regla dura del proyecto es que esto rechaza
  // exactamente igual que si viniera de la UI (mismo ConvexError).
  await expect(
    asRole(t, "viewer").mutation(api.cuentasProveedores.remove, { id: cuentaId }),
  ).rejects.toThrow("No tienes permiso para esta acción");
});
