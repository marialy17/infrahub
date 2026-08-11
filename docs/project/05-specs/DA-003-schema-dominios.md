# DA-003: Schema de `dominios`

> **Tipo:** Data
> **Feature:** F-1.1 (Gestión de Dominios)
> **ACs cubiertos:** F-1.1 AC1, AC2, AC3, AC6, AC8; NFR-3
> **Status:** implemented
> **Dependencias:** DA-001 (Schema de `cuentasProveedores`), DA-002 (Schema de `servidores`) — ambas referenciadas
> **Architecture ref:** ARCH-infrahub sección 4 (modelo de datos)

## Tabla

`dominios` — dominios del catálogo, cada uno con su responsable, proveedor de registro, fecha de vencimiento y estado calculado. Primera fuente de verdad para saber qué dominios existen y cuándo vencen.

## Schema

```typescript
// convex/schema.ts (fragmento)
dominios: defineTable({
  nombre: v.string(),
  cuentaProveedorId: v.id("cuentasProveedores"),
  servidorId: v.optional(v.id("servidores")),
  fechaVencimiento: v.number(),
  autoRenovacion: v.boolean(),
  responsableId: v.string(), // Clerk user id
  notas: v.optional(v.string()),
  updatedBy: v.string(),
  updatedAt: v.number(),
})
  .index("by_nombre", ["nombre"])
  .index("by_cuentaProveedor", ["cuentaProveedorId"])
  .index("by_servidor", ["servidorId"]),
```

## Campos

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `nombre` | string | sí | Nombre del dominio, ej. "ejemplo.com" — único en el catálogo (AC8) |
| `cuentaProveedorId` | id de `cuentasProveedores` | sí | Proveedor registrador |
| `servidorId` | id de `servidores` | no | A qué servidor apunta, si aplica (AC6) |
| `fechaVencimiento` | number (timestamp) | sí | Cuándo vence el dominio |
| `autoRenovacion` | boolean | sí | Si el dominio tiene auto-renovación activada |
| `responsableId` | string (Clerk user id) | sí | Dueño del dominio |
| `notas` | string | no | Texto libre — advertencia visual contra secretos (ver NF-003) |
| `updatedBy` | string (Clerk user id) | sí | Quién hizo el último cambio |
| `updatedAt` | number (timestamp) | sí | Cuándo fue el último cambio |

## Índices

| Nombre | Campos | Uso (qué query lo necesita) |
|---|---|---|
| `by_nombre` | `nombre` | Verificar unicidad antes de insertar (AC8), y búsqueda directa por nombre |
| `by_cuentaProveedor` | `cuentaProveedorId` | Listar dominios registrados con una cuenta (FE-007 F-1.4 AC3) |
| `by_servidor` | `servidorId` | Listar dominios que apuntan a un servidor (FE-007 F-1.4 AC2); también la usa `servidores.remove` (BE-002 RN6) para desvincular dominios al borrar su servidor |

## Relaciones

- Pertenece a `cuentasProveedores` (N:1, requerido — registrador).
- Pertenece opcionalmente a `servidores` (N:1, opcional — a qué apunta).
- Ninguna otra tabla referencia a `dominios`.

## Reglas de integridad

- `nombre` único en el catálogo — la mutation `create` consulta `by_nombre` antes de insertar y rechaza duplicados (AC8).
- `cuentaProveedorId` requerido y debe referenciar una cuenta existente.
- `servidorId`, si viene, debe referenciar un servidor existente.
- `responsableId` requerido — no puede guardarse un dominio sin responsable (AC3).
- `estado` **no es un campo de esta tabla** — se deriva 100% de `fechaVencimiento` en cada lectura (`computeEstado`, umbral de 30 días confirmado por Fernando, ver BE-003), nunca se persiste ni se acepta como input en `create`/`update`. Decisión tomada el 2026-08-04 (después de la aprobación inicial de este spec): el diseño original sí lo guardaba como snapshot, pero ningún `list`/`get` leía jamás el valor persistido — siempre recalculaban — así que guardarlo era ruido sin propósito real y un riesgo de dato obsoleto si algún código futuro llegara a leerlo directo de la tabla en vez de recalcularlo. Mismo criterio YAGNI aplicado antes al índice `by_responsable`. Investigado por Claude Code a pedido de Laly; decisión de remover aplicada tras confirmar la premisa (ningún `list`/`get` lee jamás el valor persistido), re-confirmada por Laly el 2026-08-04 al revisar el diff completo.
- Ningún campo de esta tabla está diseñado para contraseñas, tokens o secretos reales (NFR-3).

## Migración

No aplica — tabla nueva.

## Contexto para el agente

- ARCH-infrahub sección 4 (modelo de datos completo, incluida la regla de estado calculado)
- DA-001, DA-002 (tablas referenciadas)

## Definition of Done

- [x] Tabla `dominios` en `convex/schema.ts` con los 9 campos y 3 índices de arriba (`estado` NO es un campo de la tabla — ver "Reglas de integridad")
- [x] Los validators de Convex coinciden exactamente con los tipos de la tabla "Campos"
- [x] Tests de este spec en passing (ver docs/project/07-tests/DA-003.md)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-DA003-U01 | Insertar un dominio con todos los campos requeridos | U | happy |
| T-DA003-U03 | Índice `by_nombre` encuentra un dominio existente por nombre exacto | U | edge |

> T-DA003-U02 (validaba `estado` fuera del enum) se retira — `estado` ya no es un campo de la tabla, no hay validator que probar.
