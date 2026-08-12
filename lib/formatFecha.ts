// lib/formatFecha.ts
//
// Formatea un timestamp a "YYYY-MM-DD" en la zona horaria LOCAL del
// navegador — nunca toISOString().slice(0, 10), que desliza a UTC y
// puede mostrar un día distinto al que realmente representa el timestamp
// cerca de la medianoche (mismo cuidado de timezone que
// parseFechaVencimiento.ts, ver FE-006 "Comportamiento").
export function formatFecha(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
