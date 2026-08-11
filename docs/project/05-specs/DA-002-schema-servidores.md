# DA-002: Schema de `servidores`

> **Tipo:** Data
> **Feature:** F-1.3 (Gestión de Servidores)
> **ACs cubiertos:** F-1.3 AC1, AC2, AC5; NFR-3
> **Status:** implemented
> **Dependencias:** DA-001 (Schema de `cuentasProveedores`) — `servidores.cuentaProveedorId` la referencia
> **Architecture ref:** ARCH-infrahub sección 4 (modelo de datos)

## Tabla

`servidores` — servidores/instancias en uso, su proveedor de hosting, ambiente y responsable. Cada servidor queda vinculado a la cuenta de proveedor que lo hospeda, de modo que nunca existe como un dato suelto sin saber quién lo paga ni dónde vive administrativamente.

## Schema

```typescript
// convex/schema.ts (fragmento)
servidores: defineTable({
  nombre: v.string(),
  cuentaProveedorId: v.id("cuentasProveedores"),
  ip: v.optional(v.string()),
  ambiente: v.union(v.literal("dev"), v.literal("staging"), v.literal("prod")),
  responsableId: v.string(), // Clerk user id
  estado: v.union(v.literal("activo"), v.literal("inactivo")),
  notas: v.optional(v.string()),
  updatedBy: v.string(),
  updatedAt: v.number(),
})
  .index("by_cuentaProveedor", ["cuentaProveedorId"]),
```

## Campos

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `nombre` | string | sí | Nombre del servidor/instancia |
| `cuentaProveedorId` | id de `cuentasProveedores` | sí | Proveedor de hosting — un servidor no existe sin uno (F-1.3 AC5) |
| `ip` | string | no | Dirección IP, si aplica |
| `ambiente` | enum | sí | `dev` \| `staging` \| `prod` |
| `responsableId` | string (Clerk user id) | sí | Dueño del servidor |
| `estado` | enum | sí | `activo` \| `inactivo` |
| `notas` | string | no | Texto libre — advertencia visual contra secretos (ver NF-003) |
| `updatedBy` | string (Clerk user id) | sí | Quién hizo el último cambio |
| `updatedAt` | number (timestamp) | sí | Cuándo fue el último cambio |

## Índices

| Nombre | Campos | Uso (qué query lo necesita) |
|---|---|---|
| `by_cuentaProveedor` | `cuentaProveedorId` | Listar servidores de una cuenta (vista de detalle de cuenta, FE-007 F-1.4 AC3) |

> `by_ambiente` se retira el 2026-08-04: su única justificación era "filtro por ambiente en FE-003", pero FE-003 nunca declaró ni un componente de filtro ni un AC que lo exigiera — era scope creep en la sección "Comportamiento" de ese spec, no un requisito real. `ambiente` sigue siendo una columna/badge visible en la tabla (`list` completo, sin índice dedicado), consistente con `by_responsable` (mismo criterio YAGNI).

## Relaciones

- Pertenece a `cuentasProveedores` (N:1, requerido — un servidor no puede existir sin proveedor de hosting asociado, F-1.3 AC5).
- Referenciado por `dominios.servidorId` (1:N, opcional — un servidor puede tener 0 o más dominios apuntándole; un dominio apunta a lo sumo a un servidor).
- Al borrar un `servidor`: **no bloqueado**, a diferencia de `cuentaProveedor` (DA-001) — los `dominios` que le apuntan se desvinculan (`servidorId → undefined`) en vez de impedir el borrado, porque un servidor es una referencia técnica reemplazable, no un dueño administrativo (ver BE-002 RN6). Los dominios afectados registran `updatedBy`/`updatedAt` de quien ejecutó el borrado.

## Reglas de integridad

- `cuentaProveedorId` requerido y debe referenciar una cuenta de proveedor existente — validado en la mutation `create`/`update` (`ctx.db.get(cuentaProveedorId)` no debe ser `null`).
- `responsableId` requerido — no puede guardarse un servidor sin responsable.
- Un servidor **sí** puede eliminarse con `dominios` vinculados — la mutation `remove` desvincula esos dominios (`servidorId → undefined`) en vez de bloquear, a diferencia de la restricción de `cuentaProveedor` en DA-001 (aplicado en la mutation `remove`, capa de aplicación — requiere query previa a `dominios.by_servidor`; ver BE-002 RN6).
- Ningún campo de esta tabla está diseñado para contraseñas, tokens o secretos reales (NFR-3).

## Migración

No aplica — tabla nueva.

## Contexto para el agente

- ARCH-infrahub sección 4 (modelo de datos completo)
- DA-001 (schema de `cuentasProveedores`, la tabla que referencia)

## Definition of Done

- [x] Tabla `servidores` en `convex/schema.ts` con los 9 campos y 1 índice de arriba
- [x] Los validators de Convex coinciden exactamente con los tipos de la tabla "Campos"
- [x] Tests de este spec en passing (ver docs/project/07-tests/DA-002.md)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-DA002-U01 | Insertar un servidor con todos los campos requeridos | U | happy |
| T-DA002-U02 | Insertar un servidor con `ambiente` fuera del enum falla la validación | U | error |
| T-DA002-U03 | Índice `by_cuentaProveedor` retorna solo los servidores de esa cuenta | U | edge |
