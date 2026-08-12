# FE-003: Lista y detalle de Servidores (`app/servidores/`)

> **Tipo:** Frontend
> **Feature:** F-1.3 (Gestión de Servidores)
> **ACs cubiertos:** F-1.3 AC3
> **Status:** approved
> **Dependencias:** BE-002 (Backend de Servidores)
> **Architecture ref:** ARCH-infrahub sección 3.1, 3.3

## Qué muestra

Tabla con todos los servidores (nombre, cuenta de proveedor, ambiente, responsable, estado) y vista de detalle con todos sus campos más la cuenta que lo hospeda y los dominios que apuntan a él (ver FE-007, F-1.4 AC2). Cualquier usuario autenticado puede ver ambas vistas (AC3).

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| `/servidores` | `app/servidores/page.tsx` | Lista de todos los servidores |
| `/servidores/[id]` | `app/servidores/[id]/page.tsx` | Detalle de un servidor |

## Componentes

```
components/recursos/
  ServidoresTable.tsx      → tabla de lista, columnas + EstadoBadge (activo/inactivo) + badge de ambiente
  ServidorDetailCard.tsx   → card de detalle con todos los campos
```

`EstadoBadge.tsx` se reutiliza de FE-001.

## Wireframe

```
/servidores
┌──────────────────────────────────────────────────────────┐
│ Servidores                                    [+ Nuevo]  │
├──────────────┬────────────┬───────────┬──────────────────┤
│ Nombre       │ Ambiente   │ Estado    │ Proveedor        │
├──────────────┼────────────┼───────────┼──────────────────┤
│ prod-web-01  │ prod       │ ● Activo  │ AWS              │
│ dev-api-02   │ dev        │ ● Activo  │ AWS              │
└──────────────┴────────────┴───────────┴──────────────────┘

/servidores/[id]
┌─────────────────────────────────────────┐
│ prod-web-01                     ● Activo  │
│ Ambiente: prod   IP: 10.0.0.5             │
│ Responsable: Fernando                     │
│ ─ Relacionados ─────────────────────────  │
│ Cuenta de proveedor: → AWS                │
│ Dominios que apuntan aquí: → ejemplo.com  │
└─────────────────────────────────────────┘
```

## Comportamiento

- **Loading:** skeleton mientras `useQuery` retorna `undefined`.
- **Empty:** "No hay servidores registrados todavía" + botón "Nuevo servidor" si el rol lo permite.
- **Error:** toast (patrón ARCH 3.4).
- **Populated:** tabla simple, sin agrupar ni filtrar — cada fila ya muestra su `ambiente` como badge (ver "Accesibilidad"). Filtrado por ambiente se consideró y se descartó para Fase 1: ningún AC de F-1.3 lo pide, no hay componente de filtro en "Componentes" ni aparece en el wireframe — agregarlo hubiera sido scope creep. Si aparece un AC real que lo requiera, DA-002 necesitaría un índice `by_ambiente` de vuelta (se retiró el 2026-08-04 por la misma razón, ver su changelog).

## Responsive

Tabla colapsa a cards apiladas en mobile.

## Accesibilidad

Badge de estado y de ambiente con texto, no solo color.

## Paquetes

Ninguno adicional.

## Contexto para el agente

- BE-002 (`servidores.list`, `.get` — incluye cuenta de proveedor y dominios vinculados en el detalle)
- FE-001 (mismo patrón de tabla + detalle)
- FE-007 (sección "Relacionados" del detalle)

## Definition of Done

- [x] `app/servidores/page.tsx` y `app/servidores/[id]/page.tsx` implementados
- [x] `ServidoresTable.tsx`, `ServidorDetailCard.tsx` en `components/recursos/`
- [x] Los 4 estados (loading, empty, error, populated) cubiertos
- [ ] Tests de este spec en passing (ver docs/project/07-tests/FE-003.md) — **parcial:** los 3 son E2E/manual, ninguno ejecutado, ver nota abajo
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

> **Nota de cierre (2026-08-12):** implementación completa, gate verde. `ServidoresTable` resuelve el nombre de proveedor por lookup contra `cuentasProveedores.list` (no viene en `servidores.list`, ver comentario en el componente). `T-FE003-E01`/`E02` (Playwright, `tests/e2e/fe-003.spec.ts`) y `T-FE003-M01` (manual) sin ejecutar — mismo motivo que FE-001/002. Status se mantiene `approved`.

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-FE003-E01 | Cualquier rol autenticado ve la lista de servidores | E | happy |
| T-FE003-E02 | Cualquier rol autenticado ve el detalle de un servidor | E | happy |
| T-FE003-M01 | Lista vacía muestra el mensaje de empty state | M | edge |

> No hay un test dedicado a `EstadoBadge` en este spec — es el mismo componente compartido de FE-001 (se reutiliza tal cual, sin variante nueva), y ya se prueba ahí (`T-FE001-U01`: texto además de color para cada estado). Repetirlo aquí sería un test redundante probando el mismo componente, no una omisión.
