// lib/parseFechaVencimiento.ts
//
// FE-006 "Comportamiento": convención de timezone para `fechaVencimiento`.
// El date picker captura una fecha sin hora (ej. "2026-09-01"); acá se
// arma el timestamp como FIN DEL DÍA (23:59:59.999) en la zona horaria
// LOCAL del navegador que hizo la captura — nunca `new Date("YYYY-MM-DD")`
// sobre el string ISO (ese constructor interpreta la fecha como
// medianoche UTC, no medianoche local: fuente común de bugs de "vencido
// un día antes/después" según la zona del usuario).
//
// "Fin del día" en vez de "medianoche" es deliberado: un dominio que
// vence el 1 de septiembre debe seguir activo/por_vencer durante todo
// ese día, no pasar a vencido a las 00:00. `computeEstado` (BE-003) es
// agnóstico de timezone, solo compara timestamps — esta función es donde
// se captura el dato.
export function parseFechaVencimiento(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999).getTime();
}
