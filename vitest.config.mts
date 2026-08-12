import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Sprint 2 (FE-001..006): los componentes de app/ y components/
    // importan con el alias "@/..." (mismo que tsconfig.json "paths").
    // Vite no lee tsconfig paths por defecto, hay que declararlo acá.
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    // tests/e2e/ son specs de Playwright (@playwright/test), no de
    // Vitest — mismo sufijo *.spec.ts por convención de Playwright, así
    // que hay que excluirlos explícitamente o vitest intenta correrlos
    // y choca con el test runner de Playwright.
    exclude: ["**/node_modules/**", "tests/e2e/**"],
    // Solo corre para archivos en entorno jsdom (jest-dom matchers +
    // polyfill de matchMedia) — sin efecto en los tests de Convex.
    setupFiles: ["./vitest.setup.ts"],
    // convex-test requiere edge-runtime, no node (ver
    // convex/_generated/ai/guidelines.md, sección "Testing guidelines").
    // Los tests de componentes React (FE-001/004) lo sobreescriben por
    // archivo con el pragma "// @vitest-environment jsdom".
    environment: "edge-runtime",
    // Todavía no todos los specs tienen tests (FE-002/003/005/006 no
    // agregan unit tests propios — ver 06-TEST-INVENTORY.md) — sin esto,
    // `npx vitest run` falla en CI apenas un spec sin tests exista solo.
    passWithNoTests: true,
  },
});
