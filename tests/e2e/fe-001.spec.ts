// tests/e2e/fe-001.spec.ts
// FE-001: docs/project/07-tests/FE-001.md — T-FE001-E01, E02.
// No corridos todavía (ver tests/e2e/helpers.ts) — requieren usuarios de
// prueba reales por rol.
import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("T-FE001-E01: cualquier rol autenticado ve la lista de dominios", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.goto("/dominios");
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("button", { name: "Nuevo dominio" })).not.toBeVisible();
});

test("T-FE001-E02: cualquier rol autenticado ve el detalle de un dominio", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/dominios");
  await page.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/dominios\/.+/);
  await expect(page.getByText("Vence:")).toBeVisible();
  await expect(page.getByText("Responsable:")).toBeVisible();
});
