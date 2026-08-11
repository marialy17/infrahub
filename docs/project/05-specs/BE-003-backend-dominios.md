# BE-003: Backend de Dominios (`convex/dominios.ts`)

> **Tipo:** Backend
> **Feature:** F-1.1 (Gestión de Dominios), F-1.4 (Relaciones entre recursos)
> **ACs cubiertos:** F-1.1 AC1, AC2, AC3, AC4, AC7, AC8; F-1.4 AC1; F-2.1 AC2, AC3, AC5
> **Status:** implemented
> **Dependencias:** DA-003 (Schema de `dominios`); BE-001, BE-002 (mismo patrón de validación de referencias a cuenta/servidor — orden de implementación y patrón a replicar, no un import de código entre Convex functions); NF-001
> **Architecture ref:** ARCH-infrahub sección 3.3, 3.4, 3.5

## Qué hace

CRUD de dominios más el cálculo de `estado` (activo / por_vencer / vencido) a partir de `fechaVencimiento` con un umbral de 30 días (F-1.1 AC2), la unicidad de `nombre` en el catálogo (AC8), y la resolución de sus relaciones para navegación (F-1.4 AC1: cuenta de proveedor y, si aplica, servidor).

## Qué NO hace

- No envía notificaciones de vencimiento — pospuesto a Fase 4 (Resend), fuera de alcance de este spec.
- No valida que `nombre` sea un dominio DNS válido/resoluble — solo que sea un string no vacío y único en el catálogo.
- No permite desvincular manualmente un dominio de su servidor vía `update` — `servidorId` es `v.optional(v.id("servidores"))`, así que solo acepta "no tocar" (clave ausente) o "apuntar a este servidor existente" (id válido); no hay una tercera opción tipo `v.null()` para poner el campo en "sin servidor" explícitamente. Ningún AC de Fase 1 (ni F-1.1 AC6, que solo cubre que el vínculo sea opcional al crear, ni F-1.4) exige desvincular manualmente sin eliminar el servidor o sin repuntar a otro. La única vía hoy para que un dominio quede sin servidor después de creado es que se elimine el servidor al que apunta (desvinculación automática, BE-002 RN6). Si aparece un AC real que lo requiera, el fix es cambiar el arg a `v.union(v.id("servidores"), v.null())` y distinguir los 3 estados en el handler.

## Functions

### dominios.computeEstado (helper interno, no es una function de Convex)

```typescript
// convex/lib/dominios.ts
export function computeEstado(fechaVencimiento: number): "activo" | "por_vencer" | "vencido" {
  const diasRestantes = (fechaVencimiento - Date.now()) / (1000 * 60 * 60 * 24);
  if (diasRestantes < 0) return "vencido";
  if (diasRestantes <= 30) return "por_vencer"; // umbral confirmado por Fernando, F-1.1 AC2
  return "activo";
}
```

`estado` nunca se persiste en la tabla `dominios` (DA-003 ya no lo declara como campo — decisión del 2026-08-04, ver su sección "Reglas de integridad": el diseño original sí lo guardaba, pero ningún `list`/`get` leía jamás el valor persistido, así que era ruido sin propósito, mismo criterio YAGNI que el índice `by_responsable`). Es puramente derivado: se recalcula en cada `list`/`get` a partir de `fechaVencimiento`. Así un dominio pasa de `activo` a `por_vencer` a `vencido` con el simple paso del tiempo, sin que nadie tenga que editarlo, sin depender de un cron, y sin riesgo de que un valor guardado quede desincronizado de la fecha real.

### dominios.list

```typescript
export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    const dominios = await ctx.db.query("dominios").collect();
    return dominios.map((d) => ({ ...d, estado: computeEstado(d.fechaVencimiento) }));
  },
});
```

### dominios.get

