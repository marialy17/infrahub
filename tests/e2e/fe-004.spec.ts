// tests/e2e/fe-004.spec.ts
// FE-004: docs/project/07-tests/FE-004.md — T-FE004-E01, E02.
// No corridos todavía (ver tests/e2e/helpers.ts). `selectOption({ index: 1 })`
// en vez de un nombre hardcodeado — toma la primera opción real
// (index 0 es el placeholder "Seleccionar...") sin depender de qué
// miembros/cuentas existan en el ambiente donde se corra el test.
import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("T-FE004-E01: Developer crea una cuenta desde el formulario", async ({ page }) => {
  await loginAs(page, "developer");
  await page.goto("/cuentas-proveedores");
  await page.getByRole("button", { name: "Nueva cuenta" }).click();
  await page.getByLabel("Proveedor").fill("Cloudflare");
  await page.getByLabel("Tipo").selectOption("dns");
  await page.getByLabel("Responsable").selectOption({ index: 1 });
  await page.getByLabel("Email de cuenta").fill("cloudflare@empresa.com");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Cloudflare")).toBeVisible(); // Sheet cerrado, lista actualizada
});

test("T-FE004-E02: Viewer no ve el botón 'Nueva cuenta'", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.goto("/cuentas-proveedores");
  await expect(page.getByRole("button", { name: "Nueva cuenta" })).not.toBeVisible();
});
