// tests/e2e/fe-003.spec.ts
// FE-003: docs/project/07-tests/FE-003.md — T-FE003-E01, E02.
// No corridos todavía (ver tests/e2e/helpers.ts).
import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("T-FE003-E01: cualquier rol autenticado ve la lista de servidores", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.goto("/servidores");
  await expect(page.getByRole("table")).toBeVisible();
});

test("T-FE003-E02: cualquier rol autenticado ve el detalle de un servidor", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/servidores");
  await page.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/servidores\/.+/);
  await expect(page.getByText("Ambiente:")).toBeVisible();
  await expect(page.getByText("Responsable:")).toBeVisible();
});