```typescript
export const get = query({
  args: { id: v.id("dominios") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const dominio = await ctx.db.get(args.id);
    if (!dominio) throw new ConvexError("Dominio no encontrado");
    const cuentaProveedor = await ctx.db.get(dominio.cuentaProveedorId);
    const servidor = dominio.servidorId ? await ctx.db.get(dominio.servidorId) : null;
    return { ...dominio, estado: computeEstado(dominio.fechaVencimiento), cuentaProveedor, servidor };
  },
});
```

### dominios.create

```typescript
export const create = mutation({
  args: {
    nombre: v.string(),
    cuentaProveedorId: v.id("cuentasProveedores"),
    servidorId: v.optional(v.id("servidores")),
    fechaVencimiento: v.number(),
    autoRenovacion: v.boolean(),
    responsableId: v.string(),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    if (args.nombre.trim() === "") throw new ConvexError("El nombre del dominio es requerido");

    const existente = await ctx.db.query("dominios").withIndex("by_nombre", (q) => q.eq("nombre", args.nombre)).first();
    if (existente) throw new ConvexError("Ya existe un dominio con ese nombre");

    const cuenta = await ctx.db.get(args.cuentaProveedorId);
    if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");

    if (args.servidorId) {
      const servidor = await ctx.db.get(args.servidorId);
      if (!servidor) throw new ConvexError("El servidor especificado no existe");
    }

    return await ctx.db.insert("dominios", {
      ...args,
      updatedBy: userId,
      updatedAt: Date.now(),
    });
  },
});
```

### dominios.update

```typescript
export const update = mutation({
  args: {
    id: v.id("dominios"),
    nombre: v.optional(v.string()),
    cuentaProveedorId: v.optional(v.id("cuentasProveedores")),
    servidorId: v.optional(v.id("servidores")),
    fechaVencimiento: v.optional(v.number()),
    autoRenovacion: v.optional(v.boolean()),
    responsableId: v.optional(v.string()),
    notas: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, ["admin", "manager", "developer"]);
    const { id, ...changes } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Dominio no encontrado");

    if (changes.nombre !== undefined) {
      if (changes.nombre.trim() === "") {
        throw new ConvexError("El nombre del dominio es requerido");
      }
      const existente = await ctx.db
        .query("dominios")
        .withIndex("by_nombre", (q) => q.eq("nombre", changes.nombre!))
        .first();
      if (existente && existente._id !== id) {
        throw new ConvexError("Ya existe un dominio con ese nombre");
      }
    }

    if (changes.cuentaProveedorId !== undefined) {
      const cuenta = await ctx.db.get(changes.cuentaProveedorId);
      if (!cuenta) throw new ConvexError("La cuenta de proveedor especificada no existe");
    }

    if (changes.servidorId !== undefined) {
      const servidor = await ctx.db.get(changes.servidorId);
      if (!servidor) throw new ConvexError("El servidor especificado no existe");
    }

    // fechaVencimiento no requiere ninguna acción especial aquí: no hay `estado`
    // persistido que recalcular (ver nota sobre computeEstado arriba). list/get
    // recalculan siempre a partir de fechaVencimiento en el momento de la lectura.

    await ctx.db.patch(id, { ...changes, updatedBy: userId, updatedAt: Date.now() });
  },
});
```

### dominios.remove

```typescript
export const remove = mutation({
  args: { id: v.id("dominios") },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin", "manager"]);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new ConvexError("Dominio no encontrado");
    await ctx.db.delete(args.id);
  },
});
```

## Reglas de negocio

