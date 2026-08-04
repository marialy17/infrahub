# NF-002: Rendimiento de consultas del catálogo

> **Tipo:** Non-functional
> **Feature:** (transversal)
> **ACs cubiertos:** NFR-2
> **Status:** approved
> **Dependencias:** Ninguna
> **Architecture ref:** ARCH-infrahub sección 1 (stack), 01-VISION.md (métricas de éxito)

## Requisito

Consultar la lista o el detalle de un recurso del catálogo debe responder en menos de 10 segundos end-to-end (métrica de éxito de la Vision: "de una búsqueda manual a consulta directa en menos de 10 segundos").

## Criterio de cumplimiento

En Fase 1, con un volumen de decenas de recursos (Vision, supuesto #3), no hay un threshold de latencia estricto tipo p95 — el criterio de producto es el de la Vision: la respuesta debe sentirse instantánea, muy por debajo de 10 segundos. A este volumen, Convex sin optimizaciones especiales ya lo cumple con margen amplio; el riesgo real de esta fase no es latencia bruta, sino introducir N+1 queries evitables en las vistas de detalle.

## Implementación

- Los índices definidos en DA-001/DA-002/DA-003 (`by_cuentaProveedor`, `by_servidor`, `by_estado`, `by_nombre`) existen específicamente para que las queries de detalle no hagan table scans al resolver relaciones.
- Las funciones `get` de BE-001/BE-002/BE-003 resuelven sus relaciones (cuenta, servidor, dominios vinculados) en una sola function de Convex — no hay round-trips adicionales desde el cliente.
- La reactividad de Convex (`useQuery`) evita polling: los datos se actualizan por suscripción, no por refetch periódico.

## Impacto

BE-001, BE-002 y BE-003 deben usar los índices (`withIndex`) definidos en sus specs DA correspondientes al resolver relaciones — nunca `.filter()` sobre `.collect()` de la tabla completa cuando existe un índice aplicable.

## Verificación

Observacional en Fase 1 — no hay volumen que justifique un benchmark automatizado de performance. Se reconsidera si el volumen de recursos crece más allá de "decenas" (riesgo #3 de la Vision), momento en el que sí se justificaría una métrica p95 medida.

## Contexto para el agente

- 01-VISION.md (métrica de éxito original: <10 segundos)
- DA-001, DA-002, DA-003 (índices disponibles)
- BE-001, BE-002, BE-003 (deben usar esos índices al resolver relaciones)

## Definition of Done

- [ ] BE-001, BE-002, BE-003 usan `withIndex` (no `.filter()` sobre tabla completa) al resolver relaciones en sus funciones `get`
- [ ] Ninguna vista de lista/detalle hace más de una function de Convex por carga inicial
- [ ] Tests de este spec en passing (ver docs/project/07-tests/NF-002.md)
- [ ] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-NF002-M01 | Cargar lista y detalle de cada recurso se siente instantáneo en desarrollo | M | happy |
