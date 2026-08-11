# DA-001: Schema de `cuentasProveedores`

> **Tipo:** Data
> **Feature:** F-1.2 (Gestión de Cuentas de Proveedores)
> **ACs cubiertos:** F-1.2 AC1, AC3; NFR-3
> **Status:** implemented
> **Dependencias:** Ninguna
> **Architecture ref:** ARCH-infrahub sección 4 (modelo de datos)

## Tabla

`cuentasProveedores` — cuentas administrativas con proveedores externos (hosting, DNS, dominios, cloud, email, etc.), quién es responsable de cada una y, si aplica, cuándo se renueva. No almacena credenciales reales, solo metadata administrativa (principio "nunca credenciales reales", Vision #5).

## Schema

```typescript
// convex/schema.ts (fragmento)
cuentasProveedores: defineTable({
  proveedor: v.string(),
  tipoProveedor: v.union(
    v.literal("hosting"),
    v.literal("dominio"),
    v.literal("dns"),
    v.literal("email"),
    v.literal("cloud"),
    v.literal("otro"),
  ),
  responsableId: v.string(), // Clerk user id
  emailCuenta: v.string(),
  fechaRenovacion: v.optional(v.number()),
  notas: v.optional(v.string()),
  estado: v.union(v.literal("activa"), v.literal("inactiva")),
  updatedBy: v.string(), // Clerk user id
  updatedAt: v.number(), // timestamp
})
  .index("by_estado", ["estado"]),
```

## Campos

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `proveedor` | string | sí | Nombre del proveedor, ej. "AWS", "Cloudflare", "GitHub" |
| `tipoProveedor` | enum | sí | `hosting` \| `dominio` \| `dns` \| `email` \| `cloud` \| `otro` |
| `responsableId` | string (Clerk user id) | sí | Dueño de la cuenta — principio "todo tiene dueño" |
| `emailCuenta` | string | sí | Email con el que se registró la cuenta ante el proveedor |
| `fechaRenovacion` | number (timestamp) | no | Cuándo se renueva la cuenta, si aplica |
| `notas` | string | no | Texto libre — acompañado de advertencia visual contra secretos (ver NF-003) |
| `estado` | enum | sí | `activa` \| `inactiva` |
| `updatedBy` | string (Clerk user id) | sí | Quién hizo el último cambio |
| `updatedAt` | number (timestamp) | sí | Cuándo fue el último cambio |

## Índices

| Nombre | Campos | Uso (qué query lo necesita) |
|---|---|---|
| `by_estado` | `estado` | Listar solo cuentas activas por default en FE-002 |

## Relaciones

- `servidores.cuentaProveedorId` referencia esta tabla (N:1 — un servidor tiene exactamente una cuenta de hosting; una cuenta puede hospedar N servidores).
- `dominios.cuentaProveedorId` referencia esta tabla (N:1 — un dominio tiene exactamente una cuenta de registro; una cuenta puede registrar N dominios).
- Al borrar una `cuentaProveedor`: bloqueado si existen `servidores` o `dominios` con referencia activa a ella (ver BE-001 RN2) — no hay cascade delete, es una restricción de integridad aplicada en la mutation.

## Reglas de integridad

- `responsableId` requerido — no puede guardarse una cuenta sin responsable (aplicado en la mutation `create`; Convex no tiene NOT NULL declarativo más allá de que el validator `v.string()` ya excluye `null`/`undefined`).
- No se puede eliminar una cuenta con `servidores` o `dominios` vinculados activamente (aplicado en la mutation `remove`, capa de aplicación — requiere query previa a ambas tablas).
- Ningún campo de esta tabla está diseñado para contraseñas, tokens o secretos reales (NFR-3, ver NF-003).

## Migración

No aplica — tabla nueva, no existe todavía en ningún ambiente.

## Contexto para el agente

- ARCH-infrahub sección 4 (modelo de datos completo, las 3 entidades y sus relaciones)
- NF-003 (por qué ningún campo de esta tabla está pensado para secretos)

## Definition of Done

- [x] Tabla `cuentasProveedores` en `convex/schema.ts` con los 9 campos y 1 índice de arriba (2026-08-06)
- [x] Los validators de Convex coinciden exactamente con los tipos de la tabla "Campos"
- [x] Tests de este spec en passing (ver docs/project/07-tests/DA-001.md) — 3/3, `npx vitest run` (2026-08-06)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-DA001-U01 | Insertar una cuenta con todos los campos requeridos | U | happy |
| T-DA001-U02 | Insertar una cuenta con `tipoProveedor` fuera del enum falla la validación | U | error |
| T-DA001-U03 | Índice `by_estado` retorna solo cuentas del estado consultado | U | edge |