- RN1: `nombre` único en el catálogo — `create` consulta `by_nombre` antes de insertar; `update` revalida excluyendo el propio registro (AC8).
- RN2: `responsableId` requerido (AC3).
- RN3: `cuentaProveedorId` requerido y debe referenciar una cuenta existente (registrador).
- RN4: `servidorId` opcional; si viene, debe referenciar un servidor existente (AC6).
- RN5: `estado` se calcula siempre server-side vía `computeEstado`, nunca se acepta como input de `create`/`update` — no existe en los validators de args. Tampoco se persiste: no es un campo de la tabla `dominios` (ver DA-003 "Reglas de integridad").
- RN6: umbral de "por_vencer" = 30 días antes de `fechaVencimiento` (confirmado por Fernando, F-1.1 AC2). `computeEstado` es agnóstico de timezone — solo compara timestamps; la convención de qué timestamp exacto representa una fecha de calendario capturada (fin del día, zona horaria local del navegador) se define en FE-006 "Comportamiento", no acá.
- RN7: `create`/`update` permiten Admin, Manager, Developer; `remove` solo Admin y Manager (F-1.1 AC7).
- RN8: toda mutation de escritura actualiza `updatedBy`/`updatedAt` — trazabilidad básica de quién eliminó/editó y cuándo (AC7).

## Manejo de errores

- Sin sesión: `"No autenticado"`.
- Rol insuficiente: `"No tienes permiso para esta acción"`.
- Dominio no encontrado: `"Dominio no encontrado"`.
- Nombre vacío: `"El nombre del dominio es requerido"`.
- Nombre duplicado: `"Ya existe un dominio con ese nombre"`.
- `cuentaProveedorId` inválido: `"La cuenta de proveedor especificada no existe"`.
- `servidorId` inválido: `"El servidor especificado no existe"`.

## Contexto para el agente

- DA-003 (schema de `dominios`, incluida la regla de estado calculado y no persistido)
- BE-001, BE-002 (patrón de validación de referencias, ya resuelto ahí — reutilizar el mismo enfoque de código; "dependencia" aquí es orden de implementación y patrón a copiar, no un import real entre `convex/cuentasProveedores.ts`, `convex/servidores.ts` y `convex/dominios.ts` — cada Convex function se implementa de forma independiente)
- NF-001 (`requireAuth`/`requireRole`)

## Definition of Done

- [x] `computeEstado` implementado en `convex/lib/dominios.ts` con umbral de 30 días
- [x] `list`, `get`, `create`, `update`, `remove` implementadas en `convex/dominios.ts`
- [x] RN1-RN8 validadas server-side
- [x] `get` retorna cuenta de proveedor y servidor vinculados (F-1.4 AC1)
- [x] Tests de este spec en passing (ver docs/project/07-tests/BE-003.md)
- [x] Status actualizado en 04-SPEC-INVENTORY y log en 08

## Tests asociados

| Test ID | Título | Tipo | Categoría |
|---|---|---|---|
| T-BE003-I01 | Crear dominio con campos válidos | I | happy |
| T-BE003-I02 | `estado` calculado correctamente para fecha futura lejana | I | happy |
| T-BE003-I03 | `estado` = `por_vencer` a 30 días o menos de vencer | I | edge |
| T-BE003-I04 | `estado` = `vencido` con `fechaVencimiento` en el pasado | I | edge |
| T-BE003-I05 | Crear dominio con nombre duplicado falla | I | error |
| T-BE003-I06 | Crear dominio sin `responsableId` falla | I | error |
| T-BE003-I07 | `get` retorna cuenta de proveedor y servidor vinculados | I | happy |
| T-BE003-I08 | Eliminar dominio registra `updatedBy`/`updatedAt` antes de borrar | I | happy |
| T-BE003-I09 | Editar un dominio sin cambiar `nombre` no falla por "nombre duplicado" (no debe chocar consigo mismo) | I | edge |
| T-BE003-I10 | Editar el `nombre` de un dominio a uno ya usado por otro dominio falla | I | error |
| T-BE003-I11 | Editar un dominio con `nombre` vacío falla | I | error |
| T-BE003-I12 | Editar un dominio con `cuentaProveedorId` o `servidorId` inexistente falla | I | error |
| T-BE003-I13 | Editar `fechaVencimiento` de un dominio y luego leerlo (`get`) refleja el nuevo `estado` calculado, sin que `update` haya escrito nada en un campo `estado` | I | edge |
