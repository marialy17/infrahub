// convex/lib/dominios.ts
//
// BE-003: helper puro de cálculo de estado (docs/project/05-specs/BE-003-
// backend-dominios.md). `estado` nunca se persiste en la tabla `dominios`
// (ver DA-003 "Reglas de integridad") — se recalcula en cada list/get.

export function computeEstado(fechaVencimiento: number): "activo" | "por_vencer" | "vencido" {
  const diasRestantes = (fechaVencimiento - Date.now()) / (1000 * 60 * 60 * 24);
  if (diasRestantes < 0) return "vencido";
  if (diasRestantes <= 30) return "por_vencer"; // umbral confirmado por Fernando, F-1.1 AC2
  return "activo";
}
