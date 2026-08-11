# BE-001: Backend de Cuentas de Proveedores (`convex/cuentasProveedores.ts`)

> **Tipo:** Backend
> **Feature:** F-1.2 (Gestión de Cuentas de Proveedores), F-1.4 (Relaciones entre recursos)
> **ACs cubiertos:** F-1.2 AC1, AC3, AC4, AC6; F-1.4 AC3; F-2.1 AC2, AC3, AC5
> **Status:** implemented
> **Dependencias:** DA-001 (Schema de `cuentasProveedores`), NF-001 (helper `requireRole`/`requireAuth`)
> **Architecture ref:** ARCH-infrahub sección 3.3 (patrones canónicos), 3.4 (manejo de errores), 3.5 (seguridad)

## Qué hace

Queries y mutations de Convex para el ciclo de vida de cuentas de proveedores: listar, obtener el detalle (con sus servidores y dominios vinculados, para F-1.4 AC3), crear, editar y eliminar. Toda mutation de escritura valida rol vía `requireRole`; toda query valida sesión vía `requireAuth`.

## Qué NO hace

- No valida el contenido de `notas`/`emailCuenta` contra patrones de secretos — eso es guía visual en FE-004 (ver NF-003), no una regla de backend.
- No calcula estados de vencimiento — eso es exclusivo de `dominios` (BE-003).
- No expone endpoints HTTP fuera de las functions de Convex.

## Functions

### cuentasProveedores.list

```typescript
export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.db.query("cuentasProveedores").collect();
  },
});
```

### cuentasProveedores.get

```typescript
export const get = query({
  args: { id: v.id("cuentasProveedores") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const cuenta = await ctx.db.get(args.id);
    if (!cuenta) throw new ConvexError("Cuenta de proveedor no encontrada");
    const servidores = await ctx.db
      .query("servidores")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .collect();
    const dominios = await ctx.db
      .query("dominios")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .collect();
    return { ...cuenta, servidores, dominios };
  },
});
```

### cuentasProveedores.create

```typescript
export const create = mutation({
  args: {
    proveedor: v.string(),
    tipoProveedor: v.union(
      v.literal("hosting"), v.literal("dominio"), v.literal("dns"),
      v.literal("email"), v.literal("cloud"), v.literal("otro"),
    ),
    responsableId: v.string(),
    emailCuenta: v.string(),
    fechaRenovacion: v.optional(v.number()),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    if (args.proveedor.trim() === "" || args.emailCuenta.trim() === "") {
      throw new ConvexError("Proveedor y email de la cuenta son requeridos");
    }
    return await ctx.db.insert("cuentasProveedores", {
      ...args,
      estado: "activa",
      updatedBy: userId,
      updatedAt: Date.now(),
    });
  },
});
```

### cuentasProveedores.update

```typescript
export const update = mutation({
  args: {
    id: v.id("cuentasProveedores"),
    proveedor: v.optional(v.string()),
    tipoProveedor: v.optional(v.union(
      v.literal("hosting"), v.literal("dominio"), v.literal("dns"),
      v.literal("email"), v.literal("cloud"), v.literal("otro"),
    )),
    responsableId: v.optional(v.string()),
    emailCuenta: v.optional(v.string()),
    fechaRenovacion: v.optional(v.number()),
    notas: v.optional(v.string()),
    estado: v.optional(v.union(v.literal("activa"), v.literal("inactiva"))),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    const { id, ...changes } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Cuenta de proveedor no encontrada");
    if (changes.proveedor !== undefined && changes.proveedor.trim() === "") {
      throw new ConvexError("Proveedor y email de la cuenta son requeridos");
    }
    if (changes.emailCuenta !== undefined && changes.emailCuenta.trim() === "") {
      throw new ConvexError("Proveedor y email de la cuenta son requeridos");
    }
    await ctx.db.patch(id, { ...changes, updatedBy: userId, updatedAt: Date.now() });
  },
});
```

### cuentasProveedores.remove

```typescript
export const remove = mutation({
  args: { id: v.id("cuentasProveedores") },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin", "manager"]);
    const servidoresVinculados = await ctx.db
      .query("servidores")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .first();
    const dominiosVinculados = await ctx.db
      .query("dominios")
      .withIndex("by_cuentaProveedor", (q) => q.eq("cuentaProveedorId", args.id))
      .first();
    if (servidoresVinculados || dominiosVinculados) {
      throw new ConvexError("No puedes eliminar una cuenta de proveedor con servidores o dominios vinculados");
    }
    await ctx.db.delete(args.id);
  },
});
```

## Reglas de negocio

- RN1: `responsableId` es requerido — no puede guardarse una cuenta sin dueño (principio "todo tiene dueño").
- RN2: no se puede eliminar una cuenta con `servidores` o `dominios` vinculados activamente (F-1.2 AC6).
- RN3: `create` y `update` permiten Admin, Manager y Developer (F-2.1 AC5); `remove` solo Admin y Manager.
- RN4: toda mutation de escritura actualiza `updatedBy` (Clerk user id de quien ejecuta) y `updatedAt` (timestamp).
- RN5: `proveedor` y `emailCuenta` no pueden ser strings vacíos o solo espacios — validado en `create` (siempre presentes) y en `update` (solo si vienen presentes en el patch, ya que ahí son opcionales).

## Manejo de errores

- Sin sesión: `"No autenticado"`.
- Rol insuficiente: `"No tienes permiso para esta acción"`.
- Cuenta no encontrada (`get`, `update`): `"Cuenta de proveedor no encontrada"`.
- Campos vacíos en `create`: `"Proveedor y email de la cuenta son requeridos"`.
- Eliminar con vínculos activos: `"No puedes eliminar una cuenta de proveedor con servidores o dominios vinculados"`.
- Nunca se propaga un stack trace ni un mensaje de driver al cliente.

## Contexto para el agente

- DA-001 (schema de la tabla `cuentasProveedores`, incluidos sus índices)
- NF-001 (`requireAuth`/`requireRole`, y la pregunta abierta sobre el claim de rol — debe estar resuelta antes de implementar esto)
- ARCH-infrahub sección 3.3 (patrón canónico de query/mutation)

## Definition of Done

- [x] `list`, `get`, `create`, `update`, `remove` implementadas en `convex/cuentasProveedores.ts`
- [x] RN1-RN5 validadas server-side
- [x] `remove` bloquea con vínculos activos (RN2)
- [x] `get` retorna servidores y dominios vinculados (F-1.4 AC3)
- [x] Tests de este spec en passing (ver docs/project/07-tests/BE-001.md)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-BE001-I01 | Crear cuenta con campos válidos | I | happy |
| T-BE001-I02 | Editar una cuenta existente | I | happy |
| T-BE001-I03 | `get` retorna servidores y dominios vinculados | I | happy |
| T-BE001-I04 | Crear cuenta sin `responsableId` falla | I | error |
| T-BE001-I05 | Eliminar cuenta con servidores vinculados falla | I | edge |
| T-BE001-I06 | Eliminar cuenta con dominios vinculados falla | I | edge |
| T-BE001-I07 | Eliminar cuenta sin vínculos, permitida a Admin/Manager | I | happy |
| T-BE001-I08 | Editar una cuenta con `proveedor` vacío falla | I | error |
