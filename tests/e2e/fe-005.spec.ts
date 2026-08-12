// tests/e2e/fe-005.spec.ts
// FE-005: docs/project/07-tests/FE-005.md — T-FE005-E01, E02.
// No corridos todavía (ver tests/e2e/helpers.ts). Requiere al menos 1
// cuenta de proveedor ya sembrada (si no, el formulario avisa y
// deshabilita "Guardar" — ver T-FE005-M01, no cubierto acá por ser
// manual).
import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("T-FE005-E01: Developer crea un servidor desde el formulario", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/servidores");
  await page.getByRole("button", { name: "Nuevo servidor" }).click();
  await page.getByLabel("Nombre").fill("dev-api-02");
  await page.getByLabel("Cuenta proveedor").selectOption({ index: 1 });
  await page.getByLabel("Ambiente").selectOption("dev");
  await page.getByLabel("Responsable").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("dev-api-02")).toBeVisible();
});

test("T-FE005-E02: Viewer no ve el botón 'Nuevo servidor'", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.goto("/servidores");
  await expect(page.getByRole("button", { name: "Nuevo servidor" })).not.toBeVisible();
});
