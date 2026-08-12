// playwright.config.ts
//
// Sprint 2 (FE-001..006): configuración de Playwright para los tests
// E2E documentados en docs/project/07-tests/FE-00{1..6}.md.
//
// ⚠️ NO corridos todavía en esta sesión — requieren usuarios de prueba
// reales por rol (Admin/Manager/Developer/Viewer) en la organización de
// Clerk del proyecto, que no existen/no son visibles desde acá (sin
// acceso al dashboard de Clerk). Ver tests/e2e/helpers.ts: loginAs()
// falla explícitamente si las env vars E2E_<ROL>_EMAIL/PASSWORD no están
// seteadas, en vez de simular un login que no puede verificar. Los
// specs quedan `defined`, no `passing`, hasta que alguien con acceso al
// dashboard cree esos usuarios y configure las env vars (ver
// tests/e2e/helpers.ts para el nombre exacto de cada una).
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: 0,
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
