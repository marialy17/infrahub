// vitest.setup.ts
//
// Setup para tests de componentes React (entorno jsdom, ver
// "// @vitest-environment jsdom" en los archivos que lo necesitan).
// No afecta a los tests de Convex (entorno edge-runtime, sin jsdom) —
// los polyfills de acá son no-ops fuera de un DOM real.
import "@testing-library/jest-dom/vitest";

// jsdom no implementa matchMedia — lo necesitan sonner/next-themes
// (usados por components/ui/sonner.tsx) para detectar el tema del
// sistema.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as unknown as MediaQueryList;
}
