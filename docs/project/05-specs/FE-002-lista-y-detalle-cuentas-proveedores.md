# FE-002: Lista y detalle de Cuentas de Proveedores (`app/cuentas-proveedores/`)

> **Tipo:** Frontend
> **Feature:** F-1.2 (Gestión de Cuentas de Proveedores)
> **ACs cubiertos:** F-1.2 AC4
> **Status:** approved
> **Dependencias:** BE-001 (Backend de Cuentas de Proveedores)
> **Architecture ref:** ARCH-infrahub sección 3.1, 3.3

## Qué muestra

Tabla con todas las cuentas de proveedores (proveedor, tipo, responsable, email de la cuenta, estado) y vista de detalle con todos sus campos más los servidores y dominios vinculados a ella (ver FE-007, F-1.4 AC3). Cualquier usuario autenticado puede ver ambas vistas (AC4).

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| `/cuentas-proveedores` | `app/cuentas-proveedores/page.tsx` | Lista de todas las cuentas |
| `/cuentas-proveedores/[id]` | `app/cuentas-proveedores/[id]/page.tsx` | Detalle de una cuenta |

## Componentes

```
components/recursos/
  CuentasProveedoresTable.tsx   → tabla de lista, columnas + EstadoBadge (activa/inactiva)
  CuentaProveedorDetailCard.tsx → card de detalle con todos los campos
```

`EstadoBadge.tsx` se reutiliza de FE-001.

## Wireframe

```
/cuentas-proveedores
┌──────────────────────────────────────────────────────────┐
│ Cuentas de Proveedores                        [+ Nueva]  │
├───────────┬─────────────┬────────────────┬───────────────┤
│ Proveedor │ Tipo        │ Responsable    │ Estado        │
├───────────┼─────────────┼────────────────┼───────────────┤
│ AWS       │ cloud       │ Fernando       │ ● Activa      │
│ GoDaddy   │ dominio     │ Laly           │ ● Activa      │
└───────────┴─────────────┴────────────────┴───────────────┘

/cuentas-proveedores/[id]
┌─────────────────────────────────────────┐
│ AWS                              ● Activa │
│ Tipo: cloud   Email: aws@empresa.com      │
│ Responsable: Fernando                     │
│ ─ Relacionados ─────────────────────────  │
│ Servidores: → prod-web-01, → dev-api-02   │
│ Dominios:   → ejemplo.com                 │
└─────────────────────────────────────────┘
```

## Comportamiento

- **Loading:** skeleton mientras `useQuery` retorna `undefined`.
- **Empty:** "No hay cuentas de proveedores registradas todavía" + botón "Nueva cuenta" si el rol lo permite.
- **Error:** toast (patrón ARCH 3.4).
- **Populated:** tabla ordenada alfabéticamente por `proveedor`.

## Responsive

Tabla colapsa a cards apiladas en mobile, mismos campos.

## Accesibilidad

Badge de estado con texto, no solo color. Tabla navegable por teclado.

## Paquetes

Ninguno adicional.

## Contexto para el agente

- BE-001 (`cuentasProveedores.list`, `.get` — incluye servidores/dominios vinculados en el detalle)
- FE-001 (mismo patrón de tabla + detalle, reutilizar `EstadoBadge`)
- FE-007 (sección "Relacionados" del detalle)

## Definition of Done

- [x] `app/cuentas-proveedores/page.tsx` y `app/cuentas-proveedores/[id]/page.tsx` implementados
- [x] `CuentasProveedoresTable.tsx`, `CuentaProveedorDetailCard.tsx` en `components/recursos/`
- [x] Los 4 estados (loading, empty, error, populated) cubiertos
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-002.md) — **parcial:** los 3 son E2E/manual, ninguno ejecutado, ver nota abajo
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

> **Nota de cierre (2026-08-12):** implementación completa, gate verde. FE-002 no tiene tests unit propios (reutiliza `T-FE001-U01` de `EstadoBadge`). `T-FE002-E01`/`E02` (Playwright, `tests/e2e/fe-002.spec.ts`) y `T-FE002-M01` (manual) sin ejecutar — mismo motivo que FE-001 (sin usuarios de prueba de Clerk configurados). Status se mantiene `approved`.

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE002-E01 | Cualquier rol autenticado ve la lista de cuentas | E | happy |
| T-FE002-E02 | Cualquier rol autenticado ve el detalle de una cuenta | E | happy |
| T-FE002-M01 | Lista vacía muestra el mensaje de empty state | M | edge |

> No hay un test dedicado a `EstadoBadge` en este spec — es el mismo componente compartido de FE-001 (se reutiliza tal cual, sin variante nueva), y ya se prueba ahí (`T-FE001-U01`: texto además de color para cada estado). Repetirlo aquí sería un test redundante probando el mismo componente, no una omisión.
