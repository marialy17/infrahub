# FE-001: Lista y detalle de Dominios (`app/dominios/`)

> **Tipo:** Frontend
> **Feature:** F-1.1 (Gestión de Dominios)
> **ACs cubiertos:** F-1.1 AC2, AC4
> **Status:** approved
> **Dependencias:** BE-003 (Backend de Dominios)
> **Architecture ref:** ARCH-infrahub sección 3.1 (estructura), 3.3 (patrón de componente + hook de datos)

## Qué muestra

Una tabla con todos los dominios del catálogo (nombre, estado con badge de color, responsable, fecha de vencimiento, proveedor) y una vista de detalle con todos los campos de un dominio más enlaces a sus recursos relacionados (cuenta de proveedor y, si aplica, servidor — ver FE-007). Cualquier usuario autenticado, sin importar su rol, puede ver ambas vistas (AC4).

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| `/dominios` | `app/dominios/page.tsx` | Lista de todos los dominios |
| `/dominios/[id]` | `app/dominios/[id]/page.tsx` | Detalle de un dominio |

## Componentes

```
components/recursos/
  DominiosTable.tsx      → tabla de lista, columnas + EstadoBadge
  EstadoBadge.tsx         → badge de color compartido (dominios: activo/por_vencer/vencido;
                             servidores/cuentas: activo/inactivo)
  DominioDetailCard.tsx   → card de detalle con todos los campos
```

## Wireframe

```
/dominios
┌─────────────────────────────────────────────────────────┐
│ Dominios                                    [+ Nuevo]    │
├─────────────┬───────────────┬────────────┬──────────────┤
│ Nombre      │ Estado        │ Vence      │ Responsable  │
├─────────────┼───────────────┼────────────┼──────────────┤
│ ejemplo.com │ ● Por vencer  │ 2026-09-01 │ Laly         │
│ otro.com    │ ● Activo      │ 2027-01-15 │ Fernando     │
└─────────────┴───────────────┴────────────┴──────────────┘

/dominios/[id]
┌─────────────────────────────────────────┐
│ ejemplo.com                    ● Por vencer│
│ Vence: 2026-09-01   Auto-renovación: Sí   │
│ Responsable: Laly                         │
│ Notas: ...                                │
│ ─ Relacionados ─────────────────────────  │
│ Cuenta de proveedor: → GoDaddy            │
│ Servidor:            → prod-web-01        │
└─────────────────────────────────────────┘
```

## Comportamiento

- **Loading:** `useQuery` retorna `undefined` → tabla/card muestra skeleton.
- **Empty:** sin dominios registrados → mensaje "No hay dominios registrados todavía" + botón "Nuevo dominio" si el rol lo permite (Admin/Manager/Developer).
- **Error:** falla la query → toast de error (patrón ARCH 3.4).
- **Populated:** tabla ordenada por `fechaVencimiento` ascendente — los que vencen antes aparecen primero, para que "qué está por vencer" sea lo primero que se ve.
- Click en una fila navega a `/dominios/[id]`.

## Responsive

En mobile la tabla colapsa a una lista de cards apiladas (una card por dominio con los mismos campos), en vez de columnas horizontales.

## Accesibilidad

El estado nunca depende solo del color del badge — siempre incluye texto ("Por vencer", "Vencido", "Activo"). Tabla navegable por teclado (`tab` entre filas), foco visible en filas con enlace.

## Paquetes

Ninguno adicional — `Table` y `Badge` de shadcn/ui cubren esto.

## Contexto para el agente

- BE-003 (`dominios.list`, `dominios.get` — shape exacto de los datos que consume esta vista)
- ARCH-infrahub sección 3.3 (patrón canónico de componente + `useQuery`)
- FE-007 (la sección "Relacionados" del detalle se implementa ahí, no aquí)

## Definition of Done

- [x] `app/dominios/page.tsx` y `app/dominios/[id]/page.tsx` implementados
- [x] `DominiosTable.tsx`, `EstadoBadge.tsx`, `DominioDetailCard.tsx` en `components/recursos/`
- [x] Los 4 estados (loading, empty, error, populated) cubiertos
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-001.md) — **parcial:** `T-FE001-U01` passing; `T-FE001-E01/E02` (Playwright) y `T-FE001-M01` (manual) sin ejecutar, ver nota abajo
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

> **Nota de cierre (2026-08-12):** implementación completa y gate (`tsc`/`eslint`/`vitest run`) verde. `T-FE001-U01` (unit, `EstadoBadge`) escrito y passing. `T-FE001-E01`/`E02` (Playwright) escritos en `tests/e2e/fe-001.spec.ts` pero **no ejecutados** — requieren usuarios de prueba reales por rol en Clerk (env vars `E2E_<ROL>_EMAIL`/`PASSWORD`, ver `tests/e2e/helpers.ts`), infraestructura que no existe todavía en este ambiente. `T-FE001-M01` es manual, pendiente de ejecución humana (Laly). Status se mantiene `approved` (no `implemented`) hasta que los 4 tests pasen — mismo criterio que NF-002/NF-003 en Sprint 1 (spec con DoD parcial no pasa a `implemented` solo porque el código está listo).

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE001-E01 | Cualquier rol autenticado ve la lista de dominios | E | happy |
| T-FE001-E02 | Cualquier rol autenticado ve el detalle de un dominio | E | happy |
| T-FE001-U01 | `EstadoBadge` muestra texto además de color para cada estado | U | edge |
| T-FE001-M01 | Lista vacía muestra el mensaje de empty state | M | edge |
