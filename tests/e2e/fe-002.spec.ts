// tests/e2e/fe-002.spec.ts
// FE-002: docs/project/07-tests/FE-002.md — T-FE002-E01, E02.
// No corridos todavía (ver tests/e2e/helpers.ts).
import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("T-FE002-E01: cualquier rol autenticado ve la lista de cuentas", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.goto("/cuentas-proveedores");
  await expect(page.getByRole("table")).toBeVisible();
});

test("T-FE002-E02: cualquier rol autenticado ve el detalle de una cuenta", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/cuentas-proveedores");
  await page.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/cuentas-proveedores\/.+/);
  await expect(page.getByText("Tipo:")).toBeVisible();
  await expect(page.getByText("Responsable:")).toBeVisible();
});
