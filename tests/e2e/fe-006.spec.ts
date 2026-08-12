// tests/e2e/fe-006.spec.ts
// FE-006: docs/project/07-tests/FE-006.md — T-FE006-E01, E02, E03.
// No corridos todavía (ver tests/e2e/helpers.ts).
import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("T-FE006-E01: Developer crea un dominio con servidor vinculado", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/dominios");
  await page.getByRole("button", { name: "Nuevo dominio" }).click();
  await page.getByLabel("Nombre").fill("con-servidor.com");
  await page.getByLabel("Cuenta proveedor").selectOption({ index: 1 });
  await page.getByLabel("Servidor (opcional)").selectOption({ index: 1 });
  await page.getByLabel("Fecha de vencimiento").fill("2026-12-31");
  await page.getByLabel("Responsable").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("con-servidor.com")).toBeVisible();
});

test("T-FE006-E02: Developer crea un dominio sin servidor vinculado", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/dominios");
  await page.getByRole("button", { name: "Nuevo dominio" }).click();
  await page.getByLabel("Nombre").fill("sin-servidor.com");
  await page.getByLabel("Cuenta proveedor").selectOption({ index: 1 });
  // Servidor queda en "— ninguno —" (default), AC6.
  await page.getByLabel("Fecha de vencimiento").fill("2026-12-31");
  await page.getByLabel("Responsable").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("sin-servidor.com")).toBeVisible();
});

test("T-FE006-E03: Viewer no ve el botón 'Nuevo dominio'", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.goto("/dominios");
  await expect(page.getByRole("button", { name: "Nuevo dominio" })).not.toBeVisible();
});
