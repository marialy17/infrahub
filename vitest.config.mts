import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Ningún spec tiene tests todavía (ver docs/project/08-IMPLEMENTATION-PLAN.md,
    // Sprint 1) — sin esto, `npx vitest run` falla en CI antes de que exista el
    // primer test. Quitar una vez que T-NF001-* aterrice en 07-tests/.
    passWithNoTests: true,
  },
});
