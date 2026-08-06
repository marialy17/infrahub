import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // convex-test requiere edge-runtime, no node (ver
    // convex/_generated/ai/guidelines.md, sección "Testing guidelines").
    environment: "edge-runtime",
    // Todavía no todos los specs tienen tests (BE-001/002/003, FE-*, etc.
    // siguen pending) — sin esto, `npx vitest run` falla en CI apenas un
    // spec sin tests exista solo. Quitar cuando los 16 specs tengan test
    // file propio.
    passWithNoTests: true,
  },
});
