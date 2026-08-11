# BE-002: Backend de Servidores (`convex/servidores.ts`)

> **Tipo:** Backend
> **Feature:** F-1.3 (Gestión de Servidores), F-1.4 (Relaciones entre recursos)
> **ACs cubiertos:** F-1.3 AC1, AC2, AC3, AC5; F-1.4 AC2; F-2.1 AC2, AC3, AC5
> **Status:** implemented
> **Dependencias:** DA-002 (Schema de `servidores`); BE-001 (mismo patrón de validación de `cuentaProveedorId` — orden de implementación y patrón a replicar, no un import de código entre Convex functions); NF-001
> **Architecture ref:** ARCH-infrahub sección 3.3, 3.4, 3.5

## Qué hace

Queries y mutations de Convex para el ciclo de vida de servidores: listar, obtener detalle (con su cuenta de proveedor y los dominios que apuntan a él, para F-1.4 AC2), crear, editar y eliminar. Valida que todo servidor tenga una cuenta de proveedor de hosting existente (F-1.3 AC5).

## Qué NO hace

- No valida contenido de `notas` contra patrones de secretos (ver NF-003).
- No modifica `cuentasProveedores` ni `dominios` directamente — solo lee de ellas para resolver relaciones.

## Functions

### servidores.list

```typescript
export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.db.query("servidores").collect();
  },
});
```

### servidores.get

```typescript
export const get = query({
  args: { id: v.id("servidores") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const servidor = await ctx.db.get(args.id);
    if (!servidor) throw new ConvexError("Servidor no encontrado");
    const cuentaProveedor = await ctx.db.get(servidor.cuentaProveedorId);
    const dominios = await ctx.db
      .query("dominios")
      .withIndex("by_servidor", (q) => q.eq("servidorId", args.id))
      .collect();
    return { ...servidor, cuentaProveedor, dominios };
  },
});
```

### servidores.create

```typescript
export const create = mutation({
  args: {
    nombre: v.string(),
    cuentaProveedorId: v.id("cuentasProveedores"),
    ip: v.optional(v.string()),
    ambiente: v.union(v.literal("dev"), v.literal("staging"), v.literal("prod")),
    responsableId: v.string(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    if (args.nombre.trim() === "") throw new ConvexError("El nombre del servidor es requerido");
    const cuenta = await ctx.db.get(args.cuentaProveedorId);
    if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");
    return await ctx.db.insert("servidores", {
      ...args,
      estado: "activo",
      updatedBy: userId,
      updatedAt: Date.now(),
    });
  },
});
```

### servidores.update

```typescript
export const update = mutation({
  args: {
    id: v.id("servidores"),
    nombre: v.optional(v.string()),
    cuentaProveedorId: v.optional(v.id("cuentasProveedores")),
    ip: v.optional(v.string()),
    ambiente: v.optional(v.union(v.literal("dev"), v.literal("staging"), v.literal("prod"))),
    responsableId: v.optional(v.string()),
    estado: v.optional(v.union(v.literal("activo"), v.literal("inactivo"))),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    const { id, ...changes } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Servidor no encontrado");

    if (changes.nombre !== undefined && changes.nombre.trim() === "") {
      throw new ConvexError("El nombre del servidor es requerido");
    }

    if (changes.cuentaProveedorId !== undefined) {
      const cuenta = await ctx.db.get(changes.cuentaProveedorId);
      if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");
    }

    await ctx.db.patch(id, { ...changes, updatedBy: userId, updatedAt: Date.now() });
  },
});
```

### servidores.remove

```typescript
export const remove = mutation({
  args: { id: v.id("servidores") },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager"]);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new ConvexError("Servidor no encontrado");

    const dominiosVinculados = await ctx.db
      .query("dominios")
      .withIndex("by_servidor", (q) => q.eq("servidorId", args.id))
      .collect();
    for (const dominio of dominiosVinculados) {
      await ctx.db.patch(dominio._id, { servidorId: undefined, updatedBy: userId, updatedAt: Date.now() });
    }

    await ctx.db.delete(args.id);
  },
});
```

## Reglas de negocio

- RN1: `cuentaProveedorId` requerido y debe referenciar una cuenta de proveedor existente — un servidor no puede crearse sin proveedor de hosting asociado (F-1.3 AC5). Revalidado en `update` si `cuentaProveedorId` viene presente en el patch.
- RN2: `responsableId` requerido (principio "todo tiene dueño").
- RN3: `nombre` no puede ser vacío o solo espacios — validado en `create` (siempre presente) y en `update` (solo si viene presente en el patch).
- RN4: `create` y `update` permiten Admin, Manager, Developer (F-2.1 AC5); `remove` solo Admin y Manager.
- RN5: toda mutation de escritura actualiza `updatedBy`/`updatedAt`.
- RN6: eliminar un servidor con dominios vinculados **no lo bloquea** — a diferencia de `cuentasProveedores` (BE-001 RN2), `dominios.servidorId` se desvincula (`servidorId → undefined`) porque un servidor es una referencia técnica reemplazable, no un dueño administrativo. Decisión confirmada por Laly. Los dominios afectados registran `updatedBy`/`updatedAt` de quien ejecutó el `remove` (RN5).

## Manejo de errores

- Sin sesión: `"No autenticado"`.
- Rol insuficiente: `"No tienes permiso para esta acción"`.
- Servidor no encontrado (`get`, `update`, `remove`): `"Servidor no encontrado"`.
- Nombre vacío en `create`: `"El nombre del servidor es requerido"`.
- `cuentaProveedorId` inválido: `"La cuenta de proveedor especificada no existe"`.

## Contexto para el agente

- DA-002 (schema de `servidores`)
- BE-001 (patrón de validación de referencia a `cuentasProveedores` — se replica el mismo enfoque de código, cada Convex function se implementa de forma independiente; no hay import entre `convex/cuentasProveedores.ts` y `convex/servidores.ts`)
- NF-001 (`requireAuth`/`requireRole`)

## Definition of Done

- [x] `list`, `get`, `create`, `update`, `remove` implementadas en `convex/servidores.ts`
- [x] RN1-RN6 validadas server-side (RN6: `remove` desvincula dominios, no bloquea)
- [x] `get` retorna cuenta de proveedor y dominios vinculados (F-1.4 AC2)
- [x] Tests de este spec en passing (ver docs/project/07-tests/BE-002.md)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-BE002-I01 | Crear servidor con campos válidos | I | happy |
| T-BE002-I02 | `get` retorna cuenta de proveedor y dominios vinculados | I | happy |
| T-BE002-I03 | Crear servidor sin `cuentaProveedorId` válido falla | I | error |
| T-BE002-I04 | Crear servidor sin `responsableId` falla | I | error |
| T-BE002-I05 | Eliminar servidor con dominios vinculados desvincula esos dominios (`servidorId` → `undefined`) | I | edge |
| T-BE002-I06 | Editar un servidor con `nombre` vacío falla | I | error |
| T-BE002-I07 | Editar un servidor con `cuentaProveedorId` inexistente falla | I | error |
